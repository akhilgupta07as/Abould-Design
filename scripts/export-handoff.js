#!/usr/bin/env node
// Generates a developer-ready handoff spec (screens/routes, components, type/spacing/radius scales,
// prototype flows, and implementation checklist) from screens.json and/or state.json.
// Usage: node scripts/export-handoff.js --in screens.json --out plans/<project>/handoff-dev.md
'use strict';
const fs = require('fs');
const path = require('path');

const TYPE_SCALE = {
  Mobile: { Display: '32/40 ExtraBold', H1: '24/32 Bold', H2: '20/28 Bold', Title: '16/24 SemiBold', Body: '16/24 Regular', 'Body S': '14/20 Regular', Label: '14/20 SemiBold', Caption: '12/16 Medium' },
  Web: { Display: '40/48 ExtraBold', H1: '28/36 Bold', H2: '20/28 Bold', Title: '16/24 SemiBold', Body: '16/24 Regular', 'Body S': '14/20 Regular', Label: '14/20 SemiBold', Caption: '12/16 Medium' }
};

function toSlug(name) {
  return '/' + String(name || 'screen')
    .replace(/^\d+\.\s*/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function generateDevHandoff(spec, state = {}) {
  const product = spec.product || 'App';
  const theme = spec.theme || {};
  const font = theme.font || (state.choices && state.choices.font) || 'Inter';
  const brand = theme.brand || (state.choices && state.choices.brand) || '#014D40';
  const radius = theme.radius || { sm: 8, md: 12, lg: 16, xl: 24 };
  const screens = Array.isArray(spec.screens) ? spec.screens : [];

  const lines = [];
  lines.push(`# ${product} — Developer Handoff Spec`);
  lines.push('');
  if (state.fileKey) lines.push(`- **Figma File:** https://www.figma.com/design/${state.fileKey}`);
  if (state.prototypeUrl) lines.push(`- **Prototype URL:** ${state.prototypeUrl}`);
  lines.push(`- **Brand Colour:** \`${brand}\` | **Font:** \`${font}\` | **Profile:** \`${state.profile || 'strict'}\``);
  lines.push(`- **Token Files:** \`tokens.css\`, \`tailwind.tokens.json\`, \`tokens.ts\`, \`theme.dart\``);
  lines.push('');

  lines.push('## 1. Screen & Route Map');
  lines.push('| # | Screen | Platform | Suggested Route | Layout | States |');
  lines.push('|---|---|---|---|---|---|');
  screens.forEach((s, i) => {
    const states = Array.isArray(s.states) && s.states.length ? s.states.join(', ') : 'default';
    lines.push(`| ${i + 1} | ${s.name} | ${s.platform || 'mobile'} | \`${s.route || toSlug(s.name)}\` | ${s.layout || '—'} | ${states} |`);
  });
  lines.push('');

  lines.push('## 2. Typography, Spacing & Radius Scales');
  lines.push(`- **Spacing (px):** \`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64\``);
  lines.push(`- **Radius (px):** \`sm: ${radius.sm}\`, \`md: ${radius.md}\`, \`lg: ${radius.lg}\`, \`xl: ${radius.xl}\``);
  lines.push('');
  lines.push('| Style | Mobile (size/line weight) | Web (size/line weight) |');
  lines.push('|---|---|---|');
  for (const k of Object.keys(TYPE_SCALE.Mobile)) {
    lines.push(`| ${k} | ${TYPE_SCALE.Mobile[k]} | ${TYPE_SCALE.Web[k]} |`);
  }
  lines.push('');

  lines.push('## 3. Component & Interaction Inventory');
  lines.push('- **Button:** Variants `Primary | Secondary | Outline | Destructive | Disabled`, prop `Label`');
  lines.push('- **Textfield:** States `Default | Error`, props `Label`, `Value`, `Help`');
  lines.push('- **Interactive Controls (animated):** `Toggle` (`Off ↔ On`), `Checkbox` (`Unchecked ↔ Checked`), `Radio` (`Unselected ↔ Selected`), `Chip` (`Default ↔ Selected`)');
  lines.push('- **Feedback & Overlays:** `Dialog`, `Sheet`, `Toast`, `Banner`, `Empty state`, `Status pill` (`Accent | Neutral | Success | Error | Warning`)');
  lines.push('- **Navigation & Data:** `Top bar`, `Tab bar`, `Sidebar`, `List row`, `Avatar` (`SM | MD | LG`), `Stat card`');
  lines.push('');

  lines.push('## 4. Prototype Flows & Motion');
  const flows = [];
  for (const s of screens) {
    for (const b of s.blocks || []) {
      if (b.to) flows.push(`- \`${s.name}\` → **${b.label || b.type}** → \`${b.to}\` (\`SMART_ANIMATE\`, 250ms ease-in-out)`);
      if (b.type === 'list' && Array.isArray(b.items)) {
        for (const it of b.items) if (it.to) flows.push(`- \`${s.name}\` → **${it.title}** → \`${it.to}\` (\`SMART_ANIMATE\`, 250ms)`);
      }
    }
  }
  lines.push(flows.length ? flows.join('\n') : '- Wire main flows via `scripts/prototype.js` (`tabMap`, `wireBack`, `flows`).');
  lines.push('');

  lines.push('## 5. Developer Implementation Checklist');
  lines.push('- [ ] Import `tokens.css` / `tailwind.tokens.json` / `tokens.ts` / `theme.dart` (do not hardcode hex values).');
  lines.push('- [ ] Implement Light and Dark themes using the semantic token names (`bg/app`, `bg/card`, `text/primary`, `accent/primary`).');
  lines.push('- [ ] Enforce minimum touch targets: `44×44 px` on mobile (`48×48` Android) and `32×32 px` on web.');
  lines.push('- [ ] Preserve WCAG contrast (`≥ 4.5:1` body text, `≥ 3:1` large text & icons) and verify empty/loading/error states.');
  lines.push('- [ ] Confirm product assumptions, real API endpoints, legal copy (Privacy/Terms), and asset licenses before release.');
  lines.push('');

  return lines.join('\n');
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const inPath = get('--in');
  const outPath = get('--out') || 'handoff-dev.md';
  const statePath = get('--state');
  if (!inPath) {
    console.error('Usage: node scripts/export-handoff.js --in screens.json [--state state.json] --out handoff-dev.md');
    process.exit(1);
  }
  try {
    if (!fs.existsSync(inPath)) throw new Error('Spec file not found: ' + inPath);
    const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));
    const state = statePath && fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, generateDevHandoff(spec, state));
    console.log('Wrote:', outPath);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { generateDevHandoff, toSlug };
