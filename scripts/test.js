#!/usr/bin/env node
// Local syntax + mock-Figma + stop-gate test suite.
// Run: node scripts/test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { checkState } = require('./stop-gate.js');
const { exportTokenFiles, buildTokens } = require('./export-tokens.js');
const { renderHtmlPreview } = require('./export-html.js');
const { lintSpec } = require('./lint-spec.js');
const { runLocalPreflight } = require('./preflight-local.js');
const { exportSvgScreens, SVG_PRESETS } = require('./export-svg.js');
const { auditLocal } = require('./audit-local.js');

const ROOT = __dirname;
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');

function runFigmaScript(cfg, files) {
  const code = `const CFG = ${JSON.stringify(cfg)};\n` + files.map(read).join('\n');
  return `(async () => {\n${code}\n})()`;
}

function makeMockFigma({ allowMultiMode = true } = {}) {
  let nextId = 1;
  const id = () => String(nextId++);
  const collections = [], variables = [], textStyles = [], effectStyles = [];
  const makeNode = (type, extra = {}) => {
    const n = Object.assign({
      id: id(), type, name: type, x: 0, y: 0, width: 100, height: 100,
      visible: true, opacity: 1, fills: [], strokes: [], strokeWeight: 0,
      cornerRadius: 0, clipsContent: false, children: [], parent: null,
      layoutMode: 'NONE', itemSpacing: 0, paddingTop: 0, paddingBottom: 0,
      paddingLeft: 0, paddingRight: 0, reactions: [], componentProperties: {},
      get absoluteBoundingBox() { return { x: this.x, y: this.y, width: this.width, height: this.height }; },
      appendChild(c) { if (c.parent === this) this.children = this.children.filter(x => x !== c); c.parent = this; this.children.push(c); },
      insertChild(i, c) { c.parent = this; this.children.splice(i, 0, c); },
      resize(w, h) { this.width = w; this.height = h; },
      resizeWithoutConstraints(w, h) { this.width = w; this.height = h; },
      remove() { if (this.parent) this.parent.children = this.parent.children.filter(x => x !== this); },
      clone() { return makeNode(this.type, { name: this.name, width: this.width, height: this.height }); },
      findAll(fn) {
        const out = [];
        for (const c of this.children) { if (fn(c)) out.push(c); if (c.findAll) out.push(...c.findAll(fn)); }
        return out;
      },
      findOne(fn) { return this.findAll(fn)[0] || null; },
      async setReactionsAsync(r) { this.reactions = r; },
      async setEffectStyleIdAsync(eid) { this.effectStyleId = eid; },
      async screenshot() { return new Uint8Array(); },
      async loadAsync() {}
    }, extra);
    return n;
  };
  const root = makeNode('DOCUMENT', { children: [] });
  return {
    mixed: Symbol('mixed'),
    root,
    variables: {
      async getLocalVariableCollectionsAsync() { return collections; },
      async getLocalVariablesAsync() { return variables; },
      createVariableCollection(name) {
        const col = {
          id: 'vc:' + id(), name, modes: [{ modeId: 'm:1', name: 'Mode 1' }],
          renameMode(mid, n) { const m = this.modes.find(x => x.modeId === mid); if (m) m.name = n; },
          addMode(n) {
            if (!allowMultiMode) throw new Error('Starter plan limit');
            const mid = 'm:' + (this.modes.length + 1); this.modes.push({ modeId: mid, name: n }); return mid;
          }
        };
        collections.push(col); return col;
      },
      createVariable(name, col, type) {
        const v = {
          id: 'v:' + id(), name, type, valuesByMode: {},
          setValueForMode(mid, val) { this.valuesByMode[mid] = val; },
          resolveForConsumer() { const first = Object.values(this.valuesByMode)[0] || { r: 0, g: 0, b: 0, a: 1 }; return { value: first }; }
        };
        variables.push(v); return v;
      },
      setBoundVariableForPaint(paint, field, v) { return Object.assign({}, paint, { boundVariables: { [field]: { id: v.id } } }); }
    },
    async listAvailableFontsAsync() {
      return ['Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold'].map(style => ({ fontName: { family: 'Inter', style } }));
    },
    async loadFontAsync() {},
    async getLocalTextStylesAsync() { return textStyles; },
    createTextStyle() { const s = { id: 'ts:' + id(), name: '' }; textStyles.push(s); return s; },
    async getLocalEffectStylesAsync() { return effectStyles; },
    createEffectStyle() { const s = { id: 'es:' + id(), name: '', effects: [] }; effectStyles.push(s); return s; },
    createPage() { const p = makeNode('PAGE', { setExplicitVariableModeForCollection() {} }); root.appendChild(p); return p; },
    createSection() { return makeNode('SECTION'); },
    async getNodeByIdAsync(nid) { return root.findOne(n => n.id === nid); },
    async setCurrentPageAsync() {},
    createFrame() { return makeNode('FRAME'); },
    createRectangle() { return makeNode('RECTANGLE'); },
    createEllipse() { return makeNode('ELLIPSE'); },
    createText() { return makeNode('TEXT', { characters: '', fontSize: 16, async setTextStyleIdAsync() {} }); },
    createComponent() {
      return makeNode('COMPONENT', {
        componentPropertyDefinitions: {},
        addComponentProperty(k, t, d) { const key = k + '#1'; this.componentPropertyDefinitions[key] = { type: t, defaultValue: d }; return key; },
        createInstance() { return makeNode('INSTANCE', { name: this.name, setProperties() {}, rescale() {} }); }
      });
    },
    createNodeFromSvg() { return makeNode('FRAME', { children: [makeNode('VECTOR')] }); },
    combineAsVariants(variants, parent) {
      for (const v of variants) if (v.parent) v.parent.children = v.parent.children.filter(x => x !== v);
      const s = makeNode('COMPONENT_SET', {
        children: variants, defaultVariant: variants[0], componentPropertyDefinitions: {},
        addComponentProperty(k, t, d) { const key = k + '#1'; this.componentPropertyDefinitions[key] = { type: t, defaultValue: d }; return key; }
      });
      for (const v of variants) v.parent = s;
      parent.appendChild(s); return s;
    }
  };
}

