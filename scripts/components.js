// Step 2: icon set and shared components on the "Components" page. Needs lib.js, after tokens.js.
// CFG: {font, radius:{sm,md,lg,xl}, tabs:[[label,icon]], nav:[[group,[[label,icon]]]], product, user:{name,role,initials}}
const R = Object.assign({ sm: 8, md: 12, lg: 16, xl: 24 }, CFG.radius || {});
const lib = await page('Components'); await figma.setCurrentPageAsync(lib);
const ICONS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5', user: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c0-4 4-6 8-6s8 2 8 6', users: 'M9 5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M2 20c0-3.5 3.5-5 7-5s7 1.500 7 5M16 5a3.500 3.500 0 0 1 0 7M18 15c2.500 .500 4 2 4 5',
  bell: 'M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4', heart: 'M12 20S3 15 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 15 12 20 12 20Z', back: 'M15 5l-7 7 7 7', chevron: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10',
  calendar: 'M4 6h16v15H4ZM4 11h16M8 3v5M16 3v5', clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l4 2', chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2', grid: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z', list: 'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
  settings: 'M4 7h10M18 7h2M16 5v4M4 17h4M12 17h8M10 15v4', edit: 'M4 20l4-1L19 8l-3-3L5 16ZM14 7l3 3', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9', location: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11ZM12 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  cart: 'M3 4h2l2 12h11l2-8H6M9 20h1M17 20h1', card: 'M3 6h18v12H3ZM3 10h18M7 15h4', phone: 'M6 3h4l2 5-3 2c1 2.500 3 4.500 5 5.500l2-3 5 2v4c0 1.500-1 2.500-2.500 2.500C10 21 3 14 3 5.500 3 4 4.500 3 6 3Z', mail: 'M3 6h18v12H3ZM3 7l9 7 9-7', lock: 'M6 11h12v10H6ZM8 11V8a4 4 0 0 1 8 0v3', star: 'M12 3l2.800 6 6.200 .800-4.500 4.300 1.200 6.200L12 17l-5.700 3.300 1.200-6.200L3 9.800 9.200 9Z', info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7v1', alert: 'M12 3l10 18H2ZM12 10v5M12 18v.500', offline: 'M3 3l18 18M5 12c2-2 4-3 7-3M2 9c3-3 6-4 10-4s7 1 10 4M9 16c2-1.500 4-1.500 6 0', image: 'M3 5h18v14H3ZM3 16l5-5 5 5 3-3 5 5',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7ZM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6', 'eye-off': 'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.4 10.4 0 0 1 12 5c6 0 10 7 10 7a16.8 16.8 0 0 1-3.2 4.1M6.6 6.6C4.2 8.2 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 4.9-1.3',
  filter: 'M3 5h18l-7 8v5l-4 2v-7L3 5Z', sort: 'M7 4v16M7 4l-3 3M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3', share: 'M12 3v12M12 3l-4 4M12 3l4 4M5 13v6h14v-6', download: 'M12 3v12M12 15l-4-4M12 15l4-4M4 17v3h16v-3', upload: 'M12 15V3M12 3l-4 4M12 3l4 4M4 17v3h16v-3',
  copy: 'M9 9h11v11H9ZM5 15H4V4h11v1', menu: 'M4 6h16M4 12h16M4 18h16', sun: 'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z'
};
const made = [];
const exists = n => lib.findOne(x => (x.type === 'COMPONENT' || x.type === 'COMPONENT_SET') && x.name === n);
let col = 0;
for (const [name, d] of Object.entries(ICONS)) {
  if (exists('Icon/' + name)) continue;
  const svg = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${d}" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  const c = figma.createComponent(); c.name = 'Icon/' + name; c.resize(24, 24); c.fills = []; lib.appendChild(c);
  for (const k of [...svg.children]) { c.appendChild(k); if ('constraints' in k) k.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; }
  svg.remove(); recolour(c, 'text/primary'); c.x = (col % 12) * 48; c.y = Math.floor(col / 12) * 48; col++; made.push(c.name);
}
let y = 200;
// A component built from an auto layout frame; textProps: {Label: node}
const comp = (name, o = {}) => {
  const c = figma.createComponent(); c.name = name; lib.appendChild(c); c.fills = [];
  c.layoutMode = o.dir === 'row' ? 'HORIZONTAL' : 'VERTICAL'; c.itemSpacing = o.gap === undefined ? 8 : o.gap;
  c.paddingTop = c.paddingBottom = o.py !== undefined ? o.py : (o.p || 0); c.paddingLeft = c.paddingRight = o.px !== undefined ? o.px : (o.p || 0);
  c.cornerRadius = o.r || 0; if (o.main) c.primaryAxisAlignItems = o.main; if (o.cross) c.counterAxisAlignItems = o.cross;
  if (o.bg) c.fills = [paint(o.bg, c)]; if (o.line) { c.strokes = [paint('border/default', c)]; c.strokeWeight = 1; }
  size(c, o.w === undefined ? 'hug' : o.w, o.h === undefined ? 'hug' : o.h); return c;
};
const prop = (c, key, node) => { let k = Object.keys(c.componentPropertyDefinitions).find(x => x.startsWith(key + '#')); if (!k) k = c.addComponentProperty(key, 'TEXT', node.characters); node.componentPropertyReferences = { characters: k }; };
const place = n => { n.x = 0; n.y = y; y += n.height + 48; made.push(n.name); };
// Combine variants; text properties are added on the set so instances can override them.
const set = (name, variants, props) => {
  const s = figma.combineAsVariants(variants, lib); s.name = name; s.layoutMode = 'VERTICAL'; s.itemSpacing = 16; s.paddingTop = s.paddingBottom = s.paddingLeft = s.paddingRight = 16; size(s, 'hug', 'hug'); s.fills = [paint('bg/app', s)];
  for (const [key, layer] of Object.entries(props)) { const first = s.children[0].findOne(n => n.name === layer); const k = s.addComponentProperty(key, 'TEXT', first.characters); for (const v of s.children) { const n = v.findOne(x => x.name === layer); if (n) n.componentPropertyReferences = { characters: k }; } }
  place(s); return s;
};
const named = async (parent, layer, chars, style, colour, o) => { const t = await text(parent, chars, style, colour, o); t.name = layer; return t; };

