import { mount } from '@vue/test-utils'
import { defineComponent, h, ref, type Component } from 'vue'
import en from '../i18n/locales/en/market.json'
import zhHant from '../i18n/locales/zh-hant/market.json'
import zh from '../i18n/locales/zh/market.json'
import type { Locale, PublicListing } from '../shared/listing'

const MESSAGES = { 'zh': { market: zh }, 'en': { market: en }, 'zh-hant': { market: zhHant } }

/** The real copy of a locale, looked up by dotted key; an unknown key throws. */
export function translator(locale: Locale) {
  return (key: string, params: Record<string, unknown> = {}): string => {
    const text = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], MESSAGES[locale])
    if (typeof text !== 'string') throw new Error(`no message at ${key}`)
    return text.replace(/\{(\w+)\}/g, (token, name: string) => String(params[name] ?? token))
  }
}

const NuxtLink = defineComponent({
  props: { to: { type: String, required: true } },
  setup: (props, { slots }) => () => h('a', { href: props.to }, slots.default?.()),
})

/** Mounts a component with stand-ins for what it takes from Nuxt and the i18n module. */
export function mountLocalized(component: Component, props: Record<string, unknown>, locale: Locale = 'zh') {
  const t = translator(locale)
  vi.stubGlobal('useI18n', () => ({ locale: ref(locale), t }))
  vi.stubGlobal('useLocalePath', () => (path: string) => locale === 'zh' ? path : `/${locale}${path}`)
  return mount(component, { props, global: { stubs: { NuxtLink }, mocks: { $t: t } } })
}

export const listing = (overrides: Partial<PublicListing> = {}): PublicListing => ({
  slug: 'aria',
  name: 'Aria',
  tagline: { zh: '读得慢。', en: 'Reads slowly.' },
  description: { zh: '第一段。', en: 'First paragraph.' },
  tags: { zh: ['温暖'], en: ['warm'] },
  coverUrl: 'https://covers.test/aria.webp',
  accent: 'pink',
  nsfw: false,
  pricePoints: 0,
  publishedAt: '2026-11-30T00:00:00Z',
  ...overrides,
})
