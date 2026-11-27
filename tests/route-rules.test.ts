import config from '../nuxt.config'
import vercel from '../vercel.json'

it('every response is marked noindex', () => {
  expect(config.routeRules?.['/**']?.headers?.['X-Robots-Tag']).toBe('noindex, nofollow')
})
it('functions run in the three decided regions', () => {
  expect(vercel.regions).toEqual(['fra1', 'hkg1', 'sin1'])
})
it('the catalogue is cached under every locale prefix; the card download is not', () => {
  for (const p of ['', '/en', '/zh-hant']) {
    expect(config.routeRules?.[p || '/']?.swr).toBe(600) // '/', '/en', '/zh-hant'
    expect(config.routeRules?.[`${p}/c/**`]?.swr).toBe(600)
  }
  expect(config.routeRules?.['/api/listings']?.swr).toBe(600)
  expect(config.routeRules?.['/api/listings/*/card']).toBeUndefined()
})
