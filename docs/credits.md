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

- **Noto Sans SC** and **Noto Sans HK** (Google), SIL Open Font License 1.1. The
  `@font-face` stylesheets in `public/css/cjk/` are generated from the
  [Fontsource](https://fontsource.org) variable packages and the Google Fonts CSS API
  by `scripts/download-cjk-fonts.mjs`; the font files themselves are not committed.
- **Inter**, SIL Open Font License 1.1, served through `@nuxt/fonts` from Google Fonts.
