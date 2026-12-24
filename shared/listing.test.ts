import { pickLocalized, toPublicListing, validateListingMeta, type PublicListingRow } from './listing'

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

const meta = () => ({
  slug: 'aria', tagline: { zh: 'a', en: 'a' }, description: { zh: 'b', en: 'b' },
  tags: { zh: ['c'], en: ['c'] }, accent: 'pink', nsfw: false, price_points: 0, publish: true,
})

it('accepts a complete listing meta and returns it as given', () => {
  const input = meta()
  const result = validateListingMeta(input)
  expect(result.ok).toBe(true)
  if (result.ok) expect(result.meta).toEqual(input)
})
it('accepts zh-hant text, an empty tag list, and every accent', () => {
  const withHant = { ...meta(), tagline: { zh: 'a', en: 'a', 'zh-hant': 'a' }, tags: { zh: [], en: [], 'zh-hant': ['c'] } }
  expect(validateListingMeta(withHant).ok).toBe(true)
  for (const accent of ['pink', 'cyan', 'violet']) expect(validateListingMeta({ ...meta(), accent }).ok).toBe(true)
})
it('accepts the same tag in two languages', () => {
  expect(validateListingMeta({ ...meta(), tags: { zh: ['ENFP'], en: ['ENFP'], 'zh-hant': ['ENFP'] } }).ok).toBe(true)
})
it('accepts a slug with digits and inner hyphens, and a price above zero', () => {
  expect(validateListingMeta({ ...meta(), slug: '9-lives-cat', price_points: 300 }).ok).toBe(true)
})
it.each([
  ['uppercase slug', { ...meta(), slug: 'Aria' }, 'slug'],
  ['slug starting with a hyphen', { ...meta(), slug: '-aria' }, 'slug'],
  ['slug with an underscore', { ...meta(), slug: 'aria_x' }, 'slug'],
  ['empty slug', { ...meta(), slug: '' }, 'slug'],
  ['slug not a string', { ...meta(), slug: 7 }, 'slug'],
  ['missing en tagline', { ...meta(), tagline: { zh: 'a' } }, 'tagline.en'],
  ['blank zh description', { ...meta(), description: { zh: ' ', en: 'b' } }, 'description.zh'],
  ['tagline not an object', { ...meta(), tagline: 'a' }, 'tagline'],
  ['blank zh-hant tagline', { ...meta(), tagline: { zh: 'a', en: 'a', 'zh-hant': '  ' } }, 'tagline.zh-hant'],
  ['null zh-hant description', { ...meta(), description: { zh: 'b', en: 'b', 'zh-hant': null } }, 'description.zh-hant'],
  ['unknown language in tagline', { ...meta(), tagline: { zh: 'a', en: 'a', fr: 'a' } }, 'fr'],
  ['missing zh tags', { ...meta(), tags: { en: ['c'] } }, 'tags.zh'],
  ['tags not an array', { ...meta(), tags: { zh: 'c', en: ['c'] } }, 'tags.zh'],
  ['blank tag', { ...meta(), tags: { zh: ['c'], en: ['c', ' '] } }, 'tags.en'],
  ['non-string tag', { ...meta(), tags: { zh: ['c'], en: [1] } }, 'tags.en'],
  ['blank zh-hant tag', { ...meta(), tags: { zh: ['c'], en: ['c'], 'zh-hant': [''] } }, 'tags.zh-hant'],
  ['duplicate zh tag', { ...meta(), tags: { zh: ['c', 'd', 'c'], en: ['c'] } }, 'tags.zh'],
  ['duplicate en tag', { ...meta(), tags: { zh: ['c'], en: ['c', 'c'] } }, 'tags.en'],
  ['duplicate zh-hant tag', { ...meta(), tags: { zh: ['c'], en: ['c'], 'zh-hant': ['c', 'c'] } }, 'tags.zh-hant'],
  ['unknown accent', { ...meta(), accent: 'green' }, 'accent'],
  ['negative price', { ...meta(), price_points: -1 }, 'price_points'],
  ['fractional price', { ...meta(), price_points: 1.5 }, 'price_points'],
  ['price as a string', { ...meta(), price_points: '0' }, 'price_points'],
  ['nsfw not boolean', { ...meta(), nsfw: 'yes' }, 'nsfw'],
  ['publish not boolean', { ...meta(), publish: 1 }, 'publish'],
  ['unknown key', { ...meta(), cover: 'aria.webp' }, 'cover'],
  ['missing accent', (({ accent: _accent, ...rest }) => rest)(meta()), 'accent'],
  ['an array', [], 'object'],
  ['null', null, 'object'],
])('rejects %s and names the rule', (_, input, rule) => {
  const result = validateListingMeta(input)
  expect(result.ok).toBe(false)
  if (!result.ok) expect(result.error).toContain(rule)
})
