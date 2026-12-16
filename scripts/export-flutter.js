#!/usr/bin/env node
// Exports starter Flutter UI component stubs (widgets.dart) wired to AppColorsLight from theme.dart.
// Usage: node scripts/export-flutter.js --out plans/<project>
'use strict';
const fs = require('fs');
const path = require('path');

function generateFlutterWidgets(product = 'App') {
  return `// Starter Flutter Widgets for ${product} (uses theme.dart AppColorsLight)
import 'package:flutter/material.dart';
import 'theme.dart';

class PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  const PrimaryButton({super.key, required this.label, this.onPressed});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 48,
      width: double.infinity,
      child: ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColorsLight.accentPrimary,
          foregroundColor: AppColorsLight.textOnAccent,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        ),
        onPressed: onPressed,
        child: Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
      ),
    );
  }
}

class SurfaceCard extends StatelessWidget {
  final Widget child;
  const SurfaceCard({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColorsLight.bgCard,
        border: Border.all(color: AppColorsLight.borderDefault),
        borderRadius: BorderRadius.circular(16),
      ),
      child: child,
    );
  }
}
`;
}

function exportFlutterFiles(spec = {}, outDir = '.') {
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, 'widgets.dart');
  fs.writeFileSync(file, generateFlutterWidgets(spec.product || 'App'));
  return { dartWidgetsPath: file };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--out');
  const outDir = i >= 0 && args[i + 1] ? args[i + 1] : '.';
  const res = exportFlutterFiles({}, outDir);
  console.log('Wrote:', res.dartWidgetsPath);
}

module.exports = { generateFlutterWidgets, exportFlutterFiles };
