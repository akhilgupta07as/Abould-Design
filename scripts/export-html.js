#!/usr/bin/env node
// Renders a JSON screen list into a self-contained local HTML preview for fast visual/UX judging
// without spending Figma MCP calls.
// Usage: node scripts/export-html.js --in screens.json --out preview.html
'use strict';
const fs = require('fs');
const path = require('path');
const { buildTokens } = require('./export-tokens.js');

function renderHtmlPreview(spec) {
  const tokens = buildTokens(spec.theme || {});
  const screens = spec.screens || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const renderBlock = b => {
    if (b.type === 'hero') return `<div class="blk hero"><div class="cap">${esc(b.label || '')}</div><div class="big">${esc(b.value || '')}</div><div class="sub">${esc(b.sub || '')}</div></div>`;
    if (b.type === 'chart') return `<div class="blk card"><div class="row-between"><strong>${esc(b.title || 'Chart')}</strong><span class="sub">${esc(b.period || '')}</span></div><div class="bars">${(b.data || []).map(d => `<div class="bar-col"><div class="bar" style="height:${Math.max(8, Math.min(80, Number(d.value) || 20))}px"></div><span>${esc(d.label)}</span></div>`).join('')}</div></div>`;
    if (b.type === 'list') return `<div class="blk list">${(b.items || []).map(it => `<div class="row"><div><strong>${esc(it.title)}</strong><div class="sub">${esc(it.sub || '')}</div></div><span>${esc(it.meta || '›')}</span></div>`).join('')}</div>`;
    if (b.type === 'cta') return `<button class="cta" type="button">${esc(b.label || 'Continue')}</button>`;
    return `<div class="blk card"><strong>${esc(b.title || '')}</strong><div class="sub">${esc(b.body || '')}</div></div>`;
  };

  const cards = screens.map(s => `
    <section class="device ${s.platform === 'web' ? 'web' : 'mobile'}" data-screen="${esc(s.name)}">
      <header class="scr-head"><span class="scr-name">${esc(s.name)}</span><span class="badge">${esc(s.layout || s.platform || 'mobile')}</span></header>
      <div class="scr-body">
        <h2>${esc(s.title || s.name)}</h2>
        ${(s.blocks || []).map(renderBlock).join('\n')}
      </div>
    </section>
  `).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(spec.product || 'App')} — Local Preview</title>
<style>
  :root { --bg:${tokens.light['bg/app']}; --card:${tokens.light['bg/card']}; --text:${tokens.light['text/primary']}; --sub:${tokens.light['text/secondary']}; --line:${tokens.light['border/default']}; --accent:${tokens.light['accent/primary']}; --on:${tokens.light['text/on-accent']}; --soft:${tokens.light['accent/soft']}; }
  [data-theme="dark"] { --bg:${tokens.dark['bg/app']}; --card:${tokens.dark['bg/card']}; --text:${tokens.dark['text/primary']}; --sub:${tokens.dark['text/secondary']}; --line:${tokens.dark['border/default']}; --accent:${tokens.dark['accent/primary']}; --on:${tokens.dark['text/on-accent']}; --soft:${tokens.dark['accent/soft']}; }
  * { box-sizing:border-box; font-family:"${esc(tokens.font)}",system-ui,sans-serif; }
  body { margin:0; padding:24px; background:#e5e7eb; color:var(--text); }
  .toolbar { display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; background:#fff; padding:12px 18px; border-radius:12px; color:#111; }
  .grid { display:flex; flex-wrap:wrap; gap:24px; align-items:flex-start; }
  .device { background:var(--bg); border:6px solid #18181b; border-radius:36px; width:360px; min-height:700px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 16px 40px rgba(0,0,0,.18); }
  .device.web { width:720px; border-radius:14px; min-height:480px; }
  .scr-head { display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-bottom:1px solid var(--line); background:var(--card); font-size:12px; }
  .badge { background:var(--soft); color:var(--accent); padding:2px 8px; border-radius:999px; font-weight:600; }
  .scr-body { padding:16px; display:flex; flex-direction:column; gap:12px; flex:1; }
  h2 { margin:0; font-size:20px; }
  .blk.card { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px; }
  .blk.hero { background:var(--accent); color:var(--on); border-radius:18px; padding:16px; }
  .big { font-size:28px; font-weight:800; margin:4px 0; }
  .sub { font-size:12px; opacity:.8; }
  .row-between { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
  .bars { display:flex; gap:8px; align-items:flex-end; height:96px; }
  .bar-col { flex:1; display:flex; flex-direction:column; align-items:center; gap:4px; font-size:11px; }
  .bar { width:100%; background:var(--accent); border-radius:6px; }
  .list { display:flex; flex-direction:column; gap:8px; }
  .row { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; font-size:13px; }
  .cta { margin-top:auto; width:100%; padding:13px; border:none; border-radius:12px; background:var(--accent); color:var(--on); font-weight:700; font-size:14px; }
</style>
</head>
<body>
  <div class="toolbar">
    <strong>${esc(spec.product || 'Abould Design')} — Local Preview (${screens.length} screens)</strong>
    <button onclick="document.documentElement.toggleAttribute('data-theme') || document.documentElement.setAttribute('data-theme', document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')" style="padding:8px 14px;border-radius:8px;border:1px solid #ccc;cursor:pointer;">Toggle Dark/Light</button>
  </div>
  <div class="grid">${cards}</div>
</body>
</html>`;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const inPath = get('--in');
  const outPath = get('--out') || 'preview.html';
  if (!inPath) { console.error('Usage: node scripts/export-html.js --in screens.json --out preview.html'); process.exit(1); }
  const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, renderHtmlPreview(spec));
  console.log('Wrote:', outPath);
}

module.exports = { renderHtmlPreview };
