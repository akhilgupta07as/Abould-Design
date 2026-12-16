#!/usr/bin/env node
// Pre-Figma spec & sample-data linter (0 MCP calls).
// Usage: node scripts/lint-spec.js --in screens.json
'use strict';
const fs = require('fs');

const PLACEHOLDER_RE = /lorem|ipsum|\bTODO\b|\[[A-Za-z][^\]]*\]|\{\{.*\}\}/i;

function lintSpec(spec) {
  const errors = [];
  const warnings = [];
  const screens = Array.isArray(spec.screens) ? spec.screens : [];
  if (!screens.length) errors.push('No screens defined in spec');

  for (const s of screens) {
    const name = s.name || '(unnamed)';
    const blocks = Array.isArray(s.blocks) ? s.blocks : [];

    // 1. Primary CTA count
    const ctas = blocks.filter(b => b.type === 'cta' || b.primary === true);
    if (ctas.length > 1) errors.push(`${name}: more than one primary CTA (${ctas.length})`);

    // 2. Sub-pages need back or breadcrumb
    if (/detail|editor|edit|settings/i.test(name) && s.hasBack === false) {
      errors.push(`${name}: sub-page missing back or breadcrumb`);
    }

    // 3. Duplicate numbers or images inside list blocks, plus placeholder text
    for (const b of blocks) {
      const textDump = JSON.stringify(b);
      if (PLACEHOLDER_RE.test(textDump)) errors.push(`${name}: placeholder text detected in block (${b.type || 'block'})`);

      if (b.type === 'list' && Array.isArray(b.items)) {
        const numKeys = new Map();
        const imgs = new Set();
        for (const it of b.items) {
          const nums = String(it.meta || it.sub || '').match(/\d[\d,.]*/g) || [];
          if (nums.length >= 2) {
            const key = nums.join('|');
            if (numKeys.has(key) && numKeys.get(key) !== it.title) {
              errors.push(`${name}: identical numbers "${key}" on "${it.title}" and "${numKeys.get(key)}"`);
            } else {
              numKeys.set(key, it.title);
            }
          }
          if (it.image) {
            if (imgs.has(it.image)) warnings.push(`${name}: repeated image "${it.image}" in list`);
            imgs.add(it.image);
          }
        }
      }
    }
  }

  // 4. Optional sample-data records check
  if (Array.isArray(spec.records)) {
    const seen = new Map();
    for (const r of spec.records) {
      const nums = Object.values(r).filter(v => typeof v === 'number' || /^\d[\d,.]*$/.test(String(v)));
      if (nums.length >= 2) {
        const key = nums.join('|');
        const label = r.name || r.title || r.id || '';
        if (seen.has(key) && seen.get(key) !== label) {
          errors.push(`sample-data: identical numbers (${key}) on "${label}" and "${seen.get(key)}"`);
        } else {
          seen.set(key, label);
        }
      }
    }
  }

  return { pass: errors.length === 0, errors, warnings, screenCount: screens.length };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--in');
  if (i < 0 || !args[i + 1]) {
    console.error('Usage: node scripts/lint-spec.js --in screens.json');
    process.exit(1);
  }
  try {
    if (!fs.existsSync(args[i + 1])) throw new Error('Spec file not found: ' + args[i + 1]);
    const spec = JSON.parse(fs.readFileSync(args[i + 1], 'utf8'));
    const res = lintSpec(spec);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.pass ? 0 : 1);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { lintSpec };
