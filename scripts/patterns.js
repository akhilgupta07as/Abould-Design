// Reusable, rubric-4+ screen composition patterns. Send after lib.js: CFG + lib.js + patterns.js + build step.
// All patterns use Tokens variables, Text styles, and Components from components.js.

// 1. Auth screen: brand header, fields, Primary CTA, "or" divider, Social buttons BELOW CTA, switch link.
const authPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Auth', o.w || 390, o.h || 844, 'bg/app');
  const body = box(s, 'Content', { gap: 20, p: 24, w: 'fill' });
  body.layoutGrow = 1;
  const head = box(body, 'Brand header', { gap: 8, w: 'fill' });
  const badge = box(head, 'logo mark', { w: 48, h: 48, r: 12, bg: 'accent/primary', main: 'CENTER', cross: 'CENTER' });
  await icon(badge, o.logoIcon || 'star', 'text/on-accent', 24);
  await text(head, o.title || 'Welcome back', 'Mobile/H1', 'text/primary', { fill: true });
  await text(head, o.subtitle || 'Sign in to continue.', 'Mobile/Body S', 'text/secondary', { fill: true });

  const form = box(body, 'Form', { gap: 12, w: 'fill' });
  for (const f of o.fields || [{ Label: 'Email', Value: 'alex@example.com' }, { Label: 'Password', Value: '••••••••' }]) {
    const tf = await use(form, 'Textfield', { State: 'Default' }, f);
    tf.layoutSizingHorizontal = 'FILL';
  }
  const cta = await use(body, 'Button', { Variant: 'Primary' }, { Label: o.cta || 'Continue' });
  cta.layoutSizingHorizontal = 'FILL';

  const divRow = box(body, 'Or divider', { dir: 'row', gap: 12, cross: 'CENTER', w: 'fill' });
  divider(divRow); await text(divRow, 'or', 'Mobile/Caption', 'text/secondary'); divider(divRow);

  const socials = box(body, 'Social buttons', { dir: 'row', gap: 12, w: 'fill' });
  for (const prov of o.providers || ['Google', 'Apple']) {
    const sb = await use(socials, 'Social button', { Provider: prov }, {});
    sb.layoutSizingHorizontal = 'FILL';
  }
  await text(body, o.switchText || 'New here? Create an account', 'Mobile/Label', 'accent/text', { fill: true, center: true });
  return s;
};

// 2. Search & Filter List screen: Top bar, Search field, Chip filters, List rows, optional Tab bar.
const listSearchPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Browse', o.w || 390, o.h || 844, 'bg/app');
  const top = await use(s, 'Top bar', {}, { Title: o.title || 'Browse' });
  top.layoutSizingHorizontal = 'FILL';
  const body = box(s, 'Content', { gap: 16, px: 24, py: 12, w: 'fill' });
  body.layoutGrow = 1;

  const search = box(body, 'Search bar', { dir: 'row', gap: 8, px: 16, h: 48, r: 12, cross: 'CENTER', bg: 'bg/card', line: true, w: 'fill' });
  await icon(search, 'search', 'text/secondary', 20);
  await text(search, o.placeholder || 'Search items...', 'Mobile/Body', 'text/secondary');

  const chips = box(body, 'Chip row', { dir: 'row', gap: 8, w: 'fill' });
  for (const [i, label] of (o.filters || ['All', 'Recent', 'Saved']).entries()) {
    await use(chips, 'Chip', { State: i === 0 ? 'Selected' : 'Default' }, { Label: label });
  }

  const list = box(body, 'List', { gap: 10, w: 'fill' });
  for (const item of o.items || [{ Title: 'First item', Detail: 'Updated today' }, { Title: 'Second item', Detail: '3 steps left' }]) {
    const row = await use(list, 'List row', {}, item);
    row.layoutSizingHorizontal = 'FILL';
  }
  if (o.activeTab) {
    const tb = await use(s, 'Tab bar', { Active: o.activeTab }, {});
    tb.layoutSizingHorizontal = 'FILL';
  }
  return s;
};

