#!/usr/bin/env node
// Universal layered SVG artboard exporter (importable into Penpot, Sketch, Illustrator, Lunacy, Canva, Affinity, and Figma).
// Usage: node scripts/export-svg.js --in screens.json --out plans/<project>/svg
'use strict';
const fs = require('fs');
const path = require('path');
const { buildTokens } = require('./export-tokens.js');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SVG_PRESETS = {
  mobile: [390, 844],
  web: [1200, 800],
  instagram: [1080, 1080],
  story: [1080, 1920],
  presentation: [1920, 1080],
  banner: [1200, 628],
  appstore: [1290, 2796],
  playstore: [1080, 1920]
};

function renderScreenSvg(screenSpec, themeCfg = {}, mode = 'light') {
  const tokens = buildTokens(themeCfg);
  const T = mode === 'dark' ? tokens.dark : tokens.light;
  const preset = SVG_PRESETS[screenSpec.preset || screenSpec.platform];
  const W = screenSpec.w || (preset ? preset[0] : 390);
  const H = screenSpec.h || (preset ? preset[1] : 844);
  const isWide = W >= 1000;
  const pad = isWide ? 48 : 24;
  let y = pad + 28;
  const els = [];

  els.push(`<rect x="0" y="0" width="${W}" height="${H}" rx="${isWide ? 12 : 36}" fill="${T['bg/app']}" />`);
  els.push(`<text x="${pad}" y="${y}" font-family="${esc(themeCfg.font || 'Inter')}, sans-serif" font-size="22" font-weight="700" fill="${T['text/primary']}">${esc(screenSpec.title || screenSpec.name || 'Screen')}</text>`);
  y += 28;

  for (const b of screenSpec.blocks || []) {
    const bw = W - pad * 2;
    if (b.type === 'hero') {
      els.push(`<g id="hero"><rect x="${pad}" y="${y}" width="${bw}" height="120" rx="16" fill="${T['accent/primary']}" />` +
        `<text x="${pad + 18}" y="${y + 32}" font-size="12" fill="${T['text/on-accent']}" opacity="0.85">${esc(b.label || '')}</text>` +
        `<text x="${pad + 18}" y="${y + 72}" font-size="28" font-weight="800" fill="${T['text/on-accent']}">${esc(b.value || '')}</text>` +
        `<text x="${pad + 18}" y="${y + 98}" font-size="13" fill="${T['text/on-accent']}" opacity="0.9">${esc(b.sub || '')}</text></g>`);
      y += 136;
    } else if (b.type === 'list') {
      for (const it of b.items || []) {
        els.push(`<g id="row"><rect x="${pad}" y="${y}" width="${bw}" height="58" rx="12" fill="${T['bg/card']}" stroke="${T['border/default']}" />` +
          `<text x="${pad + 14}" y="${y + 25}" font-size="14" font-weight="600" fill="${T['text/primary']}">${esc(it.title || '')}</text>` +
          `<text x="${pad + 14}" y="${y + 44}" font-size="12" fill="${T['text/secondary']}">${esc(it.sub || '')}</text></g>`);
        y += 68;
      }
    } else if (b.type === 'cta') {
      const cy = Math.max(y + 12, H - 76);
      els.push(`<g id="cta"><rect x="${pad}" y="${cy}" width="${bw}" height="48" rx="12" fill="${T['accent/primary']}" />` +
        `<text x="${W / 2}" y="${cy + 29}" text-anchor="middle" font-size="15" font-weight="700" fill="${T['text/on-accent']}">${esc(b.label || 'Continue')}</text></g>`);
      y = cy + 60;
    } else {
      els.push(`<g id="card"><rect x="${pad}" y="${y}" width="${bw}" height="82" rx="14" fill="${T['bg/card']}" stroke="${T['border/default']}" />` +
        `<text x="${pad + 14}" y="${y + 28}" font-size="15" font-weight="600" fill="${T['text/primary']}">${esc(b.title || '')}</text>` +
        `<text x="${pad + 14}" y="${y + 52}" font-size="13" fill="${T['text/secondary']}">${esc(b.body || '')}</text></g>`);
      y += 96;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n  ${els.join('\n  ')}\n</svg>\n`;
}

function exportSvgScreens(spec, outDir, options = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const files = [];
  const mode = options.mode || 'light';
  (spec.screens || []).forEach((s, i) => {
    const slug = String(s.name || 'screen-' + (i + 1)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const p = path.join(outDir, `${String(i + 1).padStart(2, '0')}-${slug}.svg`);
    fs.writeFileSync(p, renderScreenSvg(s, spec.theme || {}, mode));
    files.push(p);
  });
  if (options.bothModes) {
    const darkDir = path.join(outDir, 'dark');
    fs.mkdirSync(darkDir, { recursive: true });
    (spec.screens || []).forEach((s, i) => {
      const slug = String(s.name || 'screen-' + (i + 1)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const p = path.join(darkDir, `${String(i + 1).padStart(2, '0')}-${slug}.svg`);
      fs.writeFileSync(p, renderScreenSvg(s, spec.theme || {}, 'dark'));
      files.push(p);
    });
  }
  return files;
}

// Visual User Flow / Prototype Map SVG with navigation arrows & trigger labels (importable into Canva, Adobe, Penpot, Figma).
function renderFlowMapSvg(spec) {
  const T = buildTokens(spec.theme || {}).light;
  const f = esc((spec.theme && spec.theme.font) || 'Inter');
  const screens = spec.screens || [];
  const COLS = 4, CW = 240, CH = 150, GX = 90, GY = 80, PAD = 48;
  const rows = Math.max(1, Math.ceil(screens.length / COLS));
  const W = PAD * 2 + Math.min(Math.max(screens.length, 1), COLS) * CW + Math.max(0, Math.min(screens.length, COLS) - 1) * GX;
  const H = PAD * 2 + 56 + rows * CH + Math.max(0, rows - 1) * GY;

  const pos = new Map();
  const nodes = [];
  screens.forEach((s, i) => {
    const col = i % COLS, row = Math.floor(i / COLS);
    const x = PAD + col * (CW + GX), y = PAD + 56 + row * (CH + GY);
    pos.set(s.name, { x, y, cx: x + CW / 2, cy: y + CH / 2 });
    const blocks = (s.blocks || []).slice(0, 2).map((b, bi) =>
      `<rect x="${x + 14}" y="${y + 58 + bi * 34}" width="${CW - 28}" height="26" rx="6" fill="${b.type === 'cta' || b.type === 'hero' ? T['accent/soft'] : T['bg/subtle']}"/>` +
      `<text x="${x + 22}" y="${y + 75 + bi * 34}" font-family="${f}, sans-serif" font-size="11" fill="${T['text/primary']}">${esc(b.label || b.title || b.type || 'Block')}</text>`
    ).join('');
    nodes.push(
      `<g id="screen-${i + 1}">` +
      `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="16" fill="${T['bg/card']}" stroke="${T['border/default']}" stroke-width="1.5"/>` +
      `<rect x="${x}" y="${y}" width="${CW}" height="42" rx="16" fill="${T['accent/primary']}"/>` +
      `<text x="${x + 14}" y="${y + 26}" font-family="${f}, sans-serif" font-size="13" font-weight="700" fill="${T['text/on-accent']}">${esc(s.name)}</text>` +
      `${blocks}</g>`
    );
  });

  const edges = [];
  for (const s of screens) {
    const from = pos.get(s.name);
    if (!from) continue;
    for (const b of s.blocks || []) {
      if (b.to && pos.has(b.to)) edges.push({ from, to: pos.get(b.to), label: b.label || b.type || 'Next' });
      if (b.type === 'list' && Array.isArray(b.items)) {
        for (const it of b.items) if (it.to && pos.has(it.to)) edges.push({ from, to: pos.get(it.to), label: it.title || 'Open' });
      }
    }
  }
  if (!edges.length && screens.length > 1) {
    for (let i = 0; i < screens.length - 1; i++) {
      edges.push({ from: pos.get(screens[i].name), to: pos.get(screens[i + 1].name), label: 'Next' });
    }
  }

  const arrows = edges.map(e => {
    const x1 = e.from.x + CW, y1 = e.from.cy, x2 = e.to.x, y2 = e.to.cy;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 14;
    return `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="${T['accent/primary']}" stroke-width="2.2" marker-end="url(#arrow)"/>` +
      `<rect x="${mx - 34}" y="${my - 10}" width="68" height="20" rx="10" fill="${T['accent/soft']}"/>` +
      `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-family="${f}, sans-serif" font-size="10" font-weight="600" fill="${T['accent/text']}">${esc(String(e.label).slice(0, 12))}</text>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n` +
    `  <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${T['accent/primary']}"/></marker></defs>\n` +
    `  <rect width="${W}" height="${H}" fill="${T['bg/app']}"/>\n` +
    `  <text x="${PAD}" y="${PAD + 24}" font-family="${f}, sans-serif" font-size="22" font-weight="700" fill="${T['text/primary']}">${esc(spec.product || 'App')} — Prototype &amp; Navigation Flow</text>\n` +
    `  ${nodes.join('\n  ')}\n  ${arrows}\n</svg>\n`;
}

function exportFlowMapSvg(spec, outPath) {
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, renderFlowMapSvg(spec));
  return outPath;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const inPath = get('--in');
  const outDir = get('--out') || 'svg-screens';
  if (!inPath) { console.error('Usage: node scripts/export-svg.js --in screens.json --out svg-dir'); process.exit(1); }
  try {
    if (!fs.existsSync(inPath)) throw new Error('Spec file not found: ' + inPath);
    const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));
    const files = exportSvgScreens(spec, outDir);
    console.log(`Wrote ${files.length} SVG artboards to ${outDir}`);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { renderScreenSvg, exportSvgScreens, renderFlowMapSvg, exportFlowMapSvg, SVG_PRESETS };
