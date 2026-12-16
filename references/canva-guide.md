# Canva-Only Pipeline (`"target": "canva"`)

When the user chooses **Canva**, the entire design runs **100% inside Canva**—never touch Figma (`use_figma` or Figma preflight is skipped completely).

## Standalone Canva Pipeline
1. **Preflight (Canva):** Check Canva MCP access (`list-brand-kits`, `search-designs`). If not signed in, tell the user to connect Canva in the Plugins Manager and stop.
2. **Intake & Plan Confirmation:** Same Step 2–4 flow (`requirement.md`, `plan.md`, `abould-plan-verifier`, `"awaiting": "plan"` confirmation).
3. **Colour & Style Pick:** Present 6 colour themes + 2+ style directions in [scripts/picker-template.html](scripts/picker-template.html) (no Figma `Options` page).
4. **Build Everything in Canva (Zero Manual Designer Work):**
   - Create the multi-page design in Canva via `create-design` (or `create-design-from-brand-template`) covering all planned screens, slides, or marketing assets.
   - Upload any generated SVGs (`svg/`, `svg/flow-map.svg`, `components-svg/`, `assets/illustrations/`) directly into Canva using `create-upload-url` / `upload-asset-from-url` / `import-design-from-url` and place them via `edit-design`—**never ask the user or a designer to manually upload or assemble files**.
   - Refine layout, typography, colours, and copy via `edit-design`, resize variants via `resize-design` if needed, and organize into a project folder (`create-folder`, `move-item-to-folder`).
   - **After completing all screens, create a Navigation & Flow Mockup Page:** Add a dedicated summary/mockup page in the Canva design that lays out all screens together with directional arrows, trigger button labels, and target screen names (or places the generated `svg/flow-map.svg`) so all screen-to-screen navigations are clearly visible in one view.
5. **Review, Audit & Brand Check:**
   - Run `node scripts/audit-local.js --in <screens.json>` to verify Light & Dark WCAG contrast, touch targets, overflow, and flow links.
   - Run Canva brand review (`canva-brand-check` / `list-brand-kits`) and design critique (`canva-design-feedback`), fixing any issues with `edit-design`.
   - Record the Canva design URL in `state.json` as `"canvaDesignUrl"`.
6. **Export (Light + Dark), Local Interactive Prototype & Developer Handoff:**
   - Export Canva deliverables (`export-design`: PNG/PDF/MP4).
   - Run `node scripts/preflight-local.js --in <screens.json> --out plans/<project>` to deliver the interactive click-through HTML prototype (`preview.html`), visual User Flow / Prototype Map (`svg/flow-map.svg` with navigation arrows), Light & Dark screen SVGs (`svg/` + `svg/dark/`), Light & Dark 59 universal SVG components (`components-svg/` + `components-svg/dark/`), plus `handoff-dev.md`, `tokens.css`, `tailwind.tokens.json`, `tokens.ts`, `theme.dart`, `widgets.dart`, and `components.tsx`.
   - Write `handoff.md` with the Canva design link, exported files, review results, and the **Canva Navigation Link Limitation** note below.

## Known Canva MCP Limitation (Internal Navigation Links)
- Canva's MCP `edit-design` tool only supports external `https://` URIs on text (`format_text.link`) and **cannot** set internal **Pages in this document** navigation links on buttons, shapes, or elements.
- **Required disclosure after completing any Canva design:** Always inform the user clearly that due to this Canva MCP limitation, clickable internal page-to-page navigation links could not be set automatically from our side. Explain that they can either:
  1. Wire them in the Canva editor UI (**Select element → More (`•••`) → Link → Pages in this document**), using the Navigation & Flow Mockup Page as the reference map, or
  2. Use the generated local interactive HTML prototype (`preview.html`) to click through all screens.
