import { listing, mountLocalized, translator } from '~~/tests/mountLocalized'
import PricePanel from './PricePanel.vue'

const t = translator('zh')

it('a free listing offers a download link to /api/listings/<slug>/card', () => {
  const panel = mountLocalized(PricePanel, { listing: listing() })
  expect(panel.text()).toContain(t('market.card.free'))
  expect(panel.get('a').attributes('href')).toBe('/api/listings/aria/card')
  expect(panel.get('a').text()).toBe(t('market.detail.download'))
})

it('a paid listing shows its price and offers no button and no link', () => {
  const panel = mountLocalized(PricePanel, { listing: listing({ pricePoints: 120 }) })
  expect(panel.text()).toContain(t('market.card.points', { n: 120 }))
  expect(panel.text()).not.toContain(t('market.card.free'))
  expect(panel.find('a, button').exists()).toBe(false)
})

it('an adult listing shows the notice; a non-adult one does not', () => {
  const notice = t('market.detail.nsfw_notice')
  expect(mountLocalized(PricePanel, { listing: listing({ nsfw: true }) }).text()).toContain(notice)
  expect(mountLocalized(PricePanel, { listing: listing() }).text()).not.toContain(notice)
})
