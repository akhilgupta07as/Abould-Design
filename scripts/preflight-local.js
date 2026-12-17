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

const BUNDLE_FILE_MAP = [
  ['preview.html', 'index.html'],
  ['preview.html', 'preview.html'],
  ['handoff-dev.md', 'handoff-dev.md'],
  ['tokens.css', path.join('tokens', 'tokens.css')],
  ['tailwind.tokens.json', path.join('tokens', 'tailwind.tokens.json')],
  ['tokens.ts', path.join('tokens', 'tokens.ts')],
  ['theme.dart', path.join('tokens', 'theme.dart')],
  ['components.tsx', path.join('code', 'components.tsx')],
  ['widgets.dart', path.join('code', 'widgets.dart')]
];

const slugify = s => String(s || 'app').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app';

/** Package all generated HTML, handoff, token, code, and SVG outputs into one deliverable bundle folder. */
function createBundleFolder(outDir, meta = {}) {
  const bundleDir = path.join(outDir, 'bundle');
  fs.mkdirSync(bundleDir, { recursive: true });
  const bundledFiles = [];

  for (const [srcRel, destRel] of BUNDLE_FILE_MAP) {
    const src = path.join(outDir, srcRel);
    if (!fs.existsSync(src)) continue;
    const dest = path.join(bundleDir, destRel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    bundledFiles.push(destRel.replace(/\\/g, '/'));
  }

  for (const dirName of ['svg', 'components-svg']) {
    const srcDir = path.join(outDir, dirName);
    if (!fs.existsSync(srcDir)) continue;
    const destDir = path.join(bundleDir, dirName);
    fs.cpSync(srcDir, destDir, { recursive: true });
    bundledFiles.push(dirName + '/');
  }

  const manifestPath = path.join(bundleDir, 'manifest.json');
  const manifest = {
    product: meta.product || path.basename(path.resolve(outDir)),
    folder: path.resolve(outDir),
    bundleDir: path.resolve(bundleDir),
    entryHtml: path.resolve(bundleDir, 'index.html'),
    files: bundledFiles,
    lint: meta.lint || null,
    audit: meta.audit || null
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  return { bundleDir, manifestPath, manifest };
}

function runLocalPreflight(inPath, outDir) {
  const spec = JSON.parse(fs.readFileSync(inPath, 'utf8'));
  const targetDir = outDir || path.join('plans', slugify(spec.product));
  const lint = lintSpec(spec);
  const audit = auditLocal(spec);
  if (!lint.pass || !audit.pass) {
    return { ok: false, folder: path.resolve(targetDir), bundleDir: null, lint, audit, files: [] };
  }
  fs.mkdirSync(targetDir, { recursive: true });
  const tok = exportTokenFiles(spec.theme || {}, targetDir);
  const previewPath = path.join(targetDir, 'preview.html');
  fs.writeFileSync(previewPath, renderHtmlPreview(spec));
  const devDocPath = path.join(targetDir, 'handoff-dev.md');
  fs.writeFileSync(devDocPath, generateDevHandoff(spec));
  const code = exportCodeFiles(spec, targetDir);
  const fl = exportFlutterFiles(spec, targetDir);
  const svgs = exportSvgScreens(spec, path.join(targetDir, 'svg'), { bothModes: true });
  const flowMap = exportFlowMapSvg(spec, path.join(targetDir, 'svg', 'flow-map.svg'));
  const compSvgs = exportSvgComponents(spec.theme || {}, path.join(targetDir, 'components-svg'), { bothModes: true });
  const bundle = createBundleFolder(targetDir, { product: spec.product, lint, audit });
  return {
    ok: true,
    folder: path.resolve(targetDir),
    bundleDir: path.resolve(bundle.bundleDir),
    entryHtml: bundle.manifest.entryHtml,
    manifestPath: bundle.manifestPath,
    lint,
    audit,
    files: [tok.cssPath, tok.twPath, tok.tsPath, tok.dartPath, previewPath, devDocPath, code.tsxPath, fl.dartWidgetsPath, flowMap, ...svgs, ...compSvgs]
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const inPath = get('--in');
  const outDir = get('--out');
  const bundleOnly = args.includes('--bundle-only');
  if (!inPath && !(bundleOnly && outDir)) {
    console.error('Usage: node scripts/preflight-local.js --in screens.json [--out plans/<project>]');
    console.error('   or: node scripts/preflight-local.js --bundle-only --out plans/<project>');
    process.exit(1);
  }
  try {
    if (bundleOnly) {
      const res = createBundleFolder(outDir);
      console.log(JSON.stringify({ ok: true, bundleDir: path.resolve(res.bundleDir), manifestPath: res.manifestPath, files: res.manifest.files }, null, 2));
      process.exit(0);
    }
    if (!fs.existsSync(inPath)) throw new Error('Spec file not found: ' + inPath);
    const res = runLocalPreflight(inPath, outDir);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { runLocalPreflight, createBundleFolder };
