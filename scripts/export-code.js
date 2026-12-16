#!/usr/bin/env node
// Exports starter React + Tailwind component stubs pre-wired to tokens.css.
// Usage: node scripts/export-code.js --out plans/<project>
'use strict';
const fs = require('fs');
const path = require('path');

function generateReactStubs(product = 'App') {
  return `// Starter UI Components for ${product} (import './tokens.css' at app root)
import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'destructive';

export function Button({
  variant = 'primary',
  children,
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]',
    secondary: 'bg-[var(--accent-soft)] text-[var(--accent-text)]',
    outline: 'bg-transparent border border-[var(--border-default)] text-[var(--text-primary)]',
    destructive: 'bg-[var(--status-error-soft)] text-[var(--status-error)]'
  };
  return (
    <button
      className={\`min-h-[44px] px-5 rounded-xl font-semibold transition active:scale-[0.98] \${styles[variant]} \${className}\`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={\`bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl p-4 \${className}\`}>
      {children}
    </div>
  );
}

export function StatusPill({
  tone = 'accent',
  children
}: {
  tone?: 'accent' | 'neutral' | 'success' | 'error' | 'warning';
  children: React.ReactNode;
}) {
  const map = {
    accent: 'bg-[var(--accent-soft)] text-[var(--accent-text)]',
    neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
    success: 'bg-[var(--status-success-soft)] text-[var(--status-success)]',
    error: 'bg-[var(--status-error-soft)] text-[var(--status-error)]',
    warning: 'bg-[var(--status-warning-soft)] text-[var(--status-warning)]'
  };
  return <span className={\`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold \${map[tone]}\`}>{children}</span>;
}

export function TextField({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-semibold text-[var(--text-primary)]">{label}</span>
      <input
        className={\`min-h-[48px] px-4 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] border \${error ? 'border-[var(--status-error)]' : 'border-[var(--border-default)]'}\`}
        {...props}
      />
      {error && <span className="text-xs text-[var(--status-error)]">{error}</span>}
    </label>
  );
}
`;
}

function exportCodeFiles(spec = {}, outDir = '.') {
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, 'components.tsx');
  fs.writeFileSync(file, generateReactStubs(spec.product || 'App'));
  return { tsxPath: file };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--out');
  const outDir = i >= 0 && args[i + 1] ? args[i + 1] : '.';
  const res = exportCodeFiles({}, outDir);
  console.log('Wrote:', res.tsxPath);
}

module.exports = { generateReactStubs, exportCodeFiles };
