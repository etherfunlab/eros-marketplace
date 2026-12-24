// One generated stylesheet per Chinese locale: one face per tier (FONTS.md §3,
// scripts/download-cjk-fonts.mjs). A locale not listed loads no web font.
const SANS_CSS: Record<string, string[]> = {
  'zh': ['/css/cjk/noto-sans-sc-var.css'],
  'zh-hant': ['/css/cjk/noto-sans-hk-var.css'],
}

export function cjkCssHrefsFor(locale: string): string[] {
  return SANS_CSS[locale] ?? []
}
