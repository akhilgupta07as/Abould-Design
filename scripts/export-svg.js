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

function renderScreenSvg(screenSpec, themeCfg = {}) {
  const T = buildTokens(themeCfg).light;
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

function exportSvgScreens(spec, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const files = [];
  (spec.screens || []).forEach((s, i) => {
    const slug = String(s.name || 'screen-' + (i + 1)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const p = path.join(outDir, `${String(i + 1).padStart(2, '0')}-${slug}.svg`);
    fs.writeFileSync(p, renderScreenSvg(s, spec.theme || {}));
    files.push(p);
  });
  return files;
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

module.exports = { renderScreenSvg, exportSvgScreens, SVG_PRESETS };
