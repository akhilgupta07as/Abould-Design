// Shared helpers. A use_figma call = `const CFG={...};` + this file + one step file.
const FAM = CFG.font || 'Inter';
const STYLES = (await figma.listAvailableFontsAsync()).filter(f => f.fontName.family === FAM).map(f => f.fontName.style);
if (!STYLES.length) throw new Error('Font not available in Figma: ' + FAM);
const WEIGHT = s => [s, s.replace(/([a-z])([A-Z])/, '$1 $2'), s.replace(' ', ''), 'Medium', 'Regular'].find(x => STYLES.includes(x)) || STYLES[0];
for (const s of ['Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold']) await figma.loadFontAsync({ family: FAM, style: WEIGHT(s) });

const V = {}, ST = {}, ES = {};
const reload = async () => {
  for (const v of await figma.variables.getLocalVariablesAsync('COLOR')) V[v.name] = v;
  for (const s of await figma.getLocalTextStylesAsync()) ST[s.name] = s;
  for (const e of await figma.getLocalEffectStylesAsync()) ES[e.name] = e;
};
await reload();

const hex = h => {
  const s = String(h || '').trim().replace(/^#/, '');
  const full = /^[0-9a-f]{3}$/i.test(s) ? s.split('').map(c => c + c).join('') : s;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error('Invalid hex colour: ' + h);
  const n = parseInt(full, 16);
  return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 };
};
const requireCfg = keys => {
  for (const k of keys) if (CFG[k] === undefined || CFG[k] === null || CFG[k] === '') throw new Error('Missing required CFG.' + k);
};
// Bound paint with the resolved colour as its base, or it can render black.
const paint = (name, node) => {
  const v = V[name]; if (!v) throw new Error('Missing colour variable ' + name);
  const c = v.resolveForConsumer(node).value;
  return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a === undefined ? 1 : c.a }, 'color', v);
};
const page = async name => {
  let p = figma.root.children.find(x => x.name === name);
  if (!p) { p = figma.createPage(); p.name = name; }
  await p.loadAsync(); return p;
};
// Auto layout frame. o: dir 'row'|'col', gap, p, px, py, r, w, h ('fill'|'hug'|number), bg, line, main, cross, at
const box = (parent, name, o = {}) => {
  const f = figma.createFrame(); f.name = name; f.fills = [];
  if (o.at !== undefined) parent.insertChild(o.at, f); else parent.appendChild(f);
  f.layoutMode = o.dir === 'row' ? 'HORIZONTAL' : 'VERTICAL';
  f.itemSpacing = o.gap === undefined ? 8 : o.gap;
  f.paddingTop = f.paddingBottom = o.py !== undefined ? o.py : (o.p || 0);
  f.paddingLeft = f.paddingRight = o.px !== undefined ? o.px : (o.p || 0);
  f.cornerRadius = o.r || 0;
  if (o.main) f.primaryAxisAlignItems = o.main;
  if (o.cross) f.counterAxisAlignItems = o.cross;
  if (o.bg) f.fills = [paint(o.bg, f)];
  if (o.line) { f.strokes = [paint('border/default', f)]; f.strokeWeight = 1; }
  size(f, o.w === undefined ? (parent.layoutMode && parent.layoutMode !== 'NONE' ? 'fill' : 'hug') : o.w, o.h === undefined ? 'hug' : o.h);
  return f;
};
const size = (n, w, h) => {
  const auto = n.parent && n.parent.layoutMode && n.parent.layoutMode !== 'NONE';
  if (typeof w === 'number' || typeof h === 'number') n.resize(typeof w === 'number' ? w : Math.max(n.width, 1), typeof h === 'number' ? h : Math.max(n.height, 1));
  const set = (k, v) => { const mode = typeof v === 'number' ? 'FIXED' : v.toUpperCase(); if (mode === 'FILL' && !auto) return; if (mode === 'HUG' && n.type !== 'TEXT' && n.layoutMode === 'NONE') return; n[k] = mode; };
  set('layoutSizingHorizontal', w); set('layoutSizingVertical', h);
};
// A screen of fixed size. Always create screens with this: setting auto layout after resize makes a frame collapse to its content.
const screen = (parent, name, w = 390, h = 844, bg = 'bg/app') => {
  const f = figma.createFrame(); f.name = name; parent.appendChild(f);
  f.layoutMode = 'VERTICAL'; f.itemSpacing = 0; f.resize(w, h); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED';
  f.fills = [paint(bg, f)]; f.clipsContent = true; return f;
};
const text = async (parent, chars, style, colour = 'text/primary', o = {}) => {
  const s = ST[style]; if (!s) throw new Error('Missing text style ' + style);
  await figma.loadFontAsync(s.fontName);
  const t = figma.createText(); t.fontName = s.fontName; t.characters = String(chars);
  await t.setTextStyleIdAsync(s.id); parent.appendChild(t); t.fills = [paint(colour, t)];
  if (o.fill) { t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
  if (o.center) t.textAlignHorizontal = 'CENTER';
  else if (CFG.rtl && !o.ltr) t.textAlignHorizontal = 'RIGHT';
  return t;
};
const COMP_CACHE = {};
const component = async name => {
  if (COMP_CACHE[name]) return COMP_CACHE[name];
  for (const pgName of ['Components', 'Design System']) {
    const pg = figma.root.children.find(x => x.name === pgName);
    if (!pg) continue;
    await pg.loadAsync();
    for (const n of pg.findAll(x => x.type === 'COMPONENT' || x.type === 'COMPONENT_SET')) {
      COMP_CACHE[n.name] = n;
    }
  }
  const c = COMP_CACHE[name];
  if (!c) throw new Error('Component not built yet: ' + name);
  return c;
};
// use(parent, 'Button', {Variant:'Primary'}, {Label:'Save'})
const use = async (parent, name, variant = {}, props = {}) => {
  const c = await component(name);
  const main = c.type === 'COMPONENT_SET' ? (c.children.find(k => Object.entries(variant).every(([a, b]) => k.name.includes(a + '=' + b))) || c.defaultVariant) : c;
  const i = main.createInstance(); parent.appendChild(i);
  const keys = Object.keys(i.componentProperties), set = {};
  for (const [k, v] of Object.entries(props)) { const key = keys.find(x => x === k || x.startsWith(k + '#')); if (key) set[key] = String(v); }
  if (Object.keys(set).length) i.setProperties(set);
  return i;
};
const icon = async (parent, name, colour = 'text/primary', px = 20) => {
  const i = (await component('Icon/' + name)).createInstance(); parent.appendChild(i);
  if (px !== i.width) i.rescale(px / i.width);
  recolour(i, colour); return i;
};
const recolour = (node, colour) => {
  for (const d of node.findAll(() => true)) {
    if ('strokes' in d && d.strokes.length) d.strokes = [paint(colour, d)];
    if ('fills' in d && Array.isArray(d.fills) && d.fills.some(q => q.visible !== false && q.type === 'SOLID')) d.fills = [paint(colour, d)];
  }
};
// Re-read every bound colour for the node's current mode (needed after switching modes).
const refresh = root => {
  let n = 0;
  for (const d of [root, ...root.findAll(() => true)]) for (const k of ['fills', 'strokes']) {
    const list = d[k]; if (!Array.isArray(list) || !list.length) continue;
    let changed = false;
    const next = list.map(q => {
      const id = q.boundVariables && q.boundVariables.color && q.boundVariables.color.id;
      const v = id && Object.values(V).find(x => x.id === id); if (!v) return q;
      const c = v.resolveForConsumer(d).value; changed = true;
      return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a === undefined ? 1 : c.a }, 'color', v);
    });
    if (changed) { try { d[k] = next; n++; } catch (e) {} }
  }
  return n;
};
// Apply an elevation effect style ('Card' | 'Float') if defined in tokens.js.
const shadow = async (node, level = 'Card') => {
  const s = ES['Elevation/' + level];
  if (s && node.setEffectStyleIdAsync) await node.setEffectStyleIdAsync(s.id);
  return node;
};
// Hairline 1 px divider using border/default.
const divider = (parent, name = 'Divider') => box(parent, name, { h: 1, bg: 'border/default', w: 'fill' });
// Progress bar: track (bg/subtle) + filled bar (accent/primary or status token).
const progressBar = (parent, pct, o = {}) => {
  const ratio = Math.max(0, Math.min(1, pct > 1 ? pct / 100 : pct));
  const track = box(parent, o.name || 'Progress', { dir: 'row', h: o.h || 8, r: 999, bg: 'bg/subtle', w: o.w || 'fill' });
  track.clipsContent = true;
  const fillW = Math.max(4, Math.round((typeof o.width === 'number' ? o.width : 300) * ratio));
  box(track, 'fill', { w: fillW, h: o.h || 8, r: 999, bg: o.colour || 'accent/primary' });
  return track;
};
// Soft two-stop linear gradient fill (e.g. hero cards or scrims).
const gradient = (node, fromHex, toHex, angleDeg = 135, fromAlpha = 1, toAlpha = 1) => {
  const a = hex(fromHex), b = hex(toHex);
  const rad = (angleDeg * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad);
  node.fills = [{
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[c, s, 0.5 - 0.5 * c - 0.5 * s], [-s, c, 0.5 + 0.5 * s - 0.5 * c]],
    gradientStops: [{ position: 0, color: Object.assign({ a: fromAlpha }, a) }, { position: 1, color: Object.assign({ a: toAlpha }, b) }]
  }];
  return node;
};
// Labelled vertical bar chart (passes H6 / audit chart-label rules).
// data: [{ label, value }], o: { title, period, max, h, barW, stylePrefix }
const chartBars = async (parent, data, o = {}) => {
  const pf = o.stylePrefix || (parent.width && parent.width >= 600 ? 'Web' : 'Mobile');
  const card = box(parent, o.name || 'Chart ' + (o.title || 'Trend'), { gap: 12, p: 16, r: 16, bg: 'bg/card', line: true, w: o.w || 'fill' });
  const head = box(card, 'chart header', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  await text(head, o.title || 'Activity', pf + '/Title', 'text/primary');
  await text(head, o.period || 'Last 7 days', pf + '/Caption', 'text/secondary');
  const maxVal = o.max || Math.max(1, ...data.map(d => Number(d.value) || 0));
  const chartH = o.h || 120;
  const cols = box(card, 'bars', { dir: 'row', gap: 8, main: 'SPACE_BETWEEN', cross: 'MAX', h: chartH, w: 'fill' });
  for (const d of data) {
    const col = box(cols, 'bar ' + d.label, { gap: 6, cross: 'CENTER', main: 'MAX', w: o.barW || 'fill', h: chartH });
    const barH = Math.max(6, Math.round(((Number(d.value) || 0) / maxVal) * (chartH - 24)));
    box(col, 'bar fill', { w: o.barW || 24, h: barH, r: 6, bg: d.active ? 'accent/primary' : 'accent/soft' });
    await text(col, d.label, pf + '/Caption', d.active ? 'text/primary' : 'text/secondary', { center: true });
  }
  return card;
};
// Labelled donut ring gauge with centred value + caption.
const donutRing = async (parent, pct, o = {}) => {
  const sz = o.size || 132, pf = o.stylePrefix || 'Mobile';
  const ratio = Math.max(0, Math.min(1, pct > 1 ? pct / 100 : pct));
  const wrap = box(parent, o.name || 'Donut chart', { gap: 8, cross: 'CENTER', w: o.w || 'hug' });
  const stage = figma.createFrame(); stage.name = 'ring'; stage.resize(sz, sz); stage.fills = []; wrap.appendChild(stage);
  const track = figma.createEllipse(); track.name = 'track'; track.resize(sz, sz); track.fills = [paint('bg/subtle', track)];
  track.arcData = { startingAngle: 0, endingAngle: Math.PI * 2, innerRadius: o.inner || 0.78 }; stage.appendChild(track);
  const arc = figma.createEllipse(); arc.name = 'arc'; arc.resize(sz, sz); arc.fills = [paint(o.colour || 'accent/primary', arc)];
  arc.arcData = { startingAngle: -Math.PI / 2, endingAngle: -Math.PI / 2 + Math.PI * 2 * ratio, innerRadius: o.inner || 0.78 }; stage.appendChild(arc);
  const lbl = box(wrap, 'ring label', { gap: 2, cross: 'CENTER', w: 'hug' });
  await text(lbl, o.value || Math.round(ratio * 100) + '%', pf + '/H2', 'text/primary', { center: true });
  await text(lbl, o.caption || 'Progress', pf + '/Caption', 'text/secondary', { center: true });
  return wrap;
};
// Mirror horizontal row child order when CFG.rtl is enabled.
const rtlMirror = row => {
  if (!CFG.rtl || !row || row.layoutMode !== 'HORIZONTAL' || !row.children || row.children.length < 2) return row;
  for (const k of [...row.children].reverse()) row.appendChild(k);
  return row;
};