// 3. Detail + Pinned Bottom CTA screen: Top bar (with back), Hero card, Key facts, Sticky bottom bar.
const detailActionPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Detail', o.w || 390, o.h || 844, 'bg/app');
  const top = await use(s, 'Top bar', {}, { Title: o.title || 'Details' });
  top.layoutSizingHorizontal = 'FILL';
  const body = box(s, 'Content', { gap: 16, p: 24, w: 'fill' });
  body.layoutGrow = 1;

  const hero = box(body, 'Hero summary', { gap: 6, p: 20, r: 16, bg: 'bg/card', line: true, w: 'fill' });
  await shadow(hero, 'Card');
  if (o.status) await use(hero, 'Status pill', { Tone: o.tone || 'Accent' }, { Label: o.status });
  await text(hero, o.headline || 'Summary Title', 'Mobile/H2', 'text/primary', { fill: true });
  await text(hero, o.sub || 'Supporting metric or description', 'Mobile/Body S', 'text/secondary', { fill: true });

  const facts = box(body, 'Facts', { gap: 12, p: 16, r: 16, bg: 'bg/card', line: true, w: 'fill' });
  for (const [k, v] of o.facts || [['Status', 'Active'], ['Updated', 'Today']]) {
    const r = box(facts, 'Fact ' + k, { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
    await text(r, k, 'Mobile/Body S', 'text/secondary');
    await text(r, v, 'Mobile/Label', 'text/primary');
  }

  const bar = box(s, 'Button area', { p: 16, px: 24, bg: 'bg/card', line: true, w: 'fill' });
  const cta = await use(bar, 'Button', { Variant: 'Primary' }, { Label: o.cta || 'Save Changes' });
  cta.layoutSizingHorizontal = 'FILL';
  return s;
};

// 4. Settings / Profile screen: Top bar, Avatar profile card, Toggle rows, optional Tab bar.
const settingsPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Settings', o.w || 390, o.h || 844, 'bg/app');
  const top = await use(s, 'Top bar', {}, { Title: o.title || 'Settings' });
  top.layoutSizingHorizontal = 'FILL';
  const body = box(s, 'Content', { gap: 16, p: 24, w: 'fill' });
  body.layoutGrow = 1;

  const profile = box(body, 'Profile card', { dir: 'row', gap: 12, p: 16, r: 16, bg: 'bg/card', line: true, cross: 'CENTER', w: 'fill' });
  await use(profile, 'Avatar', { Size: 'LG' }, { Initials: o.initials || 'AL' });
  const info = box(profile, 'who', { gap: 2, w: 'fill' });
  await text(info, o.userName || 'Alex Lee', 'Mobile/Title', 'text/primary', { fill: true });
  await text(info, o.userSub || 'alex@example.com', 'Mobile/Body S', 'text/secondary', { fill: true });

  const prefs = box(body, 'Preferences', { gap: 8, p: 16, r: 16, bg: 'bg/card', line: true, w: 'fill' });
  for (const t of o.toggles || [{ Label: 'Push notifications', on: true }, { Label: 'Dark appearance', on: false }]) {
    const tg = await use(prefs, 'Toggle', { State: t.on ? 'On' : 'Off' }, { Label: t.Label });
    tg.layoutSizingHorizontal = 'FILL';
  }
  if (o.activeTab) {
    const tb = await use(s, 'Tab bar', { Active: o.activeTab }, {});
    tb.layoutSizingHorizontal = 'FILL';
  }
  return s;
};

