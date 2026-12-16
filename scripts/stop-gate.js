#!/usr/bin/env node
// Cross-platform stop gate for abould-design.
// Works both as a Claude Code Stop hook (reads JSON on stdin) and as a standalone CLI:
//   node scripts/stop-gate.js [--state plans/<project>/state.json]
// Supports state.json "profile": "strict" (default), "fast", or "starter".
'use strict';
const fs = require('fs');
const path = require('path');

const PROFILES = {
  strict: { minStreak: 2, minVisual: 3.7, requirePrototype: true },
  fast: { minStreak: 1, minVisual: 3.4, requirePrototype: true },
  starter: { minStreak: 1, minVisual: 3.4, requirePrototype: false },
  eco: { minStreak: 1, minVisual: 3.3, requirePrototype: false }
};

function findLatestState(roots) {
  const maxAgeMs = 3 * 86400 * 1000;
  const now = Date.now();
  const found = [];
  for (const r of roots) {
    if (!r || !fs.existsSync(r)) continue;
    const direct = path.join(r, 'state.json');
    if (fs.existsSync(direct)) found.push(direct);
    const plansDir = path.join(r, 'plans');
    if (fs.existsSync(plansDir) && fs.statSync(plansDir).isDirectory()) {
      for (const entry of fs.readdirSync(plansDir)) {
        const p = path.join(plansDir, entry, 'state.json');
        if (fs.existsSync(p)) found.push(p);
      }
    }
  }
  const recent = [...new Set(found)]
    .map(p => ({ p, mtime: fs.statSync(p).mtimeMs }))
    .filter(x => now - x.mtime < maxAgeMs)
    .sort((a, b) => b.mtime - a.mtime);
  return recent.length ? recent[0].p : null;
}

function checkState(statePath, writeBack = true) {
  let st;
  try { st = JSON.parse(fs.readFileSync(statePath, 'utf8')); }
  catch (_) { return { exitCode: 0, output: null }; }

  if (st.blocked || st.awaiting) return { exitCode: 0, output: null };

  const folder = path.dirname(statePath);
  const profileName = PROFILES[st.profile] ? st.profile : 'strict';
  const cfg = PROFILES[profileName];
  const j = st.judges || {};
  const missing = [];

  if ((st.step || 0) < 14) missing.push(`pipeline is at step ${st.step ?? '?'} of 14`);
  if ((st.auditErrors ?? 1) !== 0) missing.push('audit errors are not zero');
  for (const k of ['defect', 'visual', 'ux']) {
    const streak = (j[k] && j[k].passStreak) || 0;
    if (streak < cfg.minStreak) missing.push(`${k} judge has not passed ${cfg.minStreak} round(s) in a row`);
  }
  const avg = Number((j.visual && j.visual.average) || 0);
  if (avg > 0) {
    const hist = Array.isArray(st.scoreHistory) ? st.scoreHistory : (st.scoreHistory = []);
    const round = st.reviewRounds || hist.length + 1;
    if (!hist.some(h => h.round === round)) hist.push({ round, average: avg });
    if (hist.length >= 2 && avg < hist[hist.length - 2].average - 0.15) {
      missing.push(`visual score regressed (${hist[hist.length - 2].average} -> ${avg}); review last edit`);
    }
  }
  if (avg < cfg.minVisual) missing.push(`visual judge DESIGN average is below ${cfg.minVisual} or not recorded in state.json judges.visual.average`);
  if (Array.isArray(st.openFindings) && st.openFindings.length) {
    missing.push(`${st.openFindings.length} open findings: ${st.openFindings.map(String).join('; ').slice(0, 300)}`);
  }
  if (st.target === 'canva') {
    if (!st.canvaDesignUrl) missing.push('no Canva design URL in state.json (record canvaDesignUrl)');
  } else if (st.target === 'html') {
    if (!fs.existsSync(path.join(folder, 'preview.html'))) missing.push('preview.html is not generated');
  } else if (cfg.requirePrototype && !st.prototypeUrl) {
    missing.push('no prototype URL in state.json (wire links, then record prototypeUrl)');
  }
  if (!fs.existsSync(path.join(folder, 'handoff.md'))) missing.push('handoff.md is not written');

  if (!missing.length) return { exitCode: 0, output: null };

  const n = (st.gateBlocks || 0) + 1;
  st.gateBlocks = n;
  if (writeBack) {
    try { fs.writeFileSync(statePath, JSON.stringify(st, null, 1)); } catch (_) {}
  }
  if (n > 80) return { exitCode: 0, output: null };

  const reason = `abould-design (${profileName} profile) is not finished, so you may not stop or ask the user anything. Missing: ${missing.join(' | ')}. ` +
    `Do the next unfinished step of SKILL.md now: fix every finding at its source, regenerate, re-run the audit, run fresh judges, ` +
    `record results in state.json (step, auditErrors, judges.<name>.passStreak, openFindings, prototypeUrl), write handoff.md. ` +
    `Only an external block (permission, usage limit, missing connector) may be recorded as state.json "blocked".`;
  return { exitCode: 0, output: JSON.stringify({ decision: 'block', reason }) };
}

function main() {
  const args = process.argv.slice(2);
  let explicitState = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--state' && args[i + 1]) explicitState = args[++i];
  }

  let hook = {};
  if (!process.stdin.isTTY) {
    try {
      const raw = fs.readFileSync(0, 'utf8').trim();
      if (raw) hook = JSON.parse(raw);
    } catch (_) {}
  }

  const statePath = explicitState
    ? path.resolve(explicitState)
    : findLatestState([hook.cwd || process.cwd(), process.env.CLAUDE_PROJECT_DIR || '']);

  if (!statePath || !fs.existsSync(statePath)) process.exit(0);
  const res = checkState(statePath, true);
  if (res.output) console.log(res.output);
  process.exit(res.exitCode);
}

if (require.main === module) main();
module.exports = { checkState, PROFILES };
