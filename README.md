# abould-design

A Claude Code skill that turns a requirement into a finished Figma design.

## You need
- Claude Code (with agents and web search) or another agent environment with Node.js (`node scripts/stop-gate.js`).
- The Figma MCP connector, signed in, with an edit seat. A paid Figma plan is recommended for full Light + Dark variable modes and unlimited pages; Starter plans are supported via `"profile": "starter"` (single theme, 3-page section layout, local HTML previewing).
- Optional: Figma AI credits if it should generate photos.

## Install
```bash
unzip abould-design-skill.zip && sh abould-design/install.sh
```
Restart Claude Code.

## Use
1. `/abould-design` and attach or paste your requirement.
2. Answer one intake message.
3. Pick a colour theme, then a style, inside the chat.
4. Wait. It does not stop or ask again: it builds, checks and fixes everything itself, then hands over the Figma file, a prototype link, screenshots and anything still open. A stop gate (`scripts/stop-gate.sh`) keeps it from ending early.

Claude may ask you to allow tools; allowing the Figma tools once avoids stops in the middle.

## What it cannot promise
That you will like the first result, that guesses about your product are right, or that nothing slipped past review. A screen passes only at a design score of 3.7 or more. The judge is strict, and approved screens have scored below that in testing, so runs can take long and end as not final. It does say clearly when something is not final.

## Inside
`SKILL.md` pipeline · `references/` rules and layouts · `scripts/` Figma build, state, theme, frame and audit code · `agents/` planner, verifier, researchers, defect reviewer, visual and UX judges · `assets/` sign-in logos.

Version 2.2 (15 December 2026): visual and UX judges, pilot gate, console helpers, fix ladder, 250-check catalogue, stronger audit, automatic fixing, design score of 3.7 required, social sign-in below the main button.
