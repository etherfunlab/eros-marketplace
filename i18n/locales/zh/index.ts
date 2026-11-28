import market from './market.json'

const messages = { market }

// The lazy loader of @nuxtjs/i18n loads this module; one JSON file per surface.
export default defineI18nLocale(() => messages)
