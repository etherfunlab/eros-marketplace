import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineNuxtConfig } from 'nuxt/config'

/** FONTS.md §1 的四档，从样式表的 `--font-weight-*` 读出来，不在这里另写一份。 */
const FONT_WEIGHTS = [...readFileSync(join(import.meta.dirname, 'app/assets/css/tailwind.css'), 'utf8')
  .matchAll(/--font-weight-[\w-]+:\s*(\d+);/g)].map(m => Number(m[1]))

/** Locale URL prefixes; the default locale (zh) is unprefixed. */
export const LOCALE_PREFIXES = ['', '/en', '/zh-hant']

type Rule = Record<string, unknown>

/** The same route rule under every locale prefix. Pass '' for the home page. */
export function localeRules(path: string, rule: Rule): Record<string, Rule> {
  return Object.fromEntries(LOCALE_PREFIXES.map(prefix => [`${prefix}${path}` || '/', rule]))
}

export default defineNuxtConfig({
  compatibilityDate: '2026-11-28',
  modules: ['@nuxtjs/i18n', '@nuxt/fonts', '@nuxt/eslint'],
  css: ['~/assets/css/tailwind.css'],
  fonts: {
    families: [
      // FONTS.md §1 的四档。不发更细的面：crisp 的浅玻璃面上 Inter 400 会掉进背景里，
      // 而少了 400 面之后任何漏网的 400 请求都会就近落到读档，字体供给本身就是地板。
      // CJK 字面不在这里：@nuxt/fonts 只加载 --font-sans 的第一个字族（Inter），
      // Noto Sans SC / HK 由 app.vue 按 locale 链接 public/css/cjk/ 的生成物。
      { name: 'Inter', provider: 'google', weights: FONT_WEIGHTS },
    ],
  },
  // Explicit so the module does not warn on every start; the locale setup comes later.
  i18n: {
    bundle: { optimizeTranslationDirective: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  // Tests use vitest globals (it, expect) with no import, beside app, shared and server code.
  typescript: {
    tsConfig: { compilerOptions: { types: ['vitest/globals'] } },
    sharedTsConfig: { compilerOptions: { types: ['vitest/globals'] } },
  },
  nitro: {
    typescript: {
      tsConfig: { compilerOptions: { types: ['vitest/globals'] } },
    },
  },
  runtimeConfig: {
    // Server-only; set through NUXT_SUPABASE_URL and NUXT_SUPABASE_SECRET_KEY.
    supabaseUrl: '',
    supabaseSecretKey: '',
  },
  routeRules: {
    '/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    ...localeRules('', { swr: 600 }),
    ...localeRules('/c/**', { swr: 600 }),
    '/api/listings': { swr: 600 },
  },
})