// 5. Admin / Web App Overview Dashboard (1440x900+): Sidebar + pageHeader + KPI strip + barChart + action queue table.
// Send after lib.js + admin.js + patterns.js.
const dashboardPattern = async (parent, o = {}) => {
  const W = o.w || 1440, H = o.h || 900, sideW = o.hasSidebar === false ? 0 : 280;
  const s = screen(parent, o.name || 'Overview', W, H, 'bg/app');
  const shell = box(s, 'Shell', { dir: 'row', gap: 0, w: 'fill', h: 'fill' });
  if (sideW) {
    const sb = await use(shell, 'Sidebar', { Active: o.activeNav || 'Overview' }, {});
    sb.layoutSizingVertical = 'FILL';
  }
  const main = box(shell, 'Main', { gap: 24, p: 32, w: 'fill', h: 'fill' });
  await pageHeader(main, o.header || { title: 'Overview', sub: 'Today across your workspace', primary: 'New item' });

  const kpis = box(main, 'KPI strip', { dir: 'row', gap: 16, w: 'fill' });
  for (const k of o.kpis || [
    { label: 'Active users', value: '1,420', delta: '+12%', period: 'vs last 30 days', good: true },
    { label: 'Pending tasks', value: '18', delta: '-4', period: 'vs yesterday', good: true },
    { label: 'Conversion', value: '4.8%', delta: '+0.6%', period: 'vs last month', good: true }
  ]) {
    await kpi(kpis, k);
  }

  const contentW = W - sideW - 64;
  await chartBars(main, o.chart || [
    { label: 'Mon', value: 42 }, { label: 'Tue', value: 58 }, { label: 'Wed', value: 76, active: true },
    { label: 'Thu', value: 64 }, { label: 'Fri', value: 71 }
  ], { title: o.chartTitle || 'Weekly activity', period: o.chartPeriod || 'Last 5 days', stylePrefix: 'Web', h: 160 });

  if (o.table) await table(main, Object.assign({ width: contentW }, o.table));
  return s;
};

// 6. Admin / Web List & Table view: Sidebar + pageHeader + toolbar + structured table.
const webTablePattern = async (parent, o = {}) => {
  const W = o.w || 1440, H = o.h || 900, sideW = o.hasSidebar === false ? 0 : 280;
  const s = screen(parent, o.name || 'List', W, H, 'bg/app');
  const shell = box(s, 'Shell', { dir: 'row', gap: 0, w: 'fill', h: 'fill' });
  if (sideW) {
    const sb = await use(shell, 'Sidebar', { Active: o.activeNav || 'Items' }, {});
    sb.layoutSizingVertical = 'FILL';
  }
  const main = box(shell, 'Main', { gap: 20, p: 32, w: 'fill', h: 'fill' });
  await pageHeader(main, o.header || { title: 'Items', sub: 'Manage records and status', primary: 'Add item' });
  await toolbar(main, o.toolbar || { tabs: [['All', 42], ['Active', 30], ['Archived', 12]], active: 'All', search: 'Search records...', filters: ['Status: All'] });
  const contentW = W - sideW - 64;
  const availW = contentW - 200; // account for pad (32), gaps (4*24=96), and select checkbox (56)
  const cols = o.columns || [
    { title: 'Item', w: Math.round(availW * 0.36), type: 'main' },
    { title: 'Category', w: Math.round(availW * 0.20), type: 'text' },
    { title: 'Amount', w: Math.round(availW * 0.16), type: 'number' },
    { title: 'Status', w: Math.round(availW * 0.18), type: 'status' },
    { title: 'Actions', w: Math.round(availW * 0.10), type: 'actions' }
  ];
  const rows = o.rows || [
    [{ title: 'Order #1042', sub: 'Alex Lee' }, 'Subscription', '$129.00', { label: 'Active', tone: 'Success' }, ['edit', 'trash']],
    [{ title: 'Order #1041', sub: 'Maya Lin' }, 'One-time', '$48.50', { label: 'Pending', tone: 'Warning' }, ['edit', 'trash']]
  ];
  await table(main, { width: contentW, columns: cols, rows, select: true });
  return s;
};

