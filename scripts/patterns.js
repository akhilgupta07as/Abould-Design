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
