#!/usr/bin/env node
// Automated geometry, WCAG contrast (Light & Dark), touch-target, overflow, and flow-link audit
// for Canva and local HTML/SVG designs (equivalent to Figma's audit.js).
// Usage: node scripts/audit-local.js --in screens.json
'use strict';
const fs = require('fs');
const { buildTokens } = require('./export-tokens.js');

const hex = h => {
  const s = String(h || '').trim().replace(/^#/, '');
  const full = /^[0-9a-f]{3}$/i.test(s) ? s.split('').map(c => c + c).join('') : s;
  const n = parseInt(full, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
};
const lum = c => {
  const f = x => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
};
const ratio = (a, b) => {
  const x = lum(hex(a)), y = lum(hex(b));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

function auditLocal(spec) {
  const errors = [];
  const warnings = [];
  const screens = Array.isArray(spec.screens) ? spec.screens : [];
  if (!screens.length) errors.push('No screens defined');

  // 1. Light & Dark WCAG contrast audit
  const T = buildTokens(spec.theme || {});
  const checks = [
    ['text/primary', 'bg/app', 4.5],
    ['text/primary', 'bg/card', 4.5],
    ['text/secondary', 'bg/card', 4.5],
    ['accent/text', 'bg/card', 4.5],
    ['text/on-accent', 'accent/primary', 4.5]
  ];
  for (const mode of ['light', 'dark']) {
    for (const [fg, bg, min] of checks) {
      const r = ratio(T[mode][fg], T[mode][bg]);
      if (r < min) errors.push(`${mode}: low contrast ${fg} on ${bg} (${r.toFixed(2)} < ${min})`);
    }
  }

  // 2. Screen geometry, touch targets, overflow & flow links
  const names = new Set(screens.map(s => s.name));
  for (const s of screens) {
    const name = s.name || '(unnamed)';
    const isWeb = s.platform === 'web' || s.preset === 'web' || s.preset === 'presentation';
    const minTarget = isWeb ? 32 : 44;

    if ((s.title || s.name || '').length > (isWeb ? 80 : 38)) {
      warnings.push(`${name}: title may wrap or clip (${(s.title || s.name).length} chars)`);
    }
    for (const b of s.blocks || []) {
      if (b.type === 'cta') {
        if (typeof b.h === 'number' && b.h < minTarget) {
          errors.push(`${name}: CTA height ${b.h}px is below ${minTarget}px touch target`);
        }
        if ((b.label || '').length > 32) {
          warnings.push(`${name}: CTA label "${b.label}" may truncate`);
        }
      }
      if (b.to && !names.has(b.to)) {
        errors.push(`${name}: flow link target "${b.to}" does not exist`);
      }
      if (b.type === 'list' && Array.isArray(b.items)) {
        for (const it of b.items) {
          if (it.to && !names.has(it.to)) {
            errors.push(`${name}: list item "${it.title}" links to missing screen "${it.to}"`);
          }
        }
      }
    }
  }

  return {
    pass: errors.length === 0,
    errorCount: errors.length,
    warningCount: warnings.length,
    screens: screens.length,
    errors,
    warnings
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--in');
  if (i < 0 || !args[i + 1]) {
    console.error('Usage: node scripts/audit-local.js --in screens.json');
    process.exit(1);
  }
  try {
    if (!fs.existsSync(args[i + 1])) throw new Error('Spec file not found: ' + args[i + 1]);
    const spec = JSON.parse(fs.readFileSync(args[i + 1], 'utf8'));
    const res = auditLocal(spec);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.pass ? 0 : 1);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { auditLocal };