// 7. Marketing Website Landing Page (1440x1600): Top nav, Split Hero, 3-col Features, Proof Strip, Legal Footer.
const landingPagePattern = async (parent, o = {}) => {
  const W = o.w || 1440, H = o.h || 1600;
  const s = screen(parent, o.name || 'Landing Page', W, H, 'bg/app');
  const nav = box(s, 'Top navigation', { dir: 'row', px: 80, py: 20, main: 'SPACE_BETWEEN', cross: 'CENTER', bg: 'bg/card', line: true, w: 'fill' });
  const brand = box(nav, 'Brand', { dir: 'row', gap: 10, cross: 'CENTER', w: 'hug' });
  const mark = box(brand, 'logo', { w: 32, h: 32, r: 8, bg: 'accent/primary', main: 'CENTER', cross: 'CENTER' });
  await icon(mark, o.logoIcon || 'star', 'text/on-accent', 18);
  await text(brand, o.product || 'Product', 'Web/H2', 'text/primary');
  const links = box(nav, 'Nav links', { dir: 'row', gap: 28, cross: 'CENTER', w: 'hug' });
  for (const l of o.links || ['Features', 'Pricing', 'Docs']) await text(links, l, 'Web/Label', 'text/secondary');
  const navCta = await use(nav, 'Button', { Variant: 'Outline' }, { Label: o.navCta || 'Sign in' });
  navCta.layoutSizingHorizontal = 'HUG'; navCta.resize(navCta.width, 40);

  const hero = box(s, 'Hero section', { dir: 'row', gap: 48, px: 80, py: 72, cross: 'CENTER', w: 'fill' });
  const left = box(hero, 'Hero copy', { gap: 20, w: 'fill' });
  await use(left, 'Status pill', { Tone: 'Accent' }, { Label: o.eyebrow || 'New Release' });
  await text(left, o.headline || 'Ship better work, twice as fast.', 'Web/Display', 'text/primary', { fill: true });
  await text(left, o.subhead || 'A clear, focused workflow built for teams who care about speed and craft.', 'Web/Body', 'text/secondary', { fill: true });
  const ctas = box(left, 'Hero actions', { dir: 'row', gap: 12, w: 'hug' });
  const pBtn = await use(ctas, 'Button', { Variant: 'Primary' }, { Label: o.primaryCta || 'Get Started' });
  pBtn.layoutSizingHorizontal = 'HUG';
  const sBtn = await use(ctas, 'Button', { Variant: 'Outline' }, { Label: o.secondaryCta || 'View Demo' });
  sBtn.layoutSizingHorizontal = 'HUG';

  const right = box(hero, 'Hero visual', { gap: 16, p: 24, r: 24, bg: 'bg/card', line: true, w: 540 });
  await shadow(right, 'Float');
  await chartBars(right, [{ label: 'Q1', value: 35 }, { label: 'Q2', value: 52 }, { label: 'Q3', value: 68 }, { label: 'Q4', value: 92, active: true }], { title: 'Outcome growth', period: '2026', stylePrefix: 'Web', h: 180 });

  const feat = box(s, 'Features section', { gap: 24, px: 80, py: 48, w: 'fill' });
  await text(feat, o.featuresTitle || 'Built for real workflows', 'Web/H1', 'text/primary');
  const grid = box(feat, 'Feature grid', { dir: 'row', gap: 24, w: 'fill' });
  for (const f of o.features || [
    { icon: 'chart', title: 'Live insights', body: 'Track key metrics with period comparisons at a glance.' },
    { icon: 'lock', title: 'Role permissions', body: 'Granular access control for admins, editors, and viewers.' },
    { icon: 'check', title: 'Verified handoff', body: 'Export production tokens and interactive prototypes.' }
  ]) {
    const card = box(grid, 'Feature ' + f.title, { gap: 12, p: 24, r: 16, bg: 'bg/card', line: true, w: 'fill' });
    const ic = box(card, 'icon', { w: 40, h: 40, r: 10, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
    await icon(ic, f.icon, 'accent/text', 20);
    await text(card, f.title, 'Web/Title', 'text/primary', { fill: true });
    await text(card, f.body, 'Web/Body S', 'text/secondary', { fill: true });
  }

  const foot = box(s, 'Footer', { dir: 'row', px: 80, py: 32, main: 'SPACE_BETWEEN', cross: 'CENTER', bg: 'bg/card', line: true, w: 'fill' });
  await text(foot, `© 2026 ${o.product || 'Product'}`, 'Web/Caption', 'text/secondary');
  const legal = box(foot, 'Legal links', { dir: 'row', gap: 24, w: 'hug' });
  for (const l of ['Privacy Policy', 'Terms of Service', 'Contact']) await text(legal, l, 'Web/Caption', 'text/secondary');
  return s;
};

// 8. Tablet Split-View Pattern (768x1024): Master list (320px) + Detail pane (fill).
const tabletSplitPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Tablet Split', o.w || 768, o.h || 1024, 'bg/app');
  const top = await use(s, 'Top bar', {}, { Title: o.title || 'Workspace' });
  top.layoutSizingHorizontal = 'FILL';
  const split = box(s, 'Split view', { dir: 'row', gap: 0, w: 'fill', h: 'fill' });
  const left = box(split, 'Master list', { gap: 10, p: 16, w: 320, h: 'fill', bg: 'bg/card', line: true });
  for (const it of o.items || [{ Title: 'Active item', Detail: 'Updated just now' }, { Title: 'Second item', Detail: 'Yesterday' }]) {
    const r = await use(left, 'List row', {}, it);
    r.layoutSizingHorizontal = 'FILL';
  }
  const right = box(split, 'Detail pane', { gap: 16, p: 24, w: 'fill', h: 'fill' });
  const hero = box(right, 'Detail summary', { gap: 8, p: 20, r: 16, bg: 'bg/card', line: true, w: 'fill' });
  await shadow(hero, 'Card');
  await text(hero, o.detailTitle || 'Selected Item', 'Web/H1', 'text/primary', { fill: true });
  await text(hero, o.detailBody || 'Full details, status, and primary actions appear here.', 'Web/Body', 'text/secondary', { fill: true });
  const cta = await use(hero, 'Button', { Variant: 'Primary' }, { Label: o.cta || 'Take Action' });
  cta.layoutSizingHorizontal = 'HUG';
  return s;
};

// 9. Onboarding Carousel Screen (390x844): Skip, Illustration/SVG card, Dots, Title/Body, Pinned Continue.
const onboardingPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Onboarding', o.w || 390, o.h || 844, 'bg/app');
  const top = box(s, 'Header', { dir: 'row', px: 24, py: 16, main: 'MAX', cross: 'CENTER', w: 'fill' });
  await text(top, o.skipText || 'Skip', 'Mobile/Label', 'text/secondary');

  const body = box(s, 'Content', { gap: 20, p: 24, main: 'CENTER', cross: 'CENTER', w: 'fill' });
  body.layoutGrow = 1;
  const art = box(body, 'Illustration', { w: 240, h: 200, r: 24, bg: 'accent/soft', main: 'CENTER', cross: 'CENTER' });
  if (o.svg && String(o.svg).startsWith('<svg')) {
    const v = figma.createNodeFromSvg(o.svg); art.appendChild(v); v.name = 'illustration';
  } else {
    await icon(art, o.icon || 'star', 'accent/text', 48);
  }
  const dots = box(body, 'Progress dots', { dir: 'row', gap: 8, cross: 'CENTER', w: 'hug' });
  const total = o.steps || 3, active = o.step || 0;
  for (let i = 0; i < total; i++) box(dots, 'dot', { w: i === active ? 20 : 8, h: 8, r: 999, bg: i === active ? 'accent/primary' : 'border/default' });
  await text(body, o.title || 'Stay on top of every goal', 'Mobile/H1', 'text/primary', { fill: true, center: true });
  await text(body, o.body || 'Track daily progress with clear insights and gentle reminders.', 'Mobile/Body', 'text/secondary', { fill: true, center: true });

  const bar = box(s, 'Button area', { p: 16, px: 24, w: 'fill' });
  const cta = await use(bar, 'Button', { Variant: 'Primary' }, { Label: o.cta || 'Continue' });
  cta.layoutSizingHorizontal = 'FILL';
  return s;
};

