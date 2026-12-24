# Credits

## TailAdmin Vue

Several visual patterns in this codebase (listing card layout, toolbar filter pills,
badge pills) take structural and visual inspiration from
[TailAdmin Vue](https://github.com/TailAdmin/vue-tailwind-admin-dashboard),
a Tailwind CSS admin dashboard starter. We re-implement the markup against our own
design tokens (`brand-primary/secondary/accent`, `ink`, `glass-card`, etc.) rather than
vendoring their source. No code from TailAdmin Vue is redistributed.

TailAdmin Vue is free/open-source; see their repository for license details.

## Fonts

- **Noto Sans SC** and **Noto Sans HK** (Google), SIL Open Font License 1.1, for the
  Chinese weights a platform lacks. The `@font-face` stylesheets in `public/css/cjk/`
  are generated from the [Fontsource](https://fontsource.org) variable packages by
  `scripts/download-cjk-fonts.mjs`; the font files themselves are not committed.
- All other text uses the fonts installed on the visitor's device.
