// Step 4: automated Figma prototype wiring. Needs lib.js.
// CFG: {
//   page: '📱 Mobile App',
//   start: '1. Splash',
//   tabMap: { 'Home': '10. Home', 'Diary': '14. Diary' },
//   wireBack: true,
//   flows: [{ from: '10. Home', trigger: 'Add', to: '11. Food Search', kind: 'NODE', nav: 'NAVIGATE', anim: 'SMART_ANIMATE' }]
// }
requireCfg(['page']);
const p = await page(CFG.page);
await figma.setCurrentPageAsync(p);

const isDevice = n => n.type === 'FRAME' && /^(iPhone|Browser) · /.test(n.name);
const screenNodes = p.findAll(n =>
  n.type === 'FRAME' &&
  (n.parent.type === 'SECTION' || n.parent.type === 'PAGE' || isDevice(n.parent)) &&
  !isDevice(n)
);
const byName = new Map();
for (const s of screenNodes) byName.set(s.name, isDevice(s.parent) ? s.parent : s);

const matchTarget = name => {
  if (byName.has(name)) return byName.get(name);
  const lower = String(name).toLowerCase();
  for (const [k, v] of byName.entries()) if (k.toLowerCase() === lower || k.toLowerCase().includes(lower)) return v;
  return null;
};

const transition = (anim = 'SMART_ANIMATE', dir = 'LEFT') => ({
  type: anim,
  direction: dir,
  matchLayers: true,
  easing: { type: 'EASE_IN_AND_OUT' },
  duration: 0.25
});

const navReaction = (destId, nav = 'NAVIGATE', anim = 'SMART_ANIMATE') => [{
  trigger: { type: 'ON_CLICK' },
  actions: [{ type: 'NODE', destinationId: destId, navigation: nav, transition: transition(anim), preserveScrollPosition: false }]
}];

const backReaction = () => [{
  trigger: { type: 'ON_CLICK' },
  actions: [{ type: 'BACK' }]
}];

const delayReaction = (destId, delayMs = 1000, anim = 'SMART_ANIMATE') => [{
  trigger: { type: 'AFTER_DELAY', delay: delayMs / 1000 },
  actions: [{ type: 'NODE', destinationId: destId, navigation: 'NAVIGATE', transition: transition(anim), preserveScrollPosition: false }]
}];

const overlayReaction = (destId, kind = 'OPEN_OVERLAY') => [{
  trigger: { type: 'ON_CLICK' },
  actions: [{ type: 'NODE', destinationId: destId, navigation: kind, transition: transition('MOVE_IN', 'BOTTOM'), preserveScrollPosition: false }]
}];

