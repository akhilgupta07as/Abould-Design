# Canva Design Target Guide

Use this workflow when the user requests **Canva** output (presentations, social posts, marketing banners, flyers, store graphics, or brand kits) or `"target": "canva"` / `"both"` in `state.json`.

## 1. Two Ways to Deliver to Canva
1. **Canva MCP Server (Direct):** When the Canva plugin (`antigravity-plugins-partners/plugin/canva`) is installed and signed in, create, edit, resize, and brand-check designs directly in the user's Canva account using the locked brand hex, typography, and copy from `style-spec.md`.
2. **Canva-Ready SVG Artboards (Zero-Plugin Fallback):** Use `scripts/export-svg.js` with Canva preset dimensions so every slide/post imports cleanly into Canva as editable vector layers:
   - `instagram`: `1080 × 1080`
   - `story`: `1080 × 1920` (also Play Store / Reels / TikTok)
   - `presentation`: `1920 × 1080` (16:9 pitch decks)
   - `banner`: `1200 × 628` (social/web hero banners)
   - `appstore`: `1290 × 2796`

## 2. Brand & Quality Rules for Canva Outputs
- Apply the exact `Tokens` colour palette (`accent/primary`, `bg/app`, `bg/card`, `text/primary`, `text/secondary`) and WCAG contrast rules from [references/ui-rules.md](ui-rules.md).
- Keep copy concise (headline + 1 supporting line + clear CTA per slide/post) and avoid overlapping or clipped text.
- Export `tokens.css`, `handoff-dev.md`, and the SVG artboards alongside any Canva design links in `handoff.md`.
