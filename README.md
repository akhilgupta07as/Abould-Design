# abould-design

A Claude Code skill that turns a requirement into a finished Figma design.

## You need
- Claude Code (with agents and web search) or another agent environment with Node.js (`node scripts/stop-gate.js`).
- **Figma / Canva Connectors:** Connect the Figma MCP connector (with an edit seat) for Figma builds, and/or the **Canva** plugin for direct Canva designs (Canva-ready SVG artboards also work locally without the plugin). A paid Figma plan is recommended for full Light + Dark variable modes and unlimited pages; Starter plans are supported via `"profile": "starter"`.
- Optional: Figma AI credits if it should generate photos.

## Install
- **macOS / Linux / Git Bash:**
  ```bash
  unzip abould-design-skill.zip && sh abould-design/install.sh
  ```
- **Windows PowerShell:**
  ```powershell
  .\install.ps1
  ```
Restart Claude Code.

## Use
1. `/abould-design` and attach or paste your requirement (PRD, PDF, notes, or raw chat/message history).
2. Answer one intake message (if any key details are missing).
3. Review and confirm the verified **plan** (or request changes before design starts).
4. Pick a colour theme and design style in one combined picker inside the chat.
5. Wait. Everything else runs automatically: it builds, checks, wires prototype animations, and fixes issues itself, then hands over the Figma file, prototype link, screenshots, `handoff-dev.md`, universal SVG artboards (`export-svg.js` for Penpot/Sketch/Canva/Illustrator), and developer exports (`tokens.css`, `tailwind.tokens.json`, `tokens.ts`, `theme.dart`, Flutter `widgets.dart`, React `components.tsx`). A cross-platform stop gate (`scripts/stop-gate.sh` / `scripts/stop-gate.js`) keeps it from ending early.

Claude may ask you to allow tools; allowing the Figma tools once avoids stops in the middle.

## Profiles
Set `"profile"` in `state.json` to balance quality vs. AI/Figma credits:
- `strict` (default): dual-mode Light & Dark, 2 passing judge rounds, DESIGN ≥ 3.7, wired prototype.
- `fast`: 1 passing round, DESIGN ≥ 3.4, wired prototype.
- `starter`: for free Figma Starter plans (single-theme fallback, 3-page auto-packer, local HTML pre-review, DESIGN ≥ 3.4).
- `eco`: lowest credit mode (batched `patterns.js` builds, in-script screenshots, `preflight-local.js`, DESIGN ≥ 3.3).

## What it cannot promise
That you will like the first result, that guesses about your product are right, or that nothing slipped past review. Under `strict` mode, a screen passes only at a design score of 3.7 or more (3.4 for `fast`/`starter`, 3.3 for `eco`). The judge is strict, and approved screens have scored below 3.7 in testing, so `strict` runs can take long and end as not final. It does say clearly when something is not final.

## Inside
`SKILL.md` pipeline · `references/` rules and layouts · `scripts/` tokens, 43 components + 41 icons, 14 screen patterns, prototype & micro-animations, Starter 3-page packer, local HTML preview, spec linter, developer token/code/handoff exporters, stop gates, and `npm test` (`scripts/test.js`) · `agents/` planner, verifier, researchers, defect reviewer, visual and UX judges · `assets/` 5 sign-in logos and 5 zero-credit SVG illustrations.

Version 3.0 (16 December 2026): Plan Confirmation gate, unified Colour + Style picker, `strict`/`fast`/`starter`/`eco` profiles, 43 components & 41 icons, 14 multi-platform screen patterns (Mobile, Tablet, Web/Admin, Website, Store previews), automated `prototype.js` & `CHANGE_TO` micro-animations, interactive HTML preview, developer handoff exports (CSS, Tailwind, TS, Flutter, React, `handoff-dev.md`), `install.ps1`, `COMP_CACHE` & parallel judges, and `npm test` (13 passing test groups).