// 10. Paywall / Subscription Screen (390x844): Visible Close, Benefits, Plan cards, Trial & Renewal terms, Primary CTA, Restore.
const paywallPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Paywall', o.w || 390, o.h || 844, 'bg/app');
  const top = box(s, 'Header', { dir: 'row', px: 24, py: 16, main: 'MAX', cross: 'CENTER', w: 'fill' });
  const closeBtn = box(top, 'close', { w: 44, h: 44, r: 999, bg: 'bg/card', line: true, main: 'CENTER', cross: 'CENTER' });
  await icon(closeBtn, 'close', 'text/primary', 20);

  const body = box(s, 'Content', { gap: 16, px: 24, py: 8, w: 'fill' });
  body.layoutGrow = 1;
  await text(body, o.title || 'Unlock Pro Access', 'Mobile/H1', 'text/primary', { fill: true });
  for (const b of o.benefits || ['Unlimited projects & exports', 'Full Light & Dark themes', 'Priority cloud sync']) {
    const r = box(body, 'Benefit', { dir: 'row', gap: 10, cross: 'CENTER', w: 'fill' });
    await icon(r, 'check', 'status/success', 18);
    await text(r, b, 'Mobile/Body S', 'text/primary', { fill: true });
  }

  for (const plan of o.plans || [
    { name: 'Annual Plan', price: '$39.99 / year', note: '7-day free trial, then $39.99/yr. Cancel anytime.', selected: true },
    { name: 'Monthly Plan', price: '$5.99 / month', note: 'Billed monthly. Cancel anytime.', selected: false }
  ]) {
    const card = box(body, 'Plan ' + plan.name, { gap: 4, p: 16, r: 16, bg: plan.selected ? 'accent/soft' : 'bg/card', line: true, w: 'fill' });
    if (plan.selected) { card.strokes = [paint('accent/primary', card)]; card.strokeWeight = 2; }
    const row = box(card, 'plan row', { dir: 'row', main: 'SPACE_BETWEEN', cross: 'CENTER', w: 'fill' });
    await text(row, plan.name, 'Mobile/Title', 'text/primary');
    await text(row, plan.price, 'Mobile/Label', plan.selected ? 'accent/text' : 'text/primary');
    await text(card, plan.note, 'Mobile/Caption', 'text/secondary', { fill: true });
  }

  const bar = box(s, 'Button area', { gap: 10, p: 16, px: 24, bg: 'bg/card', line: true, w: 'fill' });
  const cta = await use(bar, 'Button', { Variant: 'Primary' }, { Label: o.cta || 'Start 7-Day Free Trial' });
  cta.layoutSizingHorizontal = 'FILL';
  await text(bar, 'Restore purchases · Privacy · Terms', 'Mobile/Caption', 'text/secondary', { fill: true, center: true });
  return s;
};