async function main() {
  // 1. Syntax check all scripts/*.js
  for (const file of fs.readdirSync(ROOT).filter(f => f.endsWith('.js'))) {
    const src = read(file);
    const wrapped = ['stop-gate.js', 'test.js', 'export-tokens.js', 'export-html.js', 'lint-spec.js', 'preflight-local.js', 'export-handoff.js', 'export-code.js', 'export-svg.js', 'export-flutter.js', 'export-components-svg.js', 'audit-local.js'].includes(file) ? src : `(async () => {\n${src}\n})`;
    new vm.Script(wrapped, { filename: file });
  }
  console.log('PASS: syntax check for all scripts/*.js');

  // 2. Dual-mode tokens.js (paid plan)
  {
    const figma = makeMockFigma({ allowMultiMode: true });
    const res = await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40' }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    assert.strictEqual(res.singleMode, false);
    assert.strictEqual(res.primaryMode, 'Light');
    console.log('PASS: tokens.js dual-mode (paid plan)');
  }

  // 3. Single-mode tokens.js + generate.js theme skip (Starter plan)
  {
    const figma = makeMockFigma({ allowMultiMode: false });
    const tok = await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40' }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    assert.strictEqual(tok.singleMode, true);
    const gen = await vm.runInNewContext(runFigmaScript({ action: 'theme', pages: ['Mobile'], mode: 'Dark' }, ['lib.js', 'generate.js']), { figma, CFG: {} });
    assert.strictEqual(gen.skipped, true);
    console.log('PASS: tokens.js + generate.js Starter 1-mode fallback');
  }

  // 4. components.js with tokens.js and all asset SVGs
  {
    const figma = makeMockFigma({ allowMultiMode: true });
    const asset = name => fs.readFileSync(path.join(ROOT, '..', 'assets', name), 'utf8');
    await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40' }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    const compRes = await vm.runInNewContext(
      runFigmaScript({
        font: 'Inter',
        googleSvg: asset('google-g.svg'),
        appleSvg: asset('apple.svg'),
        microsoftSvg: asset('microsoft.svg'),
        githubSvg: asset('github.svg'),
        facebookSvg: asset('facebook.svg')
      }, ['lib.js', 'components.js']),
      { figma, CFG: {} }
    );
    for (const expected of [
      'Button', 'Textfield', 'Social button', 'Checkbox', 'Toggle', 'Radio', 'Chip', 'Avatar',
      'Search bar', 'Segmented control', 'Tabs', 'Accordion', 'Stepper', 'Pagination', 'Notification badge',
      'Product card', 'Cart item', 'Order summary', 'Chat bubble', 'Chat composer', 'Conversation row',
      'Rating row', 'Notification row', 'Booking slot',
      'Payment method card', 'Promo code bar', 'File upload dropzone', 'OTP code input',
      'Social post card', 'Comment row', 'Media player bar', 'Timeline step',
      'Date strip', 'Wallet balance card', 'Transaction row', 'Map location card',
      'Kanban task card', 'Pricing tier card', 'Quick action grid',
      'Select field', 'Text area', 'Progress tracker', 'Breadcrumb bar',
      'Filter bar', 'Metric tile', 'Empty card', 'Confirmation bar'
    ]) {
      assert.ok(compRes.components.includes(expected), 'Missing component: ' + expected);
    }
    console.log('PASS: components.js builds icons, social buttons, and common controls');
  }

  // 5. previews.js standalone
  {
    const figma = makeMockFigma({ allowMultiMode: false });
    const res = await vm.runInNewContext(
      runFigmaScript({ font: 'Inter', options: [{ n: 1, name: 'Test', style: 'bento', theme: { brand: '#014D40', onBrand: '#FFFFFF', bg: '#F4F5F7', card: '#FFFFFF', text: '#14161B', sub: '#525866' } }] }, ['previews.js']),
      { figma, CFG: {} }
    );
    assert.ok(Array.isArray(res) && res.length === 1);
    console.log('PASS: previews.js renders option card');
  }

  // 5. audit.js standalone (empty valid state)
  {
    const figma = makeMockFigma({ allowMultiMode: false });
    const p = figma.createPage(); p.name = 'Mobile';
    const res = await vm.runInNewContext(runFigmaScript({ font: 'Inter', pages: ['Mobile'], starter: true }, ['audit.js']), { figma, CFG: {} });
    assert.strictEqual(res.pass, true);
    assert.strictEqual(res.errorCount, 0);
    console.log('PASS: audit.js runs cleanly');
  }

  // 7. prototype.js + lib.js craft helpers (shadow, divider, progressBar, gradient)
  {
    const figma = makeMockFigma({ allowMultiMode: true });
    await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40' }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    const buildAndWire = `
      const p = await page('Mobile');
      const s1 = screen(p, '1. Home');
      const s2 = screen(p, '2. Detail');
      await shadow(s1, 'Card');
      divider(s1);
      progressBar(s1, 65, { width: 300 });
      gradient(s1, '#014D40', '#61B81C');
      const btn = box(s1, 'Open Detail', { dir: 'row', h: 48, w: 200 });
      const back = box(s2, 'back', { dir: 'row', h: 44, w: 44 });
      const tabHome = box(s2, 'Tab Home', { dir: 'row', h: 48, w: 80 });
      return { s1: s1.id, s2: s2.id };
    `;
    await vm.runInNewContext(
      `(async () => { const CFG = { font: 'Inter' };\n${read('lib.js')}\n${buildAndWire}\nawait chartBars(s1, [{ label: 'Mon', value: 40 }, { label: 'Tue', value: 80, active: true }], { title: 'Steps', period: 'This week' });\nawait donutRing(s1, 72, { value: '72%', caption: 'Goal' });\n})()`,
      { figma, CFG: {} }
    );
    const protoRes = await vm.runInNewContext(
      runFigmaScript({
        font: 'Inter',
        page: 'Mobile',
        start: '1. Home',
        tabMap: { Home: '1. Home' },
        wireBack: true,
        flows: [{ from: '1. Home', trigger: 'Open Detail', to: '2. Detail' }],
        microAnimations: [{ kind: 'delay', from: '1. Home', to: '2. Detail', delayMs: 900 }]
      }, ['lib.js', 'prototype.js']),
      { figma, CFG: {} }
    );
    assert.strictEqual(protoRes.startScreen, '1. Home');
    assert.strictEqual(protoRes.wired, 4);
    assert.strictEqual(protoRes.missing.length, 0);

    const auditProto = await vm.runInNewContext(
      runFigmaScript({ font: 'Inter', pages: ['Mobile'], starter: true, checkLinks: true }, ['audit.js']),
      { figma, CFG: {} }
    );
    assert.strictEqual(auditProto.errors['no prototype start frame set'], undefined);
    console.log('PASS: prototype.js wiring + lib.js craft helpers + audit link check');
  }

  // 8. generate.js Starter 3-page packer
  {
    const figma = makeMockFigma({ allowMultiMode: false });
    await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40', starter: true }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    const p1 = figma.createPage(); p1.name = 'Options'; p1.appendChild(figma.createFrame());
    const p2 = figma.createPage(); p2.name = 'Components'; p2.appendChild(figma.createFrame());
    const p3 = figma.createPage(); p3.name = '📱 Mobile App'; p3.appendChild(figma.createFrame());
    const p4 = figma.createPage(); p4.name = '📱 States'; p4.appendChild(figma.createFrame());
    const packRes = await vm.runInNewContext(runFigmaScript({ action: 'pack' }, ['lib.js', 'generate.js']), { figma, CFG: {} });
    assert.ok(packRes.pages.length <= 3, 'Expected <= 3 pages, got ' + packRes.pages.length);
    console.log('PASS: generate.js Starter 3-page packer');
  }

  // 9. export-tokens.js, export-html.js, and picker-template.html
  {
    const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), 'abould-exp-'));
    try {
      const tokOut = exportTokenFiles({ brand: '#014D40', font: 'DM Sans' }, tmpOut);
      assert.ok(fs.readFileSync(tokOut.cssPath, 'utf8').includes('--accent-primary'));
      assert.ok(fs.readFileSync(tokOut.twPath, 'utf8').includes('DM Sans'));
      assert.ok(fs.readFileSync(tokOut.tsPath, 'utf8').includes('export const tokens'));
      assert.ok(fs.readFileSync(tokOut.dartPath, 'utf8').includes('class AppColorsLight'));
      const html = renderHtmlPreview({
        product: 'Demo', theme: { brand: '#014D40', font: 'DM Sans' },
        tabs: [{ label: 'Home', to: 'Home' }, { label: 'Chat', to: 'Chat' }],
        screens: [
          { name: 'Splash', hideHeader: true, autoTo: 'Home', delayMs: 1500, blocks: [{ type: 'hero', label: 'Welcome', value: 'Demo' }] },
          { name: 'Home', blocks: [{ type: 'stats', items: [{ label: 'Sessions', value: '3' }] }, { type: 'chips' }, { type: 'segmented' }, { type: 'stepper' }, { type: 'progress', value: 75 }, { type: 'otp' }, { type: 'toggle', label: 'Reminders', on: true }, { type: 'cta', label: 'Start', to: 'Chat' }] },
          { name: 'Chat', blocks: [{ type: 'chat', messages: [{ sender: 'bot', text: 'Hi!' }, { sender: 'user', text: 'Hello' }] }, { type: 'accordion', title: 'FAQ', body: 'Details' }, { type: 'booking' }, { type: 'pricing' }] }
        ]
      });
      assert.ok(html.includes('Demo — Interactive Prototype'));
      assert.ok(html.includes('fonts.googleapis.com/css2?family=DM+Sans'));
      assert.ok(html.includes('@keyframes fadeUp') && html.includes('Interactive Prototype') && html.includes('Tokens:') && html.includes('otpNext') && html.includes('data-autoto="Home"') && html.includes('step-ctrl'));
      assert.ok(read('picker-template.html').includes('window.PICKER_DATA'));

      const specFile = path.join(tmpOut, 'screens.json');
      fs.writeFileSync(specFile, JSON.stringify({
        product: 'Demo', theme: { brand: '#014D40', font: 'DM Sans' },
        screens: [{ name: 'Home', blocks: [{ type: 'cta', label: 'Go' }] }]
      }));
      const pre = runLocalPreflight(specFile, tmpOut);
      assert.strictEqual(pre.ok, true);
      assert.ok(pre.bundleDir && fs.existsSync(path.join(pre.bundleDir, 'index.html')));
      assert.ok(fs.existsSync(path.join(pre.bundleDir, 'manifest.json')));
      assert.ok(fs.existsSync(path.join(pre.bundleDir, 'tokens', 'tokens.css')));
      assert.ok(fs.existsSync(path.join(pre.bundleDir, 'code', 'components.tsx')));
      assert.ok(fs.existsSync(path.join(pre.bundleDir, 'svg', '01-home.svg')));
      assert.ok(fs.existsSync(path.join(pre.bundleDir, 'components-svg', 'button-primary.svg')));
      assert.ok(pre.files.length >= 50, 'Expected >= 50 exported files, got ' + pre.files.length);
      assert.ok(fs.readFileSync(path.join(tmpOut, 'components.tsx'), 'utf8').includes('export function Button'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'widgets.dart'), 'utf8').includes('class PrimaryButton'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'svg', '01-home.svg'), 'utf8').includes('<svg'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'svg', 'dark', '01-home.svg'), 'utf8').includes('<svg'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'svg', 'flow-map.svg'), 'utf8').includes('marker id="arrow"'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'components-svg', 'button-primary.svg'), 'utf8').includes('<svg'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'components-svg', 'dark', 'button-primary.svg'), 'utf8').includes('<svg'));

      const goodAudit = auditLocal({ theme: { brand: '#014D40' }, screens: [{ name: 'Home', blocks: [{ type: 'cta', label: 'Go', h: 48 }] }] });
      assert.strictEqual(goodAudit.pass, true);
      const badAudit = auditLocal({ theme: { brand: '#014D40' }, screens: [{ name: 'Home', blocks: [{ type: 'cta', label: 'Tiny', h: 24, to: 'Missing' }] }] });
      assert.strictEqual(badAudit.pass, false);
      assert.ok(badAudit.errorCount >= 2);
      assert.ok(fs.readFileSync(path.join(tmpOut, 'components-svg', 'wallet-balance-card.svg'), 'utf8').includes('$4,820.50'));
      assert.ok(fs.readFileSync(path.join(tmpOut, 'components-svg', 'pricing-card.svg'), 'utf8').includes('Pro Plan'));
      assert.deepStrictEqual(SVG_PRESETS.instagram, [1080, 1080]);
      const canvaSvgs = exportSvgScreens({ theme: { brand: '#014D40' }, screens: [{ name: 'Promo', preset: 'presentation', blocks: [{ type: 'hero', label: 'Launch', value: 'v3.0' }] }] }, path.join(tmpOut, 'canva'));
      assert.ok(fs.readFileSync(canvaSvgs[0], 'utf8').includes('width="1920" height="1080"'));
      const devDoc = fs.readFileSync(path.join(tmpOut, 'handoff-dev.md'), 'utf8');
      for (const sec of ['Screen & Route Map', 'Typography, Spacing & Radius Scales', 'Component & Interaction Inventory', 'Prototype Flows & Motion', 'Developer Implementation Checklist']) {
        assert.ok(devDoc.includes(sec), 'Missing section: ' + sec);
      }
      console.log('PASS: export-tokens.js (CSS/TW/TS/Dart), export-html.js, export-handoff.js, preflight-local.js, and picker-template.html');
    } finally {
      fs.rmSync(tmpOut, { recursive: true, force: true });
    }
  }

  // 10. patterns.js + RTL mirroring + lint-spec.js
  {
    const figma = makeMockFigma({ allowMultiMode: true });
    const asset = name => fs.readFileSync(path.join(ROOT, '..', 'assets', name), 'utf8');
    await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40' }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    await vm.runInNewContext(
      runFigmaScript({ font: 'Inter', googleSvg: asset('google-g.svg'), appleSvg: asset('apple.svg'), tabs: [['Home', 'home'], ['Settings', 'settings']] }, ['lib.js', 'components.js']),
      { figma, CFG: {} }
    );
    const patRes = await vm.runInNewContext(
      `(async () => { const CFG = { font: 'Inter', rtl: true };\n${read('lib.js')}\n${read('patterns.js')}\n` +
      `const p = await page('Patterns');\n` +
      `const a = await authPattern(p);\n` +
      `const l = await listSearchPattern(p, { activeTab: 'Home' });\n` +
      `const d = await detailActionPattern(p, { status: 'Active' });\n` +
      `const st = await settingsPattern(p, { activeTab: 'Settings' });\n` +
      `const row = box(p, 'rtl', { dir: 'row' }); const t1 = await text(row, 'First', 'Mobile/Body'); const t2 = await text(row, 'Second', 'Mobile/Body'); rtlMirror(row);\n` +
      `return { count: p.children.length, firstChar: row.children[0].characters, align: t1.textAlignHorizontal }; })()`,
      { figma, CFG: {} }
    );
    assert.strictEqual(patRes.count, 5);
    assert.strictEqual(patRes.firstChar, 'Second');
    assert.strictEqual(patRes.align, 'RIGHT');

    const goodLint = lintSpec({ screens: [{ name: 'Home', blocks: [{ type: 'cta', label: 'Go' }] }] });
    assert.strictEqual(goodLint.pass, true);
    const badLint = lintSpec({
      screens: [{
        name: 'Bad Detail', hasBack: false,
        blocks: [
          { type: 'cta', label: 'A' }, { type: 'cta', label: 'B' },
          { type: 'list', items: [{ title: 'Item 1', meta: '100 kcal, 10 g' }, { title: 'Item 2', meta: '100 kcal, 10 g' }] }
        ]
      }]
    });
    assert.strictEqual(badLint.pass, false);
    assert.ok(badLint.errors.length >= 3);
    console.log('PASS: patterns.js, RTL mirroring, and lint-spec.js');
  }

  // 11. Web / Admin / Website patterns (dashboardPattern, webTablePattern, landingPagePattern) + admin.js
  {
    const figma = makeMockFigma({ allowMultiMode: true });
    const asset = name => fs.readFileSync(path.join(ROOT, '..', 'assets', name), 'utf8');
    await vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: '#014D40' }, ['lib.js', 'tokens.js']), { figma, CFG: {} });
    await vm.runInNewContext(
      runFigmaScript({
        font: 'Inter',
        googleSvg: asset('google-g.svg'),
        appleSvg: asset('apple.svg'),
        tabs: [['Home', 'home'], ['Wallet', 'card']],
        nav: [['Main', [['Overview', 'home'], ['Items', 'list']]]]
      }, ['lib.js', 'components.js']),
      { figma, CFG: {} }
    );
    const webRes = await vm.runInNewContext(
      `(async () => { const CFG = { font: 'Inter', radius: { sm: 8, md: 12, lg: 16, xl: 24 } };\n${read('lib.js')}\n${read('admin.js')}\n${read('patterns.js')}\n` +
      `const p = await page('Web');\n` +
      `await dashboardPattern(p);\n` +
      `await webTablePattern(p);\n` +
      `await landingPagePattern(p);\n` +
      `await tabletSplitPattern(p);\n` +
      `await onboardingPattern(p, { svg: ${JSON.stringify(fs.readFileSync(path.join(ROOT, '..', 'assets', 'illustrations', 'welcome.svg'), 'utf8'))} });\n` +
      `await paywallPattern(p);\n` +
      `await cartCheckoutPattern(p);\n` +
      `await chatThreadPattern(p);\n` +
      `await walletHomePattern(p, { activeTab: 'Home' });\n` +
      `await storePreviewPattern(p, { store: 'appstore' });\n` +
      `await storePreviewPattern(p, { store: 'play' });\n` +
      `return { screens: p.children.length, names: p.children.map(c => c.name) }; })()`,
      { figma, CFG: {} }
    );
    assert.strictEqual(webRes.screens, 11);
    assert.deepStrictEqual(webRes.names, ['Overview', 'List', 'Landing Page', 'Tablet Split', 'Onboarding', 'Paywall', 'Cart', 'Chat', 'Wallet', 'App Store Preview', 'Play Store Preview']);
    for (const ill of ['welcome.svg', 'empty.svg', 'success.svg', 'offline.svg', 'search.svg']) {
      assert.ok(fs.readFileSync(path.join(ROOT, '..', 'assets', 'illustrations', ill), 'utf8').includes('<svg'));
    }
    console.log('PASS: Web, Admin, Website, Tablet, Onboarding, Paywall patterns & SVG illustrations');
  }

  // 12. stop-gate.js profiles (strict, fast, starter)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'abould-gate-'));
  try {
    const stateFile = path.join(tmp, 'state.json');
    fs.writeFileSync(path.join(tmp, 'handoff.md'), '# Done');

    // strict with 1 streak -> blocked
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, profile: 'strict', auditErrors: 0, prototypeUrl: 'https://figma.com/proto/1',
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.8 }, ux: { passStreak: 1 } }
    }));
    let g = checkState(stateFile, false);
    assert.ok(g.output && JSON.parse(g.output).decision === 'block');

    // fast with 1 streak & 3.45 -> passes
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, profile: 'fast', auditErrors: 0, prototypeUrl: 'https://figma.com/proto/1',
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.45 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.strictEqual(g.output, null);

    // starter without prototypeUrl & 1 streak -> passes
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, profile: 'starter', auditErrors: 0, prototypeUrl: '',
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.5 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.strictEqual(g.output, null);

    // eco with 1 streak & 3.35 -> passes
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, profile: 'eco', auditErrors: 0, prototypeUrl: '',
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.35 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.strictEqual(g.output, null);

    // target: "canva" requires canvaDesignUrl instead of prototypeUrl
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, target: 'canva', profile: 'fast', auditErrors: 0, canvaDesignUrl: '',
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.5 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.ok(g.output && JSON.parse(g.output).reason.includes('canvaDesignUrl'));
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, target: 'canva', profile: 'fast', auditErrors: 0, canvaDesignUrl: 'https://www.canva.com/design/DAG123/edit',
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.5 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.strictEqual(g.output, null);

    // target: "html" requires preview.html instead of prototypeUrl
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, target: 'html', profile: 'fast', auditErrors: 0,
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.5 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.ok(g.output && JSON.parse(g.output).reason.includes('preview.html'));
    fs.writeFileSync(path.join(tmp, 'preview.html'), '<html></html>');
    g = checkState(stateFile, false);
    assert.strictEqual(g.output, null);

    // awaiting: "plan" pauses the gate cleanly for user confirmation
    fs.writeFileSync(stateFile, JSON.stringify({ step: 4, awaiting: 'plan', auditErrors: 1 }));
    g = checkState(stateFile, false);
    assert.strictEqual(g.output, null);

    // regression detection
    fs.writeFileSync(stateFile, JSON.stringify({
      step: 14, profile: 'fast', auditErrors: 0, prototypeUrl: 'https://figma.com/proto/1', reviewRounds: 2,
      scoreHistory: [{ round: 1, average: 3.8 }],
      judges: { defect: { passStreak: 1 }, visual: { passStreak: 1, average: 3.5 }, ux: { passStreak: 1 } }
    }));
    g = checkState(stateFile, false);
    assert.ok(g.output && JSON.parse(g.output).reason.includes('regressed'));
    console.log('PASS: stop-gate.js strict / fast / starter profiles + regression check');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // 13. Negative & edge-case tests (invalid hex, missing CFG, duplicate table numbers)
  {
    const figma = makeMockFigma({ allowMultiMode: true });
    await assert.rejects(
      vm.runInNewContext(runFigmaScript({ font: 'Inter', brand: 'not-a-hex' }, ['lib.js', 'tokens.js']), { figma, CFG: {} }),
      /Invalid hex colour/
    );
    await assert.rejects(
      vm.runInNewContext(runFigmaScript({ font: 'Inter' }, ['lib.js', 'tokens.js']), { figma, CFG: {} }),
      /Missing required CFG\.brand/
    );
    await assert.rejects(
      vm.runInNewContext(runFigmaScript({ font: 'Inter' }, ['lib.js', 'prototype.js']), { figma, CFG: {} }),
      /Missing required CFG\.page/
    );
    const shortHex = await vm.runInNewContext(
      runFigmaScript({ font: 'Inter', brand: '#043' }, ['lib.js', 'tokens.js']),
      { figma, CFG: {} }
    );
    assert.strictEqual(shortHex.primaryMode, 'Light');

    await assert.rejects(
      vm.runInNewContext(
        `(async () => { const CFG = { font: 'Inter' };\n${read('lib.js')}\n${read('admin.js')}\nconst p = await page('Admin');\nawait table(p, { width: 520, columns: [{ title: 'Item', w: 200, type: 'main' }, { title: 'A', w: 120, type: 'number' }, { title: 'B', w: 120, type: 'number' }], rows: [[{ title: 'One' }, 10, 20], [{ title: 'Two' }, 10, 20]] }); })()`,
        { figma, CFG: {} }
      ),
      /identical numbers/
    );
    assert.throws(() => buildTokens({ brand: 'bad-hex' }), /Invalid hex colour/);
    assert.ok(buildTokens({ brand: '#043' }).light['accent/primary'] === '#043');
    console.log('PASS: negative & edge-case guards (hex, CFG, export-tokens, admin table)');
  }

  console.log('\nALL TESTS PASSED');
}

main().catch(err => { console.error(err); process.exit(1); });
