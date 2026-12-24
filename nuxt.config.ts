import tailwindcss from '@tailwindcss/vite'
import { defineNuxtConfig } from 'nuxt/config'
import { DEFAULT_LOCALE, LOCALES } from './i18n/locales'

/** Locale URL prefixes, from the locale list; the default locale is unprefixed. */
export const LOCALE_PREFIXES = LOCALES.map(({ code }) => code === DEFAULT_LOCALE ? '' : `/${code}`)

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
      // 两个 Noto Sans 族由 public/css/cjk 自己供给（FONTS.md §3）；不关掉的话，
      // 本模块见它们排在 --font-sans 首位，会另发一份 Google 的面。
      { name: 'Noto Sans SC', provider: 'none' },
      { name: 'Noto Sans HK', provider: 'none' },
    ],
  },
  i18n: {
    vueI18n: './i18n.config.ts',
    // Origin for hreflang and canonical links. None are emitted: app.vue passes `seo: false`.
    baseUrl: 'https://market.eros3.ai',
    defaultLocale: DEFAULT_LOCALE,
    strategy: 'prefix_except_default',
    locales: [...LOCALES],
    // The root is cached (routeRules), and a cached page cannot vary per visitor:
    // `/` always renders zh; en and zh-hant are reached by their prefixes.
    detectBrowserLanguage: false,
    lazy: true,
    langDir: 'locales',
    bundle: { optimizeTranslationDirective: false },
    // By default the public runtime config, sent with every page, holds each locale file's absolute build path.
    experimental: { generatedLocaleFilePathFormat: 'off' },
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
