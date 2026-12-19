# Design: Nginfoyuk (Kompas.com Editorial Replica)

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Depth: restyle (keeping 10-column 70/30 newsroom layout, multi-channel architecture, and interactive controls)
- Theme: Grid (adapted dual-mode light+dark parity for dense daily newsroom grid)
- Axes: light/grotesk-sans/cool · posture: full-palette · modes: light+dark

## Tokens
`src/app/tokens.css` is the source of truth (wrapped in Tailwind v4 `@theme static`). Key semantic roles:
- Paper ladder (light): `--color-paper: oklch(97.8% 0.005 245)`, `--color-paper-2: oklch(94.8% 0.007 245)`, `--color-paper-3: oklch(91.5% 0.009 245)`
- Paper ladder (dark): `--color-paper: oklch(15.5% 0.014 264)`, `--color-paper-2: oklch(19.5% 0.015 264)`, `--color-paper-3: oklch(23.5% 0.016 264)`
- Ink scale: `--color-ink`, `--color-ink-2`, `--color-muted` paired with 1px hairlines `--color-rule` / `--color-rule-2`
- Signal & Fields: `--color-accent` (Ultramarine blue), `--color-mark` (Swiss red-vermilion), `--color-field` (`oklch(38% 0.175 262)` solid ultramarine field bands with reversed light CTAs), `--color-masthead` / `--color-masthead-2` (Sticky black newsroom masthead)
- Grid Measure: `--container: 1360px` (`--gutter: clamp(16px, 2vw, 32px)`) with hairline separations (`LivingAssistanceBar`, `TopikPilihanWidget`, `LatestCommentsWidget`) and `29` curated CC Wikimedia Commons editorial photographs stored in `public/images/editorial/` with attribution in `Footer` (`[data-credits]`).
- Typography: `--font-display: "Radio Canada Big"`, `--font-body: "Radio Canada"`, tabular figures via `.num`
- Radii & Depth: `--radius-card: 0`, `--radius-ui: 2px`, `--shadow-card: none` (architectural hairline and tonal surface elevation; no blurred border+shadow overlap)

## Controls & Motion
- Focus ring: instant `2px solid var(--color-focus)` offset `2px`
- Transitions: explicit property transitions (`transition-colors`, `transition-transform`, `transition-opacity`) gated under `prefers-reduced-motion: reduce`
- Labels, meta, tags, nav links: sentence case in `Radio Canada`, untracked, hairline vertical/gap separators without middle-dot templates or glued arrow characters.

## Exports
`src/app/tokens.css` and `src/app/base.css` imported inside `src/app/globals.css`.