if (!exists('Button')) {
  const out = [];
  for (const [v, bg, fg] of [['Primary', 'accent/primary', 'text/on-accent'], ['Secondary', 'accent/soft', 'accent/text'], ['Outline', null, 'text/primary'], ['Destructive', 'status/error-soft', 'status/error'], ['Disabled', 'bg/subtle', 'text/tertiary']]) {
    const c = comp('Variant=' + v, { dir: 'row', h: 48, px: 24, r: R.md, main: 'CENTER', cross: 'CENTER', bg, line: v === 'Outline', w: 342 });
    await named(c, 'label', 'Continue', 'Mobile/Title', fg); out.push(c);
  }
  set('Button', out, { Label: 'label' });
}
if (!exists('Textfield')) {
  const out = [];
  for (const state of ['Default', 'Error']) {
    const c = comp('State=' + state, { gap: 8, w: 342 });
    await named(c, 'label', 'Email', 'Mobile/Label', 'text/primary', { fill: true });
    const f = box(c, 'field', { dir: 'row', h: 48, px: 16, r: R.md, cross: 'CENTER', bg: 'bg/card', line: true, w: 'fill' });
    if (state === 'Error') f.strokes = [paint('status/error', f)];
    await named(f, 'value', 'you@example.com', 'Mobile/Body', 'text/secondary');
    if (state === 'Error') await named(c, 'help', 'Enter a valid email address', 'Mobile/Caption', 'status/error', { fill: true });
    out.push(c);
  }
  const s = set('Textfield', out, { Label: 'label', Value: 'value' });
  const k = s.addComponentProperty('Help', 'TEXT', 'Enter a valid email address'); s.children[1].findOne(n => n.name === 'help').componentPropertyReferences = { characters: k };
}
if (!exists('Social button')) {
  const G = '__GOOGLE_SVG__', A = '__APPLE_SVG__';
  const providers = [['Google', CFG.googleSvg || G], ['Apple', CFG.appleSvg || A]];
  if (CFG.microsoftSvg) providers.push(['Microsoft', CFG.microsoftSvg]);
  if (CFG.githubSvg) providers.push(['GitHub', CFG.githubSvg]);
  if (CFG.facebookSvg) providers.push(['Facebook', CFG.facebookSvg]);
  const out = [];
  for (const [v, svg] of providers) {
    if (!svg.startsWith('<svg')) throw new Error('Pass CFG.googleSvg and CFG.appleSvg from the skill assets folder');
    const c = comp('Provider=' + v, { dir: 'row', h: 48, gap: 8, r: R.md, main: 'CENTER', cross: 'CENTER', bg: 'bg/card', line: true, w: 164 });
    const l = figma.createNodeFromSvg(svg); c.appendChild(l); l.name = 'logo'; if (v === 'Apple' || v === 'GitHub') recolour(l, 'text/primary');
    await named(c, 'label', v, 'Mobile/Title', 'text/primary'); out.push(c);
  }
  set('Social button', out, {});
}
if (!exists('List row')) {
  const c = comp('List row', { dir: 'row', gap: 12, p: 12, r: R.lg, cross: 'CENTER', bg: 'bg/card', line: true, w: 342 });
  const m = box(c, 'media', { w: 48, h: 48, r: R.md, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' }); await icon(m, 'image', 'accent/text', 24);
  const t = box(c, 'text', { gap: 4, w: 'fill' });
  prop(c, 'Title', await named(t, 'title', 'Item title', 'Mobile/Title', 'text/primary', { fill: true }));
  prop(c, 'Detail', await named(t, 'detail', 'One line of detail', 'Mobile/Body S', 'text/secondary', { fill: true }));
  await icon(c, 'chevron', 'text/tertiary', 20); place(c);
}
if (!exists('Top bar')) {
  const c = comp('Top bar', { dir: 'row', gap: 12, px: 16, cross: 'CENTER', h: 64, w: 390 });
  const b = box(c, 'back', { w: 44, h: 44, r: R.md, bg: 'bg/card', line: true, main: 'CENTER', cross: 'CENTER' }); await icon(b, 'back', 'text/primary', 20);
  const t = await named(c, 'title', 'Screen title', 'Mobile/H2', 'text/primary'); t.layoutSizingHorizontal = 'FILL'; prop(c, 'Title', t); place(c);
}
if (CFG.tabs && !exists('Tab bar')) {
  const out = [];
  for (const [active] of CFG.tabs) {
    const c = comp('Active=' + active, { dir: 'row', px: 8, py: 8, gap: 0, w: 390, h: 80, bg: 'bg/card', line: true, cross: 'MIN' });
    for (const [label, ic] of CFG.tabs) {
      const on = label === active;
      const tab = box(c, 'Tab ' + label, { gap: 4, cross: 'CENTER', w: 'fill', h: 56, main: 'CENTER', r: R.md, bg: on ? 'accent/soft' : undefined });
      await icon(tab, ic, on ? 'accent/text' : 'text/secondary', 20); await text(tab, label, 'Mobile/Caption', on ? 'accent/text' : 'text/secondary');
    }
    out.push(c);
  }
  set('Tab bar', out, {});
}
if (!exists('Status pill')) {
  const out = [];
  for (const [tone, bg, fg] of [['Accent', 'accent/soft', 'accent/text'], ['Neutral', 'bg/subtle', 'text/secondary'], ['Success', 'status/success-soft', 'status/success'], ['Error', 'status/error-soft', 'status/error'], ['Warning', 'status/warning-soft', 'status/warning']]) {
    const c = comp('Tone=' + tone, { dir: 'row', px: 12, py: 4, r: 999, bg }); await named(c, 'label', 'Active', 'Mobile/Caption', fg); out.push(c);
  }
  set('Status pill', out, { Label: 'label' });
}
if (!exists('Dialog')) {
  const c = comp('Dialog', { gap: 16, p: 24, r: R.xl, bg: 'bg/elevated', line: true, w: 342 });
  prop(c, 'Title', await named(c, 'title', 'Delete this item?', 'Mobile/H2', 'text/primary', { fill: true }));
  prop(c, 'Body', await named(c, 'body', 'This cannot be undone.', 'Mobile/Body', 'text/secondary', { fill: true }));
  const r = box(c, 'actions', { dir: 'row', gap: 12, w: 'fill' });
  for (const [v, l] of [['Outline', 'Cancel'], ['Destructive', 'Delete']]) { const b = await use(r, 'Button', { Variant: v }, { Label: l }); b.layoutSizingHorizontal = 'FILL'; b.name = v === 'Outline' ? 'cancel' : 'confirm'; }
  place(c);
}
if (!exists('Sheet')) {
  const c = comp('Sheet', { gap: 16, p: 24, w: 390, bg: 'bg/elevated' }); c.topLeftRadius = c.topRightRadius = R.xl + 8;
  const h = box(c, 'handle', { w: 40, h: 4, r: 2, bg: 'border/default' }); h.layoutAlign = 'CENTER';
  prop(c, 'Title', await named(c, 'title', 'Sheet title', 'Mobile/H2', 'text/primary', { fill: true }));
  prop(c, 'Body', await named(c, 'body', 'Short supporting line.', 'Mobile/Body', 'text/secondary', { fill: true }));
  const b = await use(c, 'Button', { Variant: 'Primary' }, { Label: 'Done' }); b.layoutSizingHorizontal = 'FILL'; place(c);
}
for (const [name, ic, bg, fg, msg] of [['Toast', 'check', 'bg/elevated', 'status/success', 'Saved'], ['Banner', 'offline', 'status/warning-soft', 'status/warning', 'You are offline. Changes are not saved yet.']]) {
  if (exists(name)) continue;
  const c = comp(name, { dir: 'row', gap: 12, p: 16, r: R.md, cross: 'CENTER', bg, line: true, w: 358 }); await icon(c, ic, fg, 20);
  const t = await named(c, 'message', msg, 'Mobile/Label', 'text/primary'); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; prop(c, 'Message', t); place(c);
}
if (!exists('Empty state')) {
  const c = comp('Empty state', { gap: 12, p: 32, cross: 'CENTER', main: 'CENTER', w: 342 });
  const m = box(c, 'media', { w: 72, h: 72, r: 999, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' }); await icon(m, 'info', 'accent/text', 32);
  prop(c, 'Title', await named(c, 'title', 'Nothing here yet', 'Mobile/H2', 'text/primary', { fill: true, center: true }));
  prop(c, 'Body', await named(c, 'body', 'Say what to do next.', 'Mobile/Body', 'text/secondary', { fill: true, center: true }));
  const b = await use(c, 'Button', { Variant: 'Primary' }, { Label: 'Add first item' }); b.layoutSizingHorizontal = 'FILL'; b.name = 'action'; place(c);
}
if (!exists('Stat card')) {
  const c = comp('Stat card', { gap: 4, p: 16, r: R.lg, bg: 'bg/card', line: true, w: 280 });
  prop(c, 'Label', await named(c, 'label', 'Total', 'Web/Caption', 'text/secondary', { fill: true }));
  prop(c, 'Value', await named(c, 'value', '1,240', 'Web/H1', 'text/primary', { fill: true }));
  prop(c, 'Note', await named(c, 'note', '+8% this month', 'Web/Caption', 'accent/text', { fill: true })); place(c);
}
if (CFG.nav && !exists('Sidebar')) {
  const out = [], all = CFG.nav.flatMap(g => g[1].map(i => i[0])), u = CFG.user || { name: 'Alex Lee', role: 'Admin', initials: 'AL' };
  for (const active of all) {
    const c = comp('Active=' + active, { gap: 4, px: 16, py: 24, w: 280, h: 1080, bg: 'bg/card', line: true });
    await text(c, CFG.product || 'Product', 'Web/H2');
    for (const [group, items] of CFG.nav) {
      const g = box(c, group, { px: 12, py: 12, w: 'fill' }); await text(g, group.toUpperCase(), 'Web/Caption', 'text/secondary');
      for (const [label, ic] of items) { const on = label === active; const r = box(c, 'Tab ' + label, { dir: 'row', h: 44, r: R.md, px: 12, gap: 12, cross: 'CENTER', w: 'fill', bg: on ? 'accent/primary' : undefined }); await icon(r, ic, on ? 'text/on-accent' : 'text/secondary', 20); await text(r, label, 'Web/Label', on ? 'text/on-accent' : 'text/primary'); }
    }
    const sp = box(c, 'spacer', { w: 'fill' }); sp.layoutGrow = 1;
    const acc = box(c, 'account', { dir: 'row', gap: 12, p: 12, r: R.lg, bg: 'bg/subtle', cross: 'CENTER', w: 'fill' });
    const av = box(acc, 'avatar', { w: 40, h: 40, r: 999, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' }); await text(av, u.initials, 'Web/Label', 'accent/text');
    const tx = box(acc, 'who', { gap: 0, w: 'fill' }); await text(tx, u.name, 'Web/Label'); await text(tx, u.role, 'Web/Caption', 'text/secondary'); await icon(acc, 'logout', 'status/error', 20);
    out.push(c);
  }
  set('Sidebar', out, {});
}
if (!exists('Checkbox')) {
  const out = [];
  for (const state of ['Unchecked', 'Checked']) {
    const c = comp('State=' + state, { dir: 'row', gap: 12, h: 44, cross: 'CENTER' });
    const b = box(c, 'box', { w: 20, h: 20, r: Math.min(R.sm, 6), main: 'CENTER', cross: 'CENTER', bg: state === 'Checked' ? 'accent/primary' : 'bg/card', line: state === 'Unchecked' });
    if (state === 'Checked') await icon(b, 'check', 'text/on-accent', 14);
    await named(c, 'label', 'Option', 'Mobile/Body', 'text/primary'); out.push(c);
  }
  set('Checkbox', out, { Label: 'label' });
}
if (!exists('Toggle')) {
  const out = [];
  for (const state of ['Off', 'On']) {
    const c = comp('State=' + state, { dir: 'row', gap: 12, h: 44, cross: 'CENTER' });
    const track = box(c, 'track', { dir: 'row', w: 48, h: 28, p: 2, r: 999, cross: 'CENTER', main: state === 'On' ? 'MAX' : 'MIN', bg: state === 'On' ? 'accent/primary' : 'bg/subtle', line: state === 'Off' });
    box(track, 'thumb', { w: 24, h: 24, r: 999, bg: state === 'On' ? 'text/on-accent' : 'bg/card' });
    await named(c, 'label', 'Setting', 'Mobile/Body', 'text/primary'); out.push(c);
  }
  set('Toggle', out, { Label: 'label' });
}
if (!exists('Radio')) {
  const out = [];
  for (const state of ['Unselected', 'Selected']) {
    const c = comp('State=' + state, { dir: 'row', gap: 12, h: 44, cross: 'CENTER' });
    const ring = box(c, 'ring', { w: 20, h: 20, r: 999, main: 'CENTER', cross: 'CENTER', bg: 'bg/card', line: state === 'Unselected' });
    if (state === 'Selected') { ring.strokes = [paint('accent/primary', ring)]; ring.strokeWeight = 2; box(ring, 'dot', { w: 10, h: 10, r: 999, bg: 'accent/primary' }); }
    await named(c, 'label', 'Choice', 'Mobile/Body', 'text/primary'); out.push(c);
  }
  set('Radio', out, { Label: 'label' });
}
if (!exists('Chip')) {
  const out = [];
  for (const state of ['Default', 'Selected']) {
    const c = comp('State=' + state, { dir: 'row', px: 16, h: 36, r: 999, main: 'CENTER', cross: 'CENTER', bg: state === 'Selected' ? 'accent/soft' : 'bg/card', line: state === 'Default' });
    await named(c, 'label', 'Filter', 'Mobile/Label', state === 'Selected' ? 'accent/text' : 'text/primary'); out.push(c);
  }
  set('Chip', out, { Label: 'label' });
}
if (!exists('Avatar')) {
  const out = [];
  for (const [sz, px, st] of [['SM', 32, 'Mobile/Caption'], ['MD', 40, 'Mobile/Label'], ['LG', 56, 'Mobile/H2']]) {
    const c = comp('Size=' + sz, { w: px, h: px, r: 999, main: 'CENTER', cross: 'CENTER', bg: 'accent/soft' });
    await named(c, 'initials', 'AL', st, 'accent/text', { center: true }); out.push(c);
  }
  set('Avatar', out, { Initials: 'initials' });
}
if (!exists('Search bar')) {
  const c = comp('Search bar', { dir: 'row', gap: 10, px: 16, h: 48, r: R.md, cross: 'CENTER', bg: 'bg/card', line: true, w: 342 });
  await icon(c, 'search', 'text/secondary', 20);
  const q = await named(c, 'query', 'Search...', 'Mobile/Body', 'text/secondary'); q.layoutSizingHorizontal = 'FILL'; prop(c, 'Query', q);
  await icon(c, 'close', 'text/tertiary', 18); place(c);
}
if (!exists('Segmented control')) {
  const out = [];
  for (const [active, labels] of [['First', ['Day', 'Week', 'Month']], ['Second', ['Day', 'Week', 'Month']], ['Third', ['Day', 'Week', 'Month']]]) {
    const c = comp('Active=' + active, { dir: 'row', gap: 4, p: 4, r: R.md, bg: 'bg/subtle', w: 342, h: 44 });
    const idx = active === 'First' ? 0 : active === 'Second' ? 1 : 2;
    for (let i = 0; i < 3; i++) {
      const on = i === idx;
      const seg = box(c, 'seg' + i, { w: 'fill', h: 'fill', r: Math.max(4, R.md - 4), main: 'CENTER', cross: 'CENTER', bg: on ? 'bg/card' : undefined });
      await named(seg, 'label' + i, labels[i], 'Mobile/Label', on ? 'text/primary' : 'text/secondary', { center: true });
    }
    out.push(c);
  }
  set('Segmented control', out, { First: 'label0', Second: 'label1', Third: 'label2' });
}
if (!exists('Tabs')) {
  const out = [];
  for (const active of ['First', 'Second', 'Third']) {
    const c = comp('Active=' + active, { dir: 'row', gap: 0, bg: 'bg/card', line: true, w: 342, h: 48 });
    const idx = active === 'First' ? 0 : active === 'Second' ? 1 : 2;
    for (const [i, lbl] of ['Overview', 'Details', 'History'].entries()) {
      const on = i === idx;
      const tab = box(c, 'tab' + i, { gap: 0, w: 'fill', h: 'fill', main: 'SPACE_BETWEEN', cross: 'CENTER' });
      box(tab, 'pad', { h: 2, w: 1 });
      await named(tab, 'label' + i, lbl, 'Mobile/Label', on ? 'accent/text' : 'text/secondary', { center: true });
      box(tab, 'indicator', { h: 3, w: 'fill', bg: on ? 'accent/primary' : undefined });
    }
    out.push(c);
  }
  set('Tabs', out, { First: 'label0', Second: 'label1', Third: 'label2' });
}
if (!exists('Accordion')) {
  const out = [];
  for (const state of ['Collapsed', 'Expanded']) {
    const c = comp('State=' + state, { gap: 10, p: 16, r: R.md, bg: 'bg/card', line: true, w: 342 });
    const head = box(c, 'header', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
    await named(head, 'title', 'How does this work?', 'Mobile/Title', 'text/primary', { fill: true });
    const ch = await icon(head, 'chevron', 'text/secondary', 18); ch.rotation = state === 'Expanded' ? -90 : 90;
    await named(c, 'body', state === 'Expanded' ? 'Clear answer with helpful details.' : '', 'Mobile/Body S', 'text/secondary', { fill: true });
    out.push(c);
  }
  set('Accordion', out, { Title: 'title', Body: 'body' });
}
if (!exists('Stepper')) {
  const c = comp('Stepper', { dir: 'row', gap: 8, cross: 'CENTER', bg: 'bg/card', line: true, r: R.md, p: 4 });
  const minus = box(c, 'minus', { w: 40, h: 40, r: Math.max(4, R.md - 4), bg: 'bg/subtle', main: 'CENTER', cross: 'CENTER' });
  await named(minus, 'm', '−', 'Mobile/Title', 'text/primary', { center: true });
  const val = await named(c, 'value', '1', 'Mobile/Title', 'text/primary', { center: true });
  val.resize(36, val.height); prop(c, 'Value', val);
  const plus = box(c, 'plus', { w: 40, h: 40, r: Math.max(4, R.md - 4), bg: 'accent/primary', main: 'CENTER', cross: 'CENTER' });
  await icon(plus, 'plus', 'text/on-accent', 18); place(c);
}
if (!exists('Pagination')) {
  const c = comp('Pagination', { dir: 'row', gap: 12, px: 16, py: 8, cross: 'CENTER', main: 'SPACE_BETWEEN', w: 420 });
  const sum = await named(c, 'summary', 'Showing 1–20 of 120', 'Web/Body S', 'text/secondary'); prop(c, 'Summary', sum);
  const nav = box(c, 'controls', { dir: 'row', gap: 8, cross: 'CENTER', w: 'hug' });
  const prev = box(nav, 'prev', { w: 36, h: 36, r: R.sm, bg: 'bg/card', line: true, main: 'CENTER', cross: 'CENTER' }); await icon(prev, 'back', 'text/primary', 16);
  await named(nav, 'page', '1 / 6', 'Web/Label', 'text/primary');
  const next = box(nav, 'next', { w: 36, h: 36, r: R.sm, bg: 'bg/card', line: true, main: 'CENTER', cross: 'CENTER' }); await icon(next, 'chevron', 'text/primary', 16);
  place(c);
}
if (!exists('Notification badge')) {
  const out = [];
  for (const [tone, bg, fg] of [['Accent', 'accent/primary', 'text/on-accent'], ['Error', 'status/error', 'text/on-accent']]) {
    const c = comp('Tone=' + tone, { px: 8, py: 2, r: 999, bg, main: 'CENTER', cross: 'CENTER' });
    await named(c, 'count', '3', 'Mobile/Caption', fg, { center: true }); out.push(c);
  }
  set('Notification badge', out, { Count: 'count' });
}
if (!exists('Product card')) {
  const c = comp('Product card', { gap: 8, p: 12, r: R.lg, bg: 'bg/card', line: true, w: 165 });
  const media = box(c, 'media', { w: 'fill', h: 120, r: R.md, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(media, 'image', 'accent/text', 28);
  prop(c, 'Title', await named(c, 'title', 'Product name', 'Mobile/Label', 'text/primary', { fill: true }));
  const row = box(c, 'price row', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  prop(c, 'Price', await named(row, 'price', '$24.00', 'Mobile/Title', 'text/primary'));
  const add = box(row, 'add', { w: 36, h: 36, r: R.sm, bg: 'accent/primary', main: 'CENTER', cross: 'CENTER' });
  await icon(add, 'cart', 'text/on-accent', 16); place(c);
}
if (!exists('Cart item')) {
  const c = comp('Cart item', { dir: 'row', gap: 12, p: 12, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', w: 342 });
  const thumb = box(c, 'thumb', { w: 56, h: 56, r: R.md, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(thumb, 'image', 'accent/text', 22);
  const info = box(c, 'info', { gap: 4, w: 'fill' });
  prop(c, 'Title', await named(info, 'title', 'Item name', 'Mobile/Title', 'text/primary', { fill: true }));
  prop(c, 'Meta', await named(info, 'meta', 'Size M · 1 pack', 'Mobile/Caption', 'text/secondary', { fill: true }));
  prop(c, 'Price', await named(info, 'price', '$24.00', 'Mobile/Label', 'text/primary'));
  await use(c, 'Stepper', {}, { Value: '1' }); place(c);
}
if (!exists('Order summary')) {
  const c = comp('Order summary', { gap: 10, p: 16, r: R.lg, bg: 'bg/card', line: true, w: 342 });
  const r1 = box(c, 'row1', { dir: 'row', main: 'SPACE_BETWEEN', w: 'fill' });
  await named(r1, 'l1', 'Subtotal', 'Mobile/Body S', 'text/secondary');
  prop(c, 'Subtotal', await named(r1, 'subtotal', '$48.00', 'Mobile/Label', 'text/primary'));
  const r2 = box(c, 'row2', { dir: 'row', main: 'SPACE_BETWEEN', w: 'fill' });
  await named(r2, 'l2', 'Delivery', 'Mobile/Body S', 'text/secondary');
  prop(c, 'Shipping', await named(r2, 'shipping', '$4.00', 'Mobile/Label', 'text/primary'));
  box(c, 'divider', { h: 1, bg: 'border/default', w: 'fill' });
  const r3 = box(c, 'row3', { dir: 'row', main: 'SPACE_BETWEEN', w: 'fill' });
  await named(r3, 'l3', 'Total', 'Mobile/Title', 'text/primary');
  prop(c, 'Total', await named(r3, 'total', '$52.00', 'Mobile/H2', 'text/primary')); place(c);
}
if (!exists('Chat bubble')) {
  const out = [];
  for (const sender of ['Incoming', 'Outgoing']) {
    const outg = sender === 'Outgoing';
    const c = comp('Sender=' + sender, { gap: 4, px: 14, py: 10, r: R.lg, bg: outg ? 'accent/primary' : 'bg/card', line: !outg, w: 260 });
    await named(c, 'message', 'Hey! Your order is ready for pickup.', 'Mobile/Body S', outg ? 'text/on-accent' : 'text/primary', { fill: true });
    await named(c, 'time', '10:24 AM', 'Mobile/Caption', outg ? 'text/on-accent' : 'text/tertiary');
    out.push(c);
  }
  set('Chat bubble', out, { Message: 'message', Time: 'time' });
}
if (!exists('Chat composer')) {
  const c = comp('Chat composer', { dir: 'row', gap: 10, px: 12, py: 8, bg: 'bg/card', line: true, cross: 'CENTER', w: 390 });
  const att = box(c, 'attach', { w: 40, h: 40, r: 999, bg: 'bg/subtle', main: 'CENTER', cross: 'CENTER' });
  await icon(att, 'plus', 'text/primary', 18);
  const inp = box(c, 'input', { dir: 'row', px: 14, h: 40, r: 999, bg: 'bg/app', line: true, cross: 'CENTER', w: 'fill' });
  prop(c, 'Placeholder', await named(inp, 'placeholder', 'Write a message...', 'Mobile/Body S', 'text/secondary', { fill: true }));
  const send = box(c, 'send', { w: 40, h: 40, r: 999, bg: 'accent/primary', main: 'CENTER', cross: 'CENTER' });
  await icon(send, 'share', 'text/on-accent', 18); place(c);
}
if (!exists('Conversation row')) {
  const c = comp('Conversation row', { dir: 'row', gap: 12, p: 12, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', w: 342 });
  await use(c, 'Avatar', { Size: 'MD' }, { Initials: 'ML' });
  const mid = box(c, 'mid', { gap: 2, w: 'fill' });
  const top = box(mid, 'top', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  prop(c, 'Name', await named(top, 'name', 'Maya Lin', 'Mobile/Title', 'text/primary'));
  prop(c, 'Time', await named(top, 'time', '2m', 'Mobile/Caption', 'text/tertiary'));
  const bot = box(mid, 'bot', { dir: 'row', gap: 8, main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  prop(c, 'Preview', await named(bot, 'preview', 'Sounds good, see you at 5!', 'Mobile/Body S', 'text/secondary', { fill: true }));
  await use(bot, 'Notification badge', { Tone: 'Accent' }, { Count: '2' }); place(c);
}
if (!exists('Rating row')) {
  const c = comp('Rating row', { dir: 'row', gap: 6, cross: 'CENTER' });
  for (let i = 0; i < 5; i++) await icon(c, 'star', i < 4 ? 'status/warning' : 'border/default', 16);
  prop(c, 'Score', await named(c, 'score', '4.8', 'Mobile/Label', 'text/primary'));
  prop(c, 'Count', await named(c, 'count', '(128)', 'Mobile/Caption', 'text/secondary')); place(c);
}
if (!exists('Notification row')) {
  const c = comp('Notification row', { dir: 'row', gap: 12, p: 12, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', w: 342 });
  const ic = box(c, 'icon', { w: 40, h: 40, r: 999, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(ic, 'bell', 'accent/text', 18);
  const tx = box(c, 'text', { gap: 2, w: 'fill' });
  prop(c, 'Title', await named(tx, 'title', 'Order shipped', 'Mobile/Label', 'text/primary', { fill: true }));
  prop(c, 'Body', await named(tx, 'body', 'Arriving tomorrow by 6 PM', 'Mobile/Body S', 'text/secondary', { fill: true }));
  prop(c, 'Time', await named(c, 'time', '1h', 'Mobile/Caption', 'text/tertiary'));
  box(c, 'unread', { w: 8, h: 8, r: 999, bg: 'accent/primary' }); place(c);
}
if (!exists('Booking slot')) {
  const out = [];
  for (const state of ['Available', 'Selected']) {
    const sel = state === 'Selected';
    const c = comp('State=' + state, { gap: 2, px: 16, py: 12, r: R.md, bg: sel ? 'accent/soft' : 'bg/card', line: true, cross: 'CENTER', w: 108 });
    if (sel) { c.strokes = [paint('accent/primary', c)]; c.strokeWeight = 2; }
    await named(c, 'time', '10:30 AM', 'Mobile/Label', sel ? 'accent/text' : 'text/primary', { center: true });
    await named(c, 'sub', '30 min', 'Mobile/Caption', sel ? 'accent/text' : 'text/secondary', { center: true });
    out.push(c);
  }
  set('Booking slot', out, { Time: 'time', Subtitle: 'sub' });
}
if (!exists('Payment method card')) {
  const out = [];
  for (const state of ['Default', 'Selected']) {
    const sel = state === 'Selected';
    const c = comp('State=' + state, { dir: 'row', gap: 12, p: 14, r: R.lg, bg: sel ? 'accent/soft' : 'bg/card', line: true, cross: 'CENTER', w: 342 });
    if (sel) { c.strokes = [paint('accent/primary', c)]; c.strokeWeight = 2; }
    await icon(c, 'card', sel ? 'accent/text' : 'text/primary', 22);
    const tx = box(c, 'meta', { gap: 2, w: 'fill' });
    await named(tx, 'brand', 'Visa ending in 4242', 'Mobile/Label', 'text/primary', { fill: true });
    await named(tx, 'expiry', 'Expires 08/28', 'Mobile/Caption', 'text/secondary', { fill: true });
    const dot = box(c, 'radio', { w: 18, h: 18, r: 999, bg: sel ? 'accent/primary' : 'bg/card', line: !sel, main: 'CENTER', cross: 'CENTER' });
    if (sel) await icon(dot, 'check', 'text/on-accent', 12);
    out.push(c);
  }
  set('Payment method card', out, { Brand: 'brand', Expiry: 'expiry' });
}
if (!exists('Promo code bar')) {
  const c = comp('Promo code bar', { dir: 'row', gap: 8, p: 6, r: R.md, bg: 'bg/card', line: true, cross: 'CENTER', w: 342 });
  prop(c, 'Placeholder', await named(c, 'placeholder', 'Enter promo code', 'Mobile/Body S', 'text/secondary', { fill: true }));
  const b = await use(c, 'Button', { Variant: 'Secondary' }, { Label: 'Apply' });
  b.layoutSizingHorizontal = 'HUG'; b.resize(b.width, 40); place(c);
}
if (!exists('File upload dropzone')) {
  const c = comp('File upload dropzone', { gap: 8, p: 24, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', main: 'CENTER', w: 342 });
  c.dashPattern = [6, 4];
  const ic = box(c, 'icon', { w: 44, h: 44, r: 999, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(ic, 'upload', 'accent/text', 20);
  prop(c, 'Title', await named(c, 'title', 'Tap to upload file', 'Mobile/Title', 'text/primary', { fill: true, center: true }));
  prop(c, 'Hint', await named(c, 'hint', 'PNG, JPG or PDF up to 10 MB', 'Mobile/Caption', 'text/secondary', { fill: true, center: true }));
  place(c);
}
if (!exists('OTP code input')) {
  const c = comp('OTP code input', { dir: 'row', gap: 10, main: 'CENTER', cross: 'CENTER', w: 342 });
  for (const ch of ['4', '8', '2', '•', '•', '•']) {
    const cell = box(c, 'cell', { w: 48, h: 56, r: R.md, bg: 'bg/card', line: true, main: 'CENTER', cross: 'CENTER' });
    await named(cell, 'digit', ch, 'Mobile/H2', ch === '•' ? 'text/tertiary' : 'text/primary', { center: true });
  }
  place(c);
}
if (!exists('Social post card')) {
  const c = comp('Social post card', { gap: 12, p: 16, r: R.lg, bg: 'bg/card', line: true, w: 342 });
  const head = box(c, 'author row', { dir: 'row', gap: 10, cross: 'CENTER', w: 'fill' });
  await use(head, 'Avatar', { Size: 'SM' }, { Initials: 'AL' });
  const who = box(head, 'who', { gap: 0, w: 'fill' });
  prop(c, 'Author', await named(who, 'author', 'Alex Lee', 'Mobile/Label', 'text/primary', { fill: true }));
  prop(c, 'Time', await named(who, 'time', '15m ago', 'Mobile/Caption', 'text/tertiary', { fill: true }));
  const media = box(c, 'media', { w: 'fill', h: 160, r: R.md, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(media, 'image', 'accent/text', 32);
  prop(c, 'Caption', await named(c, 'caption', 'Morning routine complete.', 'Mobile/Body S', 'text/primary', { fill: true }));
  const acts = box(c, 'actions', { dir: 'row', gap: 16, cross: 'CENTER', w: 'fill' });
  const lk = box(acts, 'like', { dir: 'row', gap: 6, cross: 'CENTER', w: 'hug' });
  await icon(lk, 'heart', 'text/secondary', 18);
  prop(c, 'Likes', await named(lk, 'likes', '42', 'Mobile/Caption', 'text/secondary'));
  await icon(acts, 'share', 'text/secondary', 18); place(c);
}
if (!exists('Comment row')) {
  const c = comp('Comment row', { dir: 'row', gap: 10, p: 12, r: R.md, bg: 'bg/card', line: true, cross: 'MIN', w: 342 });
  await use(c, 'Avatar', { Size: 'SM' }, { Initials: 'ML' });
  const body = box(c, 'body', { gap: 4, w: 'fill' });
  const head = box(body, 'head', { dir: 'row', main: 'SPACE_BETWEEN', w: 'fill' });
  prop(c, 'Author', await named(head, 'author', 'Maya Lin', 'Mobile/Label', 'text/primary'));
  prop(c, 'Time', await named(head, 'time', '5m', 'Mobile/Caption', 'text/tertiary'));
  prop(c, 'Text', await named(body, 'text', 'Looks super clean and easy to follow.', 'Mobile/Body S', 'text/secondary', { fill: true }));
  place(c);
}
if (!exists('Media player bar')) {
  const c = comp('Media player bar', { gap: 10, p: 12, r: R.lg, bg: 'bg/card', line: true, w: 342 });
  const top = box(c, 'row', { dir: 'row', gap: 12, cross: 'CENTER', w: 'fill' });
  const art = box(top, 'artwork', { w: 44, h: 44, r: R.sm, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(art, 'star', 'accent/text', 20);
  const meta = box(top, 'meta', { gap: 2, w: 'fill' });
  prop(c, 'Title', await named(meta, 'title', 'Focus Session', 'Mobile/Label', 'text/primary', { fill: true }));
  prop(c, 'Artist', await named(meta, 'artist', 'Daily Mix · 12:40', 'Mobile/Caption', 'text/secondary', { fill: true }));
  const play = box(top, 'play', { w: 40, h: 40, r: 999, bg: 'accent/primary', main: 'CENTER', cross: 'CENTER' });
  await icon(play, 'chevron', 'text/on-accent', 18);
  progressBar(c, 45, { width: 318, h: 4 }); place(c);
}
if (!exists('Timeline step')) {
  const out = [];
  for (const state of ['Done', 'Current', 'Upcoming']) {
    const c = comp('State=' + state, { dir: 'row', gap: 12, px: 12, py: 8, cross: 'CENTER', w: 342 });
    const bg = state === 'Done' ? 'status/success' : (state === 'Current' ? 'accent/primary' : 'bg/subtle');
    const dot = box(c, 'dot', { w: 24, h: 24, r: 999, bg, main: 'CENTER', cross: 'CENTER' });
    if (state === 'Done') await icon(dot, 'check', 'text/on-accent', 14);
    const tx = box(c, 'text', { gap: 2, w: 'fill' });
    await named(tx, 'title', 'Order confirmed', 'Mobile/Label', state === 'Upcoming' ? 'text/secondary' : 'text/primary', { fill: true });
    await named(tx, 'time', '10:15 AM', 'Mobile/Caption', 'text/tertiary', { fill: true });
    out.push(c);
  }
  set('Timeline step', out, { Title: 'title', Time: 'time' });
}
if (!exists('Date strip')) {
  const c = comp('Date strip', { dir: 'row', gap: 6, p: 8, r: R.lg, bg: 'bg/card', line: true, main: 'SPACE_BETWEEN', w: 342 });
  for (const [i, [d, n]] of [['M', '14'], ['T', '15'], ['W', '16'], ['T', '17'], ['F', '18'], ['S', '19'], ['S', '20']].entries()) {
    const on = i === 2;
    const cell = box(c, 'day' + i, { gap: 2, w: 40, h: 56, r: R.md, bg: on ? 'accent/primary' : undefined, main: 'CENTER', cross: 'CENTER' });
    await named(cell, 'd' + i, d, 'Mobile/Caption', on ? 'text/on-accent' : 'text/secondary', { center: true });
    await named(cell, 'n' + i, n, 'Mobile/Label', on ? 'text/on-accent' : 'text/primary', { center: true });
  }
  place(c);
}
if (!exists('Wallet balance card')) {
  const c = comp('Wallet balance card', { gap: 12, p: 20, r: R.xl, bg: 'accent/primary', w: 342 });
  const top = box(c, 'top', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  prop(c, 'Label', await named(top, 'label', 'Available balance', 'Mobile/Body S', 'text/on-accent'));
  await icon(top, 'card', 'text/on-accent', 20);
  prop(c, 'Balance', await named(c, 'balance', '$4,820.50', 'Mobile/Display', 'text/on-accent', { fill: true }));
  prop(c, 'Change', await named(c, 'change', '+$320.00 this week', 'Mobile/Caption', 'text/on-accent', { fill: true }));
  place(c);
}
if (!exists('Transaction row')) {
  const c = comp('Transaction row', { dir: 'row', gap: 12, p: 12, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', w: 342 });
  const ic = box(c, 'icon', { w: 40, h: 40, r: R.md, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(ic, 'card', 'accent/text', 18);
  const mid = box(c, 'mid', { gap: 2, w: 'fill' });
  prop(c, 'Title', await named(mid, 'title', 'Coffee Roasters', 'Mobile/Label', 'text/primary', { fill: true }));
  prop(c, 'Category', await named(mid, 'category', 'Dining · Today', 'Mobile/Caption', 'text/secondary', { fill: true }));
  prop(c, 'Amount', await named(c, 'amount', '-$6.50', 'Mobile/Title', 'text/primary'));
  place(c);
}
if (!exists('Map location card')) {
  const c = comp('Map location card', { dir: 'row', gap: 12, p: 14, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', w: 342 });
  const pin = box(c, 'pin', { w: 44, h: 44, r: R.md, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  await icon(pin, 'location', 'accent/text', 22);
  const tx = box(c, 'text', { gap: 2, w: 'fill' });
  prop(c, 'Title', await named(tx, 'title', 'Central Station', 'Mobile/Title', 'text/primary', { fill: true }));
  prop(c, 'Address', await named(tx, 'address', '240 Market St · 0.4 km', 'Mobile/Body S', 'text/secondary', { fill: true }));
  await icon(c, 'chevron', 'text/tertiary', 18); place(c);
}
if (!exists('Kanban task card')) {
  const c = comp('Kanban task card', { gap: 10, p: 14, r: R.lg, bg: 'bg/card', line: true, w: 280 });
  await use(c, 'Status pill', { Tone: 'Accent' }, { Label: 'In Progress' });
  prop(c, 'Title', await named(c, 'title', 'Finalize checkout flow', 'Web/Title', 'text/primary', { fill: true }));
  const bot = box(c, 'footer', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  prop(c, 'Due', await named(bot, 'due', 'Due Fri', 'Web/Caption', 'text/secondary'));
  await use(bot, 'Avatar', { Size: 'SM' }, { Initials: 'AL' }); place(c);
}
if (!exists('Pricing tier card')) {
  const out = [];
  for (const state of ['Default', 'Featured']) {
    const feat = state === 'Featured';
    const c = comp('State=' + state, { gap: 12, p: 20, r: R.xl, bg: feat ? 'accent/soft' : 'bg/card', line: true, w: 300 });
    if (feat) { c.strokes = [paint('accent/primary', c)]; c.strokeWeight = 2; }
    await named(c, 'plan', feat ? 'Pro Plan' : 'Starter Plan', 'Web/H2', 'text/primary', { fill: true });
    await named(c, 'price', feat ? '$29 / month' : '$0 / month', 'Web/H1', feat ? 'accent/text' : 'text/primary', { fill: true });
    await named(c, 'note', feat ? 'Everything for growing teams.' : 'Core tools for individuals.', 'Web/Body S', 'text/secondary', { fill: true });
    const b = await use(c, 'Button', { Variant: feat ? 'Primary' : 'Outline' }, { Label: feat ? 'Upgrade to Pro' : 'Get Started' });
    b.layoutSizingHorizontal = 'FILL'; out.push(c);
  }
  set('Pricing tier card', out, { Plan: 'plan', Price: 'price', Note: 'note' });
}
if (!exists('Quick action grid')) {
  const c = comp('Quick action grid', { dir: 'row', gap: 10, w: 342 });
  for (const [lbl, ic] of [['Send', 'share'], ['Add', 'plus'], ['Scan', 'search'], ['More', 'grid']]) {
    const tile = box(c, 'tile ' + lbl, { gap: 6, p: 12, r: R.md, bg: 'bg/card', line: true, cross: 'CENTER', main: 'CENTER', w: 'fill' });
    await icon(tile, ic, 'accent/text', 20);
    await named(tile, 'lbl_' + lbl, lbl, 'Mobile/Caption', 'text/primary', { center: true });
  }
  place(c);
}
if (!exists('Select field')) {
  const c = comp('Select field', { gap: 8, w: 342 });
  prop(c, 'Label', await named(c, 'label', 'Category', 'Mobile/Label', 'text/primary', { fill: true }));
  const f = box(c, 'field', { dir: 'row', h: 48, px: 16, r: R.md, cross: 'CENTER', main: 'SPACE_BETWEEN', bg: 'bg/card', line: true, w: 'fill' });
  prop(c, 'Value', await named(f, 'value', 'Select an option', 'Mobile/Body', 'text/primary'));
  const ch = await icon(f, 'chevron', 'text/secondary', 18); ch.rotation = -90;
  place(c);
}
if (!exists('Text area')) {
  const out = [];
  for (const state of ['Default', 'Error']) {
    const c = comp('State=' + state, { gap: 8, w: 342 });
    await named(c, 'label', 'Notes', 'Mobile/Label', 'text/primary', { fill: true });
    const f = box(c, 'field', { p: 14, h: 112, r: R.md, bg: 'bg/card', line: true, w: 'fill' });
    if (state === 'Error') f.strokes = [paint('status/error', f)];
    await named(f, 'value', 'Add details here...', 'Mobile/Body S', 'text/secondary', { fill: true });
    if (state === 'Error') await named(c, 'help', 'Please enter at least 10 characters', 'Mobile/Caption', 'status/error', { fill: true });
    out.push(c);
  }
  const s = set('Text area', out, { Label: 'label', Value: 'value' });
  const k = s.addComponentProperty('Help', 'TEXT', 'Please enter at least 10 characters');
  s.children[1].findOne(n => n.name === 'help').componentPropertyReferences = { characters: k };
}
if (!exists('Progress tracker')) {
  const c = comp('Progress tracker', { gap: 10, p: 16, r: R.lg, bg: 'bg/card', line: true, w: 342 });
  const row = box(c, 'head', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
  prop(c, 'Title', await named(row, 'title', 'Profile setup', 'Mobile/Title', 'text/primary'));
  prop(c, 'Value', await named(row, 'value', '75%', 'Mobile/Label', 'accent/text'));
  progressBar(c, 75, { width: 310, h: 8 }); place(c);
}
if (!exists('Breadcrumb bar')) {
  const c = comp('Breadcrumb bar', { dir: 'row', gap: 6, cross: 'CENTER', w: 'hug' });
  await icon(c, 'back', 'text/secondary', 16);
  prop(c, 'Parent', await named(c, 'parent', 'Orders', 'Web/Label', 'text/secondary'));
  await icon(c, 'chevron', 'text/tertiary', 14);
  prop(c, 'Current', await named(c, 'current', 'Order #1042', 'Web/Label', 'text/primary'));
  place(c);
}
if (!exists('Filter bar')) {
  const c = comp('Filter bar', { dir: 'row', gap: 8, cross: 'CENTER', w: 342 });
  const btn = box(c, 'filter btn', { w: 36, h: 36, r: 999, bg: 'bg/card', line: true, main: 'CENTER', cross: 'CENTER' });
  await icon(btn, 'filter', 'text/primary', 16);
  await use(c, 'Chip', { State: 'Selected' }, { Label: 'All' });
  await use(c, 'Chip', { State: 'Default' }, { Label: 'Active' });
  await use(c, 'Chip', { State: 'Default' }, { Label: 'Saved' });
  place(c);
}
if (!exists('Metric tile')) {
  const c = comp('Metric tile', { gap: 4, p: 14, r: R.lg, bg: 'bg/card', line: true, w: 165 });
  prop(c, 'Label', await named(c, 'label', 'Streak', 'Mobile/Caption', 'text/secondary', { fill: true }));
  prop(c, 'Value', await named(c, 'value', '14 days', 'Mobile/H2', 'text/primary', { fill: true }));
  prop(c, 'Delta', await named(c, 'delta', '+3 vs last wk', 'Mobile/Caption', 'status/success', { fill: true }));
  place(c);
}
if (!exists('Empty card')) {
  const c = comp('Empty card', { gap: 8, p: 20, r: R.lg, bg: 'bg/card', line: true, cross: 'CENTER', main: 'CENTER', w: 342 });
  await icon(c, 'info', 'accent/text', 24);
  prop(c, 'Title', await named(c, 'title', 'No items yet', 'Mobile/Title', 'text/primary', { fill: true, center: true }));
  prop(c, 'Body', await named(c, 'body', 'Items you add will show up here.', 'Mobile/Body S', 'text/secondary', { fill: true, center: true }));
  place(c);
}
if (!exists('Confirmation bar')) {
  const c = comp('Confirmation bar', { dir: 'row', gap: 12, p: 16, px: 24, bg: 'bg/card', line: true, w: 390 });
  const b1 = await use(c, 'Button', { Variant: 'Outline' }, { Label: 'Cancel' });
  b1.layoutSizingHorizontal = 'FILL';
  const b2 = await use(c, 'Button', { Variant: 'Primary' }, { Label: 'Confirm' });
  b2.layoutSizingHorizontal = 'FILL'; place(c);
}
return { made, components: lib.children.filter(n => n.type === 'COMPONENT' || n.type === 'COMPONENT_SET').map(n => n.name).filter(n => !n.startsWith('Icon/')) };