const changeVariantReaction = (destId, triggerType = 'ON_CLICK', duration = 0.2) => [{
  trigger: { type: triggerType },
  actions: [{ type: 'NODE', destinationId: destId, navigation: 'CHANGE_TO', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_IN_AND_OUT' }, duration }, preserveScrollPosition: false }]
}];

let wired = 0;
const missing = [];

// 1. Flow starting point
let startScreen = null;
if (CFG.start) {
  const st = matchTarget(CFG.start);
  if (st) {
    p.flowStartingPoints = [{ nodeId: st.id, name: CFG.flowName || 'Main Flow' }];
    startScreen = st.name;
  } else {
    missing.push('start screen not found: ' + CFG.start);
  }
}

// 2. Auto-wire Tab bar / Sidebar items across all screens
if (CFG.tabMap && Object.keys(CFG.tabMap).length) {
  for (const s of screenNodes) {
    for (const [tabLabel, destName] of Object.entries(CFG.tabMap)) {
      const dest = matchTarget(destName);
      if (!dest) continue;
      const targets = s.findAll(n =>
        n.name === 'Tab ' + tabLabel ||
        (n.type === 'FRAME' && n.name.toLowerCase() === tabLabel.toLowerCase())
      );
      for (const t of targets) {
        if (t.setReactionsAsync) {
          await t.setReactionsAsync(navReaction(dest.id, 'NAVIGATE', 'DISSOLVE'));
          wired++;
        }
      }
    }
  }
}

// 3. Auto-wire Back buttons
if (CFG.wireBack !== false) {
  for (const s of screenNodes) {
    const backs = s.findAll(n => /^back$/i.test(n.name) || (n.name === 'Top bar' && n.findOne(k => /^back$/i.test(k.name))));
    for (const b of backs) {
      const target = b.name === 'Top bar' ? b.findOne(k => /^back$/i.test(k.name)) : b;
      if (target && target.setReactionsAsync) {
        await target.setReactionsAsync(backReaction());
        wired++;
      }
    }
  }
}

// 4. Declarative screen-to-screen flows
for (const f of CFG.flows || []) {
  const src = screenNodes.find(s => s.name === f.from || s.name.toLowerCase().includes(String(f.from).toLowerCase()));
  const dest = matchTarget(f.to);
  if (!src) { missing.push('source not found: ' + f.from); continue; }
  if (!dest) { missing.push('destination not found: ' + f.to); continue; }

  const trig = String(f.trigger).toLowerCase();
  const node = src.findOne(n =>
    n.name.toLowerCase() === trig ||
    (n.type === 'INSTANCE' && n.findOne && n.findOne(t => t.type === 'TEXT' && t.characters.toLowerCase().includes(trig))) ||
    (n.type === 'FRAME' && n.findOne && n.findOne(t => t.type === 'TEXT' && t.characters.toLowerCase() === trig))
  );
  if (!node || !node.setReactionsAsync) {
    missing.push(`trigger "${f.trigger}" not found on "${f.from}"`);
    continue;
  }
  await node.setReactionsAsync(navReaction(dest.id, f.nav || 'NAVIGATE', f.anim || 'SMART_ANIMATE'));
  wired++;
}

// 5. Interactive micro-animations on Component Sets (Toggle, Checkbox, Radio, Chip)
if (CFG.interactiveComponents !== false) {
  const pairs = [
    ['Toggle', 'State=Off', 'State=On'],
    ['Checkbox', 'State=Unchecked', 'State=Checked'],
    ['Radio', 'State=Unselected', 'State=Selected'],
    ['Chip', 'State=Default', 'State=Selected'],
    ['Accordion', 'State=Collapsed', 'State=Expanded'],
    ['Booking slot', 'State=Available', 'State=Selected'],
    ['Payment method card', 'State=Default', 'State=Selected'],
    ['Pricing tier card', 'State=Default', 'State=Featured']
  ];
  const compPages = figma.root.children.filter(pg => pg.name === 'Components' || pg.name === 'Design System');
  for (const cp of compPages) {
    await cp.loadAsync();
    for (const [setName, aName, bName] of pairs) {
      const cs = cp.findOne(n => n.type === 'COMPONENT_SET' && n.name === setName);
      if (!cs || !cs.children) continue;
      const a = cs.children.find(v => v.name === aName), b = cs.children.find(v => v.name === bName);
      if (a && b && a.setReactionsAsync && b.setReactionsAsync) {
        await a.setReactionsAsync(changeVariantReaction(b.id));
        await b.setReactionsAsync(changeVariantReaction(a.id));
        wired += 2;
      }
    }
  }
}

// 6. In-screen timed & overlay micro-animations (Splash/Loading auto-advance, Dialog/Sheet overlays)
for (const m of CFG.microAnimations || []) {
  const src = screenNodes.find(s => s.name === m.from || s.name.toLowerCase().includes(String(m.from).toLowerCase()));
  const dest = matchTarget(m.to);
  if (!src || !dest) { missing.push(`microAnimation "${m.from}" -> "${m.to}" not found`); continue; }
  if (m.kind === 'delay') {
    const host = isDevice(src.parent) ? src.parent : src;
    if (host.setReactionsAsync) {
      await host.setReactionsAsync(delayReaction(dest.id, m.delayMs || 1200, m.anim || 'SMART_ANIMATE'));
      wired++;
    }
  } else if (m.kind === 'overlay') {
    const trig = String(m.trigger || '').toLowerCase();
    const node = src.findOne(n => n.name.toLowerCase() === trig || (n.type === 'INSTANCE' && n.findOne && n.findOne(t => t.type === 'TEXT' && t.characters.toLowerCase().includes(trig))));
    if (node && node.setReactionsAsync) {
      await node.setReactionsAsync(overlayReaction(dest.id, 'OPEN_OVERLAY'));
      wired++;
    } else {
      missing.push(`overlay trigger "${m.trigger}" not found on "${m.from}"`);
    }
  }
}

return { page: p.name, wired, startScreen, missing };