// 11. Cart & Checkout Pattern (390x844): Top bar, Cart items, Promo code bar, Order summary, Payment card, Pinned Checkout CTA.
const cartCheckoutPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Cart', o.w || 390, o.h || 844, 'bg/app');
  const top = await use(s, 'Top bar', {}, { Title: o.title || 'Your Cart' });
  top.layoutSizingHorizontal = 'FILL';
  const body = box(s, 'Content', { gap: 12, px: 24, py: 12, w: 'fill' });
  body.layoutGrow = 1;

  for (const it of o.items || [{ Title: 'Artisan Matcha', Meta: '250g · Tin', Price: '$24.00' }, { Title: 'Ceramic Whisk', Meta: 'Bamboo · Standard', Price: '$18.00' }]) {
    const ci = await use(body, 'Cart item', {}, it);
    ci.layoutSizingHorizontal = 'FILL';
  }
  const promo = await use(body, 'Promo code bar', {}, { Placeholder: 'Enter promo code' });
  promo.layoutSizingHorizontal = 'FILL';
  const sum = await use(body, 'Order summary', {}, o.summary || { Subtotal: '$42.00', Shipping: '$4.00', Total: '$46.00' });
  sum.layoutSizingHorizontal = 'FILL';
  const pay = await use(body, 'Payment method card', { State: 'Selected' }, { Brand: 'Visa ending in 4242', Expiry: 'Expires 08/28' });
  pay.layoutSizingHorizontal = 'FILL';

  const bar = box(s, 'Button area', { p: 16, px: 24, bg: 'bg/card', line: true, w: 'fill' });
  const cta = await use(bar, 'Button', { Variant: 'Primary' }, { Label: o.cta || 'Place Order · $46.00' });
  cta.layoutSizingHorizontal = 'FILL';
  return s;
};

// 12. Chat Thread Pattern (390x844): Top bar, Incoming/Outgoing Chat bubbles, Pinned Chat composer.
const chatThreadPattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Chat', o.w || 390, o.h || 844, 'bg/app');
  const top = await use(s, 'Top bar', {}, { Title: o.title || 'Maya Lin' });
  top.layoutSizingHorizontal = 'FILL';
  const body = box(s, 'Messages', { gap: 12, p: 20, w: 'fill' });
  body.layoutGrow = 1;

  for (const m of o.messages || [
    { sender: 'Incoming', Message: 'Hey! Ready for the design review at 3 PM?', Time: '10:12 AM' },
    { sender: 'Outgoing', Message: 'Yes! I just exported the interactive prototype.', Time: '10:14 AM' },
    { sender: 'Incoming', Message: 'Awesome, see you in a bit.', Time: '10:15 AM' }
  ]) {
    const row = box(body, 'msg row', { dir: 'row', main: m.sender === 'Outgoing' ? 'MAX' : 'MIN', w: 'fill' });
    await use(row, 'Chat bubble', { Sender: m.sender }, { Message: m.Message, Time: m.Time });
  }
  const compBar = await use(s, 'Chat composer', {}, { Placeholder: o.placeholder || 'Write a message...' });
  compBar.layoutSizingHorizontal = 'FILL';
  return s;
};

