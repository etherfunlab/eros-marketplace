import type { PublicListing } from '~~/shared/listing'
import { filterListings, RECENT_WINDOW_MS } from './filterListings'

const NOW = Date.parse('2026-12-01T00:00:00Z')
const mk = (slug: string, name: string, pricePoints: number, publishedAt: string, zhTags: string[], enTags: string[]) =>
  ({ slug, name, pricePoints, publishedAt, tags: { zh: zhTags, en: enTags } }) as PublicListing
const all = [
  mk('aria', 'Aria', 0, '2026-11-30T00:00:00Z', ['温柔'], ['warm']),
  mk('kenji', 'Kenji', 120, '2026-11-10T00:00:00Z', ['沉稳'], ['steady']),
  mk('miel', 'Miel (C++)', 60, '2026-11-29T00:00:00Z', ['活泼'], ['playful']),
]
const run = (o: Partial<Parameters<typeof filterListings>[1]>) =>
  filterListings(all, { search: '', filter: 'all', sort: 'recent', locale: 'en', now: NOW, ...o }).map(l => l.slug)

it('sorts by newest, and by price both ways', () => {
  expect(run({})).toEqual(['aria', 'miel', 'kenji'])
  expect(run({ sort: 'price_asc' })).toEqual(['aria', 'miel', 'kenji'])
  expect(run({ sort: 'price_desc' })).toEqual(['kenji', 'miel', 'aria'])
})
it('recent keeps the last seven days', () => expect(run({ filter: 'recent' })).toEqual(['aria', 'miel']))
it('recent includes a listing published exactly one window ago, and drops it a millisecond later', () => {
  const edge = Date.parse('2026-11-10T00:00:00Z') + RECENT_WINDOW_MS
  expect(run({ filter: 'recent', now: edge })).toContain('kenji')
  expect(run({ filter: 'recent', now: edge + 1 })).not.toContain('kenji')
})
it('search ignores case and surrounding spaces, on name and tags', () => {
  expect(run({ search: '  ARIA ' })).toEqual(['aria'])
  expect(run({ search: 'steady' })).toEqual(['kenji'])
})
it('search treats regex characters as text', () => {
  expect(run({ search: '(C++)' })).toEqual(['miel'])
  expect(() => run({ search: '[' })).not.toThrow()
})
it('search matches the tags of the locale shown, with zh-hant falling back to zh', () => {
  expect(run({ search: '温柔', locale: 'zh-hant' })).toEqual(['aria'])
  expect(run({ search: '温柔', locale: 'en' })).toEqual([])
})
it('does not mutate its input', () => {
  run({ sort: 'price_desc' })
  expect(all.map(l => l.slug)).toEqual(['aria', 'kenji', 'miel'])
})
