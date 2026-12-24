import { pickLocalized, type Locale, type PublicListing } from '~~/shared/listing'

export type MarketFilter = 'all' | 'recent'
export type MarketSort = 'recent' | 'price_asc' | 'price_desc'

export const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

const COMPARE: Record<MarketSort, (a: PublicListing, b: PublicListing) => number> = {
  recent: (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  price_asc: (a, b) => a.pricePoints - b.pricePoints,
  price_desc: (a, b) => b.pricePoints - a.pricePoints,
}

/** The catalogue as the visitor asked for it. Search matches the name and the tags of the locale shown. */
export function filterListings(listings: PublicListing[], opts: {
  search: string
  filter: MarketFilter
  sort: MarketSort
  locale: Locale
  now: number
}): PublicListing[] {
  const query = opts.search.trim().toLowerCase()
  return listings
    .filter(l => [l.name, ...pickLocalized(l.tags, opts.locale)].some(text => text.toLowerCase().includes(query)))
    .filter(l => opts.filter === 'all' || opts.now - Date.parse(l.publishedAt) <= RECENT_WINDOW_MS)
    .sort(COMPARE[opts.sort])
}
