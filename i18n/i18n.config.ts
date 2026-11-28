export default defineI18nConfig(() => ({
  legacy: false,
  // The runtime fallback chain (LOCALE.md §1): a key missing in zh-hant shows zh, then en.
  fallbackLocale: {
    'zh-hant': ['zh', 'en'],
    'default': ['en'],
  },
}))
