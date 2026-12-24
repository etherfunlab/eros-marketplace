// The one list of locales. nuxt.config.ts feeds it to @nuxtjs/i18n and derives the
// per-locale route prefixes from it. Pure module: no Nuxt imports.
//
// `language` is what <html lang> carries, and the stylesheet picks the CJK font
// stack by it: zh-Hans keeps the default Simplified Chinese stack, and zh-Hant-HK
// matches `:lang(zh-Hant)` (tailwind.css) and names the Hong Kong region the
// Traditional Chinese faces and the converted copy belong to (FONTS.md §3).
//
// `name` is the language's own name, the same in every locale; the switch in the
// header shows it.
export const LOCALES = [
  { code: 'zh', name: '简体中文', language: 'zh-Hans', file: 'zh/index.ts' },
  { code: 'en', name: 'English', language: 'en', file: 'en/index.ts' },
  { code: 'zh-hant', name: '繁體中文', language: 'zh-Hant-HK', file: 'zh-hant/index.ts' },
] as const

export type LocaleCode = typeof LOCALES[number]['code']

export const DEFAULT_LOCALE: LocaleCode = 'zh'
