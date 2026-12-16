#!/usr/bin/env node
// Universal layered SVG component exporter for Canva, Figma, Adobe (Illustrator/XD), Penpot, Sketch, and Affinity.
// Usage: node scripts/export-components-svg.js --brand "#014D40" --font "Inter" --out plans/<project>/components-svg
'use strict';
const fs = require('fs');
const path = require('path');
const { buildTokens } = require('./export-tokens.js');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function buildUniversalSvgComponents(themeCfg = {}) {
  const T = buildTokens(themeCfg).light;
  const f = esc(themeCfg.font || 'Inter');
  const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n  ${body}\n</svg>\n`;

  return {
    'button-primary.svg': wrap(342, 48, `<rect width="342" height="48" rx="12" fill="${T['accent/primary']}"/><text x="171" y="29" text-anchor="middle" font-family="${f}, sans-serif" font-size="15" font-weight="600" fill="${T['text/on-accent']}">Continue</text>`),
    'button-outline.svg': wrap(342, 48, `<rect x="0.5" y="0.5" width="341" height="47" rx="12" fill="${T['bg/card']}" stroke="${T['border/default']}"/><text x="171" y="29" text-anchor="middle" font-family="${f}, sans-serif" font-size="15" font-weight="600" fill="${T['text/primary']}">Cancel</text>`),
    'textfield.svg': wrap(342, 74, `<text x="0" y="14" font-family="${f}, sans-serif" font-size="13" font-weight="600" fill="${T['text/primary']}">Email</text><rect x="0.5" y="24.5" width="341" height="48" rx="12" fill="${T['bg/card']}" stroke="${T['border/default']}"/><text x="16" y="53" font-family="${f}, sans-serif" font-size="15" fill="${T['text/secondary']}">you@example.com</text>`),
    'search-bar.svg': wrap(342, 48, `<rect x="0.5" y="0.5" width="341" height="47" rx="12" fill="${T['bg/card']}" stroke="${T['border/default']}"/><circle cx="24" cy="24" r="6" fill="none" stroke="${T['text/secondary']}" stroke-width="1.8"/><path d="M28.5 28.5L33 33" stroke="${T['text/secondary']}" stroke-width="1.8" stroke-linecap="round"/><text x="44" y="29" font-family="${f}, sans-serif" font-size="15" fill="${T['text/secondary']}">Search...</text>`),
    'status-pill.svg': wrap(96, 28, `<rect width="96" height="28" rx="14" fill="${T['accent/soft']}"/><text x="48" y="18" text-anchor="middle" font-family="${f}, sans-serif" font-size="12" font-weight="600" fill="${T['accent/text']}">Active</text>`),
    'toggle-on.svg': wrap(140, 36, `<rect x="0" y="4" width="48" height="28" rx="14" fill="${T['accent/primary']}"/><circle cx="34" cy="18" r="11" fill="${T['text/on-accent']}"/><text x="60" y="23" font-family="${f}, sans-serif" font-size="15" fill="${T['text/primary']}">Enabled</text>`),
    'checkbox-checked.svg': wrap(140, 32, `<rect x="2" y="6" width="20" height="20" rx="6" fill="${T['accent/primary']}"/><path d="M7 16l3.5 3.5L17 12" fill="none" stroke="${T['text/on-accent']}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="32" y="21" font-family="${f}, sans-serif" font-size="15" fill="${T['text/primary']}">Selected</text>`),
    'avatar.svg': wrap(48, 48, `<circle cx="24" cy="24" r="24" fill="${T['accent/soft']}"/><text x="24" y="29" text-anchor="middle" font-family="${f}, sans-serif" font-size="16" font-weight="600" fill="${T['accent/text']}">AL</text>`),
    'stat-card.svg': wrap(280, 108, `<rect x="0.5" y="0.5" width="279" height="107" rx="16" fill="${T['bg/card']}" stroke="${T['border/default']}"/><text x="16" y="28" font-family="${f}, sans-serif" font-size="12" fill="${T['text/secondary']}">Total Active</text><text x="16" y="64" font-family="${f}, sans-serif" font-size="28" font-weight="700" fill="${T['text/primary']}">1,240</text><text x="16" y="90" font-family="${f}, sans-serif" font-size="12" font-weight="600" fill="${T['accent/text']}">+8% this month</text>`),
    'list-row.svg': wrap(342, 72, `<rect x="0.5" y="0.5" width="341" height="71" rx="16" fill="${T['bg/card']}" stroke="${T['border/default']}"/><rect x="12" y="12" width="48" height="48" rx="12" fill="${T['accent/soft']}"/><text x="72" y="32" font-family="${f}, sans-serif" font-size="15" font-weight="600" fill="${T['text/primary']}">Item title</text><text x="72" y="52" font-family="${f}, sans-serif" font-size="13" fill="${T['text/secondary']}">One line of detail</text>`),
    'chat-bubble.svg': wrap(260, 68, `<rect width="260" height="68" rx="16" fill="${T['accent/primary']}"/><text x="14" y="28" font-family="${f}, sans-serif" font-size="14" fill="${T['text/on-accent']}">Your order is ready for pickup.</text><text x="14" y="52" font-family="${f}, sans-serif" font-size="11" fill="${T['text/on-accent']}" opacity="0.8">10:24 AM</text>`),
    'pricing-card.svg': wrap(300, 196, `<rect x="1" y="1" width="298" height="194" rx="24" fill="${T['accent/soft']}" stroke="${T['accent/primary']}" stroke-width="2"/><text x="20" y="38" font-family="${f}, sans-serif" font-size="20" font-weight="700" fill="${T['text/primary']}">Pro Plan</text><text x="20" y="76" font-family="${f}, sans-serif" font-size="28" font-weight="700" fill="${T['accent/text']}">$29 / month</text><text x="20" y="106" font-family="${f}, sans-serif" font-size="13" fill="${T['text/secondary']}">Everything for growing teams.</text><rect x="20" y="128" width="260" height="46" rx="12" fill="${T['accent/primary']}"/><text x="150" y="156" text-anchor="middle" font-family="${f}, sans-serif" font-size="14" font-weight="600" fill="${T['text/on-accent']}">Upgrade to Pro</text>`)
  };
}

function exportSvgComponents(themeCfg = {}, outDir = 'components-svg') {
  fs.mkdirSync(outDir, { recursive: true });
  const map = buildUniversalSvgComponents(themeCfg);
  const files = [];
  for (const [name, svg] of Object.entries(map)) {
    const p = path.join(outDir, name);
    fs.writeFileSync(p, svg);
    files.push(p);
  }
  return files;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  try {
    const brand = get('--brand') || '#014D40';
    const font = get('--font') || 'Inter';
    const outDir = get('--out') || 'components-svg';
    const files = exportSvgComponents({ brand, font }, outDir);
    console.log(`Wrote ${files.length} universal SVG components to ${outDir}`);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { buildUniversalSvgComponents, exportSvgComponents };
