#!/usr/bin/env node
// One-command local pre-flight: validates screens.json, exports CSS/Tailwind/TS/Flutter tokens,
// and generates a local interactive HTML preview (0 Figma MCP calls).
// Usage: node scripts/preflight-local.js --in screens.json --out plans/<project>
'use strict';
const fs = require('fs');
const path = require('path');
const { lintSpec } = require('./lint-spec.js');
const { exportTokenFiles } = require('./export-tokens.js');
const { renderHtmlPreview } = require('./export-html.js');
const { generateDevHandoff } = require('./export-handoff.js');
const { exportCodeFiles } = require('./export-code.js');
const { exportSvgScreens, exportFlowMapSvg } = require('./export-svg.js');
const { exportFlutterFiles } = require('./export-flutter.js');
const { exportSvgComponents } = require('./export-components-svg.js');
const { auditLocal } = require('./audit-local.js');

function runLocalPreflight(inPath, outDir) {
  const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));
  const lint = lintSpec(spec);
  const audit = auditLocal(spec);
  if (!lint.pass || !audit.pass) {
    return { ok: false, lint, audit, files: [] };
  }
  fs.mkdirSync(outDir, { recursive: true });
  const tok = exportTokenFiles(spec.theme || {}, outDir);
  const previewPath = path.join(outDir, 'preview.html');
  fs.writeFileSync(previewPath, renderHtmlPreview(spec));
  const devDocPath = path.join(outDir, 'handoff-dev.md');
  fs.writeFileSync(devDocPath, generateDevHandoff(spec));
  const code = exportCodeFiles(spec, outDir);
  const fl = exportFlutterFiles(spec, outDir);
  const svgs = exportSvgScreens(spec, path.join(outDir, 'svg'), { bothModes: true });
  const flowMap = exportFlowMapSvg(spec, path.join(outDir, 'svg', 'flow-map.svg'));
  const compSvgs = exportSvgComponents(spec.theme || {}, path.join(outDir, 'components-svg'), { bothModes: true });
  return {
    ok: true,
    lint,
    audit,
    files: [tok.cssPath, tok.twPath, tok.tsPath, tok.dartPath, previewPath, devDocPath, code.tsxPath, fl.dartWidgetsPath, flowMap, ...svgs, ...compSvgs]
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const inPath = get('--in');
  const outDir = get('--out') || '.';
  if (!inPath) {
    console.error('Usage: node scripts/preflight-local.js --in screens.json --out plans/<project>');
    process.exit(1);
  }
  try {
    if (!fs.existsSync(inPath)) throw new Error('Spec file not found: ' + inPath);
    const res = runLocalPreflight(inPath, outDir);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { runLocalPreflight };