// 13. Wallet Home Pattern (390x844): Wallet balance card, Quick action grid, chartBars, Transaction rows, optional Tab bar.
const walletHomePattern = async (parent, o = {}) => {
  const s = screen(parent, o.name || 'Wallet', o.w || 390, o.h || 844, 'bg/app');
  const body = box(s, 'Content', { gap: 16, p: 24, w: 'fill' });
  body.layoutGrow = 1;

  const bal = await use(body, 'Wallet balance card', {}, o.wallet || { Label: 'Available balance', Balance: '$4,820.50', Change: '+$320.00 this week' });
  bal.layoutSizingHorizontal = 'FILL';
  const qa = await use(body, 'Quick action grid', {}, {});
  qa.layoutSizingHorizontal = 'FILL';
  await chartBars(body, o.chart || [
    { label: 'Mon', value: 35 }, { label: 'Tue', value: 52 }, { label: 'Wed', value: 84, active: true }, { label: 'Thu', value: 48 }
  ], { title: 'Spending', period: 'This week', h: 110 });

  for (const tx of o.transactions || [
    { Title: 'Coffee Roasters', Category: 'Dining · Today', Amount: '-$6.50' },
    { Title: 'Design Retainer', Category: 'Income · Yesterday', Amount: '+$1,200.00' }
  ]) {
    const tr = await use(body, 'Transaction row', {}, tx);
    tr.layoutSizingHorizontal = 'FILL';
  }
  if (o.activeTab) {
    const tb = await use(s, 'Tab bar', { Active: o.activeTab }, {});
    tb.layoutSizingHorizontal = 'FILL';
  }
  return s;
};

// 14. App Store / Play Store Promotional Screenshot Frame (1290x2796 App Store, 1080x1920 Play Store).
const storePreviewPattern = async (parent, o = {}) => {
  const isPlay = o.store === 'play';
  const W = o.w || (isPlay ? 1080 : 1290), H = o.h || (isPlay ? 1920 : 2796);
  const s = screen(parent, o.name || (isPlay ? 'Play Store Preview' : 'App Store Preview'), W, H, 'accent/primary');
  const head = box(s, 'Copy', { gap: 16, px: 72, py: 80, cross: 'CENTER', w: 'fill' });
  await text(head, o.headline || 'Track every goal effortlessly', 'Web/Display', 'text/on-accent', { fill: true, center: true });
  await text(head, o.subhead || 'Fast, private, and built for daily clarity.', 'Web/H2', 'text/on-accent', { fill: true, center: true });

  const stage = box(s, 'Device stage', { px: 80, py: 24, cross: 'CENTER', main: 'MAX', w: 'fill', h: 'fill' });
  const bezel = box(stage, 'Device bezel', { p: 24, r: 64, bg: 'bg/card', line: true, w: Math.round(W * 0.78), h: Math.round(H * 0.72) });
  await shadow(bezel, 'Float');
  if (o.previewScreen && o.previewScreen.clone) {
    const k = o.previewScreen.clone();
    bezel.appendChild(k);
    k.layoutSizingHorizontal = 'FILL';
    k.layoutSizingVertical = 'FILL';
  } else {
    const mock = box(bezel, 'Screen preview', { gap: 16, p: 24, r: 44, bg: 'bg/app', w: 'fill', h: 'fill' });
    await text(mock, o.screenTitle || 'Today Overview', 'Mobile/H1', 'text/primary', { fill: true });
    await chartBars(mock, [{ label: 'Mon', value: 40 }, { label: 'Tue', value: 65 }, { label: 'Wed', value: 90, active: true }], { title: 'Progress', period: 'This week', h: 160 });
  }
  return s;
};
