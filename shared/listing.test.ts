import { pickLocalized, toPublicListing, type PublicListingRow } from './listing'

const row: PublicListingRow = {
  slug: 'aria', name: 'Aria',
  tagline: { zh: '温柔而克制', en: 'Warm but reserved' },
  description: { zh: '简介', en: 'About' },
  tags: { zh: ['温柔'], en: ['warm'] },
  cover_path: 'aria.webp', accent: 'pink', nsfw: false, price_points: 0,
  published_at: '2026-11-28T00:00:00Z',
}

it('projects exactly the public fields', () => {
  expect(Object.keys(toPublicListing(row, 'https://x.supabase.co')).sort()).toEqual(
    ['accent', 'coverUrl', 'description', 'name', 'nsfw', 'pricePoints', 'publishedAt', 'slug', 'tagline', 'tags'])
})
it('maps each snake_case column to its camelCase field', () => {
  const listing = toPublicListing({ ...row, price_points: 300, nsfw: true, accent: 'violet' }, 'https://x.supabase.co')
  expect(listing).toMatchObject({
    slug: 'aria', name: 'Aria', pricePoints: 300, nsfw: true, accent: 'violet', publishedAt: '2026-11-28T00:00:00Z',
    tagline: row.tagline, description: row.description, tags: row.tags,
  })
})
it('builds the cover url from the public bucket', () => {
  expect(toPublicListing(row, 'https://x.supabase.co').coverUrl)
    .toBe('https://x.supabase.co/storage/v1/object/public/covers/aria.webp')
})
it('zh-hant falls back to zh, and uses its own text when present', () => {
  expect(pickLocalized(row.tagline, 'zh-hant')).toBe('温柔而克制')
  expect(pickLocalized({ ...row.tagline, 'zh-hant': '溫柔而克制' }, 'zh-hant')).toBe('溫柔而克制')
  expect(pickLocalized(row.tags, 'en')).toEqual(['warm'])
})
it('zh and en read their own text', () => {
  expect(pickLocalized({ ...row.tagline, 'zh-hant': '溫柔而克制' }, 'zh')).toBe('温柔而克制')
  expect(pickLocalized(row.tagline, 'en')).toBe('Warm but reserved')
})
it('drops anything a row carries beyond the public columns', () => {
  const leaky = { ...row, card: { spec: 'eros-character', data: { system_prompt: 'You are Aria.' } } }
  expect(JSON.stringify(toPublicListing(leaky, 'https://x.supabase.co'))).not.toMatch(/card|system_prompt/)
})
