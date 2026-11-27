import tailwindcss from '@tailwindcss/vite'
import { defineNuxtConfig } from 'nuxt/config'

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
