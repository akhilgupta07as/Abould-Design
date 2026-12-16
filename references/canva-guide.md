# Canva-Only Pipeline (`"target": "canva"`)

When the user chooses **Canva**, the entire design runs **100% inside Canva**—never touch Figma (`use_figma` or Figma preflight is skipped completely).

## Standalone Canva Pipeline
1. **Preflight (Canva):** Check Canva MCP access (`list-brand-kits`, `search-designs`). If not signed in, tell the user to connect Canva in the Plugins Manager and stop.
2. **Intake & Plan Confirmation:** Same Step 2–4 flow (`requirement.md`, `plan.md`, `abould-plan-verifier`, `"awaiting": "plan"` confirmation).
3. **Colour & Style Pick:** Present 6 colour themes + 2+ style directions in [scripts/picker-template.html](scripts/picker-template.html) (no Figma `Options` page).
4. **Build Everything in Canva:**
   - Create the multi-page design in Canva via `create-design` (or `create-design-from-brand-template`) covering all planned screens, slides, or marketing assets.
   - Refine layout, typography, colours, and copy via `edit-design`, resize variants via `resize-design` if needed, and organize into a project folder (`create-folder`, `move-item-to-folder`).
5. **Review & Brand Check:**
   - Run Canva brand review (`canva-brand-check` / `list-brand-kits`) and design critique (`canva-design-feedback`), fixing any issues with `edit-design`.
   - Record the Canva design URL in `state.json` as `"canvaDesignUrl"`.
6. **Export, Local Interactive Prototype & Developer Handoff:**
   - Export Canva deliverables (`export-design`: PNG/PDF/MP4).
   - Run `node scripts/preflight-local.js --in <screens.json> --out plans/<project>` to deliver the interactive click-through HTML prototype (`preview.html`, since Canva has no native UI prototype API), a visual User Flow / Prototype Map (`svg/flow-map.svg` with navigation arrows & trigger labels for Canva slides), plus `handoff-dev.md`, `tokens.css`, `tailwind.tokens.json`, `tokens.ts`, `theme.dart`, `widgets.dart`, `components.tsx`, Canva-ready screen SVGs (`svg/`), and universal SVG components (`components-svg/`, usable in Canva, Adobe Illustrator/XD, Figma, Penpot, and Sketch).
   - Write `handoff.md` with the Canva design link, exported files, and review results.
