#!/usr/bin/env node
// Renders a JSON screen spec into a rich, single-file interactive HTML prototype
// (realistic phone/browser frame, status bar, slide transitions, interactive toggles/OTP/chat/tabs,
// plus Grid View & Light/Dark switcher).
// Usage: node scripts/export-html.js --in screens.json --out preview.html
'use strict';
const fs = require('fs');
const path = require('path');
const { buildTokens } = require('./export-tokens.js');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderHtmlPreview(spec) {
  const tokens = buildTokens(spec.theme || {});
  const screens = Array.isArray(spec.screens) ? spec.screens : [];
  const tabs = Array.isArray(spec.tabs) ? spec.tabs : [];
  const isWeb = screens.length > 0 && screens.every(s => s.platform === 'web');

  const renderBlock = b => {
    if (b.type === 'hero') {
      return `<div class="blk hero"><div class="cap">${esc(b.label || '')}</div><div class="big">${esc(b.value || '')}</div><div class="sub" style="color:inherit;opacity:.9">${esc(b.sub || '')}</div>${b.cta ? `<button class="btn wh sm" style="margin-top:12px" ${b.to ? `data-to="${esc(b.to)}"` : ''}>${esc(b.cta)}</button>` : ''}</div>`;
    }
    if (b.type === 'stats') {
      return `<div class="stats-row">${(b.items || []).map(st => `<div class="pstat"><div class="pval">${esc(st.value)}</div><div class="plbl">${esc(st.label)}</div></div>`).join('')}</div>`;
    }
    if (b.type === 'chart') {
      return `<div class="blk card"><div class="row-between"><strong>${esc(b.title || 'Chart')}</strong><span class="sub">${esc(b.period || '')}</span></div><div class="bars">${(b.data || []).map(d => `<div class="bar-col"><div class="bar" style="height:${Math.max(8, Math.min(84, Number(d.value) || 20))}px"></div><span>${esc(d.label)}</span></div>`).join('')}</div></div>`;
    }
    if (b.type === 'form') {
      return `<div class="col" style="gap:12px">${(b.fields || []).map(f => `<div class="fi"><label>${esc(f.label || 'Field')}</label><input type="${esc(f.inputType || 'text')}" placeholder="${esc(f.placeholder || '')}" value="${esc(f.value || '')}"/></div>`).join('')}</div>`;
    }
    if (b.type === 'otp') {
      return `<div class="otpr">${[0, 1, 2, 3, 4, 5].map(i => `<input class="otpb" maxlength="1" oninput="otpNext(this,${i})"/>`).join('')}</div>`;
    }
    if (b.type === 'toggle') {
      const on = b.on !== false;
      return `<div class="blk card row-between"><div><div style="font-weight:700;font-size:14px">${esc(b.label || 'Setting')}</div>${b.sub ? `<div class="sub">${esc(b.sub)}</div>` : ''}</div><button type="button" class="sw-btn ${on ? 'on' : ''}" onclick="this.classList.toggle('on')"><span></span></button></div>`;
    }
    if (b.type === 'chat') {
      return `<div class="chat-box">${(b.messages || []).map(m => `<div class="bw ${m.sender === 'user' ? 'u' : 'p'}"><div class="bb ${m.sender === 'user' ? 'ub' : 'pb'}">${esc(m.text)}</div></div>`).join('')}</div>`;
    }
    if (b.type === 'list') {
      return `<div class="blk list">${(b.items || []).map(it => `<div class="row" ${it.to ? `data-to="${esc(it.to)}"` : ''}><div><strong>${esc(it.title)}</strong><div class="sub">${esc(it.sub || '')}</div></div><span class="sub">${esc(it.meta || '›')}</span></div>`).join('')}</div>`;
    }
    if (b.type === 'cta') {
      return `<button class="btn" type="button" ${b.to ? `data-to="${esc(b.to)}"` : ''}>${esc(b.label || 'Continue')}</button>`;
    }
    if (b.type === 'svg' && b.svg) {
      return `<div class="svg-box">${b.svg}</div>`;
    }
    if (b.type === 'search') {
      return `<div class="fi"><input type="search" placeholder="${esc(b.placeholder || 'Search...')}"/></div>`;
    }
    if (b.type === 'chips') {
      return `<div class="chip-row">${(b.items || ['All', 'Recent', 'Saved']).map((c, i) => `<button type="button" class="chip ${i === 0 ? 'on' : ''}" onclick="this.parentElement.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));this.classList.add('on')">${esc(c)}</button>`).join('')}</div>`;
    }
    if (b.type === 'segmented') {
      return `<div class="seg-row">${(b.items || ['Day', 'Week', 'Month']).map((c, i) => `<button type="button" class="seg ${i === 0 ? 'on' : ''}" onclick="this.parentElement.querySelectorAll('.seg').forEach(x=>x.classList.remove('on'));this.classList.add('on')">${esc(c)}</button>`).join('')}</div>`;
    }
    if (b.type === 'accordion') {
      return `<div class="blk card acc" onclick="this.classList.toggle('open')"><div class="row-between"><strong>${esc(b.title || 'Details')}</strong><span class="sub">▾</span></div><div class="sub acc-body">${esc(b.body || '')}</div></div>`;
    }
    if (b.type === 'stepper') {
      return `<div class="blk card row-between"><strong>${esc(b.label || 'Quantity')}</strong><div class="step-ctrl"><button type="button" onclick="var s=this.nextElementSibling;s.textContent=Math.max(1,+s.textContent-1)">−</button><span>${Number(b.value) || 1}</span><button type="button" onclick="var s=this.previousElementSibling;s.textContent=+s.textContent+1">+</button></div></div>`;
    }
    if (b.type === 'progress') {
      const pct = Math.max(0, Math.min(100, Number(b.value) || 65));
      return `<div class="blk card"><div class="row-between"><strong>${esc(b.title || 'Progress')}</strong><span class="sub">${pct}%</span></div><div class="pbar"><div style="width:${pct}%"></div></div></div>`;
    }
    if (b.type === 'booking') {
      return `<div class="chip-row">${(b.slots || ['09:30 AM', '10:30 AM', '02:00 PM']).map((sl, i) => `<button type="button" class="slot ${i === 0 ? 'on' : ''}" onclick="this.parentElement.querySelectorAll('.slot').forEach(x=>x.classList.remove('on'));this.classList.add('on')">${esc(sl)}</button>`).join('')}</div>`;
    }
    if (b.type === 'pricing') {
      return `<div class="col" style="gap:10px">${(b.plans || [{ name: 'Pro', price: '$29/mo', note: 'Everything included', selected: true }]).map(pl => `<div class="blk card ${pl.selected ? 'plan-on' : ''}" onclick="this.parentElement.querySelectorAll('.card').forEach(x=>x.classList.remove('plan-on'));this.classList.add('plan-on')"><div class="row-between"><strong>${esc(pl.name)}</strong><strong style="color:var(--accent-text)">${esc(pl.price)}</strong></div><div class="sub">${esc(pl.note || '')}</div></div>`).join('')}</div>`;
    }
    if (b.type === 'timeline') {
      return `<div class="blk card col" style="gap:10px">${(b.steps || []).map(st => `<div class="row-between"><span>${st.done ? '✓' : '•'} <strong>${esc(st.title)}</strong></span><span class="sub">${esc(st.time || '')}</span></div>`).join('')}</div>`;
    }
    return `<div class="blk card" ${b.to ? `data-to="${esc(b.to)}"` : ''}><strong>${esc(b.title || '')}</strong><div class="sub">${esc(b.body || '')}</div></div>`;
  };

  const renderNav = activeScreen => {
    if (!tabs.length) return '';
    return `<div class="bnav">${tabs.map(t => {
      const on = t.to === activeScreen;
      return `<button type="button" class="ni ${on ? 'on' : ''}" data-to="${esc(t.to)}"><span class="lb">${esc(t.label)}</span><div class="dot"></div></button>`;
    }).join('')}</div>`;
  };

  const screenHtml = screens.map((s, idx) => `
    <section class="device ${s.platform === 'web' ? 'web' : 'mobile'} ${idx === 0 ? 'on' : ''}" data-screen="${esc(s.name)}" ${s.autoTo ? `data-autoto="${esc(s.autoTo)}" data-delay="${Number(s.delayMs) || 2200}"` : ''}>
      ${s.platform === 'web' ? '' : `<div class="sb"><span>9:41</span><span>••• WiFi 100%</span></div>`}
      ${s.hideHeader ? '' : `<header class="tb">${idx > 0 || s.hasBack ? `<button type="button" class="bk" data-back="1">←</button>` : `<span style="width:32px"></span>`}<span class="tbt">${esc(s.title || s.name)}</span><span class="badge">${esc(s.layout || s.platform || 'app')}</span></header>`}
      <div class="sc">
        ${(s.blocks || []).map(renderBlock).join('\n')}
      </div>
      ${renderNav(s.name)}
    </section>
  `).join('\n');

  const jumpOptions = screens.map(s => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('');

  const fontUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(tokens.font).replace(/%20/g, '+')}:wght@400;500;600;700;800&display=swap`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(spec.product || 'Abould Design')} — Interactive Prototype</title>
<link href="${fontUrl}" rel="stylesheet" />
<style>
  :root { --bg:${tokens.light['bg/app']}; --card:${tokens.light['bg/card']}; --subtle:${tokens.light['bg/subtle']}; --text:${tokens.light['text/primary']}; --sub:${tokens.light['text/secondary']}; --line:${tokens.light['border/default']}; --accent:${tokens.light['accent/primary']}; --on:${tokens.light['text/on-accent']}; --soft:${tokens.light['accent/soft']}; --accent-text:${tokens.light['accent/text']}; }
  [data-theme="dark"] { --bg:${tokens.dark['bg/app']}; --card:${tokens.dark['bg/card']}; --subtle:${tokens.dark['bg/subtle']}; --text:${tokens.dark['text/primary']}; --sub:${tokens.dark['text/secondary']}; --line:${tokens.dark['border/default']}; --accent:${tokens.dark['accent/primary']}; --on:${tokens.dark['text/on-accent']}; --soft:${tokens.dark['accent/soft']}; --accent-text:${tokens.dark['accent/text']}; }
  * { box-sizing:border-box; margin:0; padding:0; font-family:"${esc(tokens.font)}",system-ui,-apple-system,sans-serif; }
  body { min-height:100vh; padding:20px; background:#e5e7eb; color:var(--text); display:flex; flex-direction:column; align-items:center; gap:16px; }
  .toolbar { width:100%; max-width:1180px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; background:#fff; padding:12px 16px; border-radius:14px; color:#111; box-shadow:0 4px 16px rgba(0,0,0,.08); }
  .toolbar-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .tbtn, .tsel { padding:8px 12px; border-radius:8px; border:1px solid #d1d5db; background:#fff; color:#111; font-size:13px; font-weight:600; cursor:pointer; }
  .tbtn.active { background:#014D40; color:#fff; border-color:#014D40; }
  .guide { width:100%; max-width:1180px; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:12px 16px; display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; }
  .sw-row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .sw { display:flex; align-items:center; gap:6px; font-size:12px; background:var(--bg); border:1px solid var(--line); padding:4px 10px; border-radius:999px; }
  .sw i { width:12px; height:12px; border-radius:999px; display:inline-block; border:1px solid rgba(0,0,0,.15); }
  .stage { width:100%; max-width:1180px; display:flex; justify-content:center; align-items:flex-start; flex-wrap:wrap; gap:24px; }
  .device { width:375px; height:812px; background:var(--bg); border:8px solid #18181b; border-radius:44px; overflow:hidden; display:none; flex-direction:column; box-shadow:0 24px 60px rgba(0,0,0,.24); }
  .device.web { width:${isWeb ? '960px' : '720px'}; height:680px; border-radius:16px; border-width:4px; }
  .device.on { display:flex; animation:fadeUp .24s cubic-bezier(.22,1,.36,1) both; }
  body.grid-mode .device { display:flex; height:auto; min-height:700px; }
  .sb { display:flex; justify-content:space-between; padding:12px 22px 6px; font-size:12px; font-weight:700; background:var(--card); color:var(--text); flex-shrink:0; }
  .tb { display:flex; align-items:center; justify-content:space-between; padding:12px 16px; border-bottom:1px solid var(--line); background:var(--card); flex-shrink:0; }
  .tbt { font-size:15px; font-weight:800; color:var(--text); }
  .bk { background:var(--subtle); border:none; border-radius:10px; width:32px; height:32px; font-size:16px; cursor:pointer; color:var(--text); }
  .badge { background:var(--soft); color:var(--accent-text); padding:3px 9px; border-radius:999px; font-size:11px; font-weight:700; }
  .sc { flex:1; overflow-y:auto; padding:18px; display:flex; flex-direction:column; gap:12px; }
  .blk.card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:14px; }
  .blk.hero { background:var(--accent); color:var(--on); border-radius:20px; padding:18px; }
  .cap { font-size:12px; opacity:.85; font-weight:600; }
  .big { font-size:28px; font-weight:800; margin:4px 0; }
  .sub { font-size:12px; color:var(--sub); line-height:1.45; }
  .row-between { display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .col { display:flex; flex-direction:column; }
  .stats-row { display:flex; gap:10px; }
  .pstat { flex:1; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:12px 8px; text-align:center; }
  .pval { font-size:18px; font-weight:800; color:var(--accent-text); }
  .plbl { font-size:11px; color:var(--sub); margin-top:2px; }
  .bars { display:flex; gap:8px; align-items:flex-end; height:96px; margin-top:10px; }
  .bar-col { flex:1; display:flex; flex-direction:column; align-items:center; gap:4px; font-size:11px; }
  .bar { width:100%; background:var(--accent); border-radius:6px; transform-origin:bottom; animation:barGrow .45s cubic-bezier(.22,1,.36,1) both; }
  .fi { display:flex; flex-direction:column; gap:5px; }
  .fi label { font-size:12px; font-weight:700; color:var(--sub); }
  .fi input { width:100%; padding:12px 14px; border-radius:12px; border:1px solid var(--line); background:var(--card); color:var(--text); font-size:14px; outline:none; }
  .otpr { display:flex; gap:8px; justify-content:center; margin:8px 0; }
  .otpb { width:44px; height:52px; text-align:center; font-size:20px; font-weight:800; border:1.5px solid var(--line); border-radius:12px; background:var(--card); color:var(--text); }
  .sw-btn { width:46px; height:26px; border-radius:999px; border:none; background:var(--subtle); position:relative; cursor:pointer; transition:background .2s; }
  .sw-btn span { position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:999px; background:#fff; transition:transform .2s; box-shadow:0 1px 4px rgba(0,0,0,.2); }
  .sw-btn.on { background:var(--accent); }
  .sw-btn.on span { transform:translateX(20px); }
  .chat-box { display:flex; flex-direction:column; gap:10px; }
  .bw { display:flex; }
  .bw.u { justify-content:flex-end; }
  .bb { max-width:82%; padding:10px 14px; font-size:13px; line-height:1.45; border-radius:16px; }
  .bb.pb { background:var(--card); border:1px solid var(--line); color:var(--text); border-bottom-left-radius:4px; }
  .bb.ub { background:var(--accent); color:var(--on); border-bottom-right-radius:4px; }
  .list { display:flex; flex-direction:column; gap:8px; }
  .row { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:12px; display:flex; justify-content:space-between; align-items:center; font-size:13px; transition:transform .15s,border-color .15s; }
  .row[data-to], .btn, .blk[data-to] { cursor:pointer; }
  .row[data-to]:hover { transform:translateY(-1px); border-color:var(--accent); }
  .btn { margin-top:auto; width:100%; padding:13px 18px; border:none; border-radius:14px; background:var(--accent); color:var(--on); font-weight:700; font-size:15px; transition:transform .12s; }
  .btn.wh { background:#fff; color:#111; }
  .btn.sm { width:auto; padding:8px 16px; font-size:13px; margin-top:0; }
  .btn:active, .row[data-to]:active { transform:scale(.97); }
  .svg-box { display:flex; justify-content:center; padding:8px; }
  .chip-row { display:flex; flex-wrap:wrap; gap:8px; }
  .chip, .slot { padding:7px 14px; border-radius:999px; border:1px solid var(--line); background:var(--card); color:var(--text); font-size:12px; font-weight:600; cursor:pointer; }
  .chip.on, .slot.on { background:var(--soft); color:var(--accent-text); border-color:var(--accent); }
  .seg-row { display:flex; gap:4px; padding:4px; border-radius:12px; background:var(--subtle); }
  .seg { flex:1; padding:8px; border:none; border-radius:8px; background:transparent; color:var(--sub); font-size:12px; font-weight:700; cursor:pointer; }
  .seg.on { background:var(--card); color:var(--text); }
  .acc { cursor:pointer; }
  .acc-body { display:none; margin-top:8px; }
  .acc.open .acc-body { display:block; }
  .step-ctrl { display:flex; align-items:center; gap:10px; }
  .step-ctrl button { width:30px; height:30px; border-radius:8px; border:1px solid var(--line); background:var(--subtle); color:var(--text); font-weight:700; cursor:pointer; }
  .pbar { height:8px; border-radius:999px; background:var(--subtle); overflow:hidden; margin-top:8px; }
  .pbar div { height:100%; background:var(--accent); border-radius:999px; }
  .plan-on { border:2px solid var(--accent) !important; background:var(--soft) !important; }
  .bnav { display:flex; border-top:1px solid var(--line); background:var(--card); flex-shrink:0; }
  .ni { flex:1; padding:10px 4px 8px; background:none; border:none; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:4px; }
  .ni .lb { font-size:11px; font-weight:700; color:var(--sub); }
  .ni.on .lb { color:var(--accent-text); }
  .ni .dot { width:16px; height:3px; border-radius:2px; background:var(--accent); display:none; }
  .ni.on .dot { display:block; }
  @keyframes fadeUp { from { opacity:0; transform:translateX(8px); } to { opacity:1; transform:translateX(0); } }
  @keyframes barGrow { from { transform:scaleY(0); } to { transform:scaleY(1); } }
</style>
</head>
<body>
  <div class="toolbar">
    <strong>${esc(spec.product || 'Abould Design')} — Interactive Prototype (${screens.length} screens)</strong>
    <div class="toolbar-actions">
      <select class="tsel" id="jumpSel" aria-label="Jump to screen">${jumpOptions}</select>
      <button class="tbtn active" id="protoBtn" type="button">Interactive Prototype</button>
      <button class="tbtn" id="gridBtn" type="button">Grid View</button>
      <button class="tbtn" id="modeBtn" type="button">Dark / Light</button>
    </div>
  </div>
  <div class="guide">
    <div class="sw-row">
      <strong>Tokens:</strong>
      <span class="sw"><i style="background:var(--accent)"></i>Accent</span>
      <span class="sw"><i style="background:var(--soft)"></i>Soft</span>
      <span class="sw"><i style="background:var(--bg)"></i>App BG</span>
      <span class="sw"><i style="background:var(--card)"></i>Card</span>
      <span class="sw"><i style="background:var(--text)"></i>Text</span>
    </div>
    <div class="sub">Font: <strong>${esc(tokens.font)}</strong> · Scale: 12 / 14 / 16 / 20 / 24 / 32 px</div>
  </div>
  <div class="stage" id="stage">${screenHtml}</div>
  <script>
    const devices = [...document.querySelectorAll('.device')];
    const jumpSel = document.getElementById('jumpSel');
    let stack = devices.length ? [devices[0].dataset.screen] : [];
    function showScreen(name, push = true) {
      const target = devices.find(d => d.dataset.screen === name);
      if (!target) return;
      devices.forEach(d => d.classList.toggle('on', d === target));
      if (push && stack[stack.length - 1] !== name) stack.push(name);
      jumpSel.value = name;
      const autoTo = target.getAttribute('data-autoto');
      if (autoTo) setTimeout(() => { if (target.classList.contains('on')) showScreen(autoTo); }, Number(target.getAttribute('data-delay')) || 2200);
    }
    function otpNext(el, idx) {
      const boxes = el.parentElement.querySelectorAll('.otpb');
      if (el.value && idx < boxes.length - 1) boxes[idx + 1].focus();
    }
    document.getElementById('stage').addEventListener('click', e => {
      const bk = e.target.closest('[data-back]');
      if (bk && stack.length > 1) { stack.pop(); showScreen(stack[stack.length - 1], false); return; }
      const to = e.target.closest('[data-to]');
      if (to) showScreen(to.getAttribute('data-to'));
    });
    jumpSel.onchange = () => showScreen(jumpSel.value);
    document.getElementById('protoBtn').onclick = () => {
      document.body.classList.remove('grid-mode');
      document.getElementById('protoBtn').classList.add('active');
      document.getElementById('gridBtn').classList.remove('active');
    };
    document.getElementById('gridBtn').onclick = () => {
      document.body.classList.add('grid-mode');
      document.getElementById('gridBtn').classList.add('active');
      document.getElementById('protoBtn').classList.remove('active');
    };
    document.getElementById('modeBtn').onclick = () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
    };
    if (devices[0] && devices[0].getAttribute('data-autoto')) showScreen(devices[0].dataset.screen, false);
  </script>
</body>
</html>`;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const inPath = get('--in');
  const outPath = get('--out') || 'preview.html';
  if (!inPath) { console.error('Usage: node scripts/export-html.js --in screens.json --out preview.html'); process.exit(1); }
  try {
    if (!fs.existsSync(inPath)) throw new Error('Spec file not found: ' + inPath);
    const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, renderHtmlPreview(spec));
    console.log('Wrote:', outPath);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { renderHtmlPreview };
