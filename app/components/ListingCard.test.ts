import { listing, mountLocalized, translator } from '~~/tests/mountLocalized'
import ListingCard from './ListingCard.vue'

it('shows the name and the tagline in the current locale, and links to the detail page', () => {
  const zh = mountLocalized(ListingCard, { listing: listing() })
  expect(zh.text()).toContain('Aria')
  expect(zh.text()).toContain('读得慢。')
  expect(zh.text()).toContain('温暖')
  expect(zh.get('a').attributes('href')).toBe('/c/aria')

  const en = mountLocalized(ListingCard, { listing: listing() }, 'en')
  expect(en.text()).toContain('Reads slowly.')
  expect(en.text()).not.toContain('读得慢。')
  expect(en.get('a').attributes('href')).toBe('/en/c/aria')
})

it('shows the adult badge only when the listing is nsfw', () => {
  const badge = translator('zh')('market.card.nsfw')
  expect(mountLocalized(ListingCard, { listing: listing({ nsfw: true }) }).text()).toContain(badge)
  expect(mountLocalized(ListingCard, { listing: listing() }).text()).not.toContain(badge)
})

it('shows free for a free listing and the points for a paid one', () => {
  const free = translator('zh')('market.card.free')
  expect(mountLocalized(ListingCard, { listing: listing() }).text()).toContain(free)
  const paid = mountLocalized(ListingCard, { listing: listing({ pricePoints: 120 }) }).text()
  expect(paid).toContain(translator('zh')('market.card.points', { n: 120 }))
  expect(paid).not.toContain(free)
})

it('still shows the name when the cover fails to load', async () => {
  const card = mountLocalized(ListingCard, { listing: listing() })
  expect(card.get('img').attributes('alt')).toBe('Aria')
  expect(card.get('img').isVisible()).toBe(true)
  await card.get('img').trigger('error')
  expect(card.find('img').exists() && card.get('img').isVisible()).toBe(false)
  expect(card.text()).toContain('Aria')
})
