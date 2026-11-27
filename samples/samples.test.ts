// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { validateCard } from '../shared/card'
import { validateListingMeta } from '../shared/listing'

const slugs = ['aria', 'kenji', 'miel']
const file = (slug: string, name: string) => fileURLToPath(new URL(`./${slug}/${name}`, import.meta.url))
const readJson = (slug: string, name: string): unknown => JSON.parse(readFileSync(file(slug, name), 'utf8'))
const listing = (slug: string) => {
  const result = validateListingMeta(readJson(slug, 'listing.json'))
  if (!result.ok) throw new Error(`${slug}/listing.json: ${result.error}`)
  return result.meta
}

it.each(slugs)('sample %s is a valid free listing', (slug) => {
  const card = validateCard(readJson(slug, 'card.json'))
  expect(card).toMatchObject({ ok: true })
  const meta = listing(slug)
  expect(meta.slug).toBe(slug)
  expect(meta.price_points).toBe(0)
  expect(meta.publish).toBe(true)
  expect(existsSync(file(slug, 'cover.webp'))).toBe(true)
})
it.each(slugs)('sample %s carries a card named after it, and zh-hant text', (slug) => {
  const card = validateCard(readJson(slug, 'card.json'))
  if (!card.ok) throw new Error(card.error)
  expect(card.card.spec_version).toBe('1.1')
  expect(card.card.data.name.toLowerCase()).toBe(slug)
  const meta = listing(slug)
  expect(meta.tagline['zh-hant']).toBeTruthy()
  expect(meta.description['zh-hant']).toBeTruthy()
  expect(meta.tags['zh-hant']).toHaveLength(3)
})
it.each(slugs)('the cover of sample %s is a WebP file', (slug) => {
  const head = readFileSync(file(slug, 'cover.webp')).subarray(0, 12)
  expect(head.subarray(0, 4).toString('latin1')).toBe('RIFF')
  expect(head.subarray(8, 12).toString('latin1')).toBe('WEBP')
})
it('Kenji and Miel are adult listings, Aria is not', () => {
  expect(listing('aria').nsfw).toBe(false)
  expect(listing('kenji').nsfw).toBe(true)
  expect(listing('miel').nsfw).toBe(true)
})
it('each sample has its own accent', () => {
  expect(slugs.map(slug => listing(slug).accent)).toEqual(['pink', 'cyan', 'violet'])
})
