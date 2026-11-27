// @vitest-environment node
import { readFileSync } from 'node:fs'
import { createApp, createRouter, toWebHandler } from 'h3'
import type { ErosCharacterCard } from '~~/shared/card'
import type { PublicListingRow } from '~~/shared/listing'
import { getDb } from '~~/server/utils/db'
import { getFreeCard, getPublished, listPublished } from '~~/server/utils/listings'
import indexRoute from './index.get'
import slugRoute from './[slug].get'
import cardRoute from './[slug]/card.get'

vi.mock('~~/server/utils/listings', () => ({
  listPublished: vi.fn(),
  getPublished: vi.fn(),
  getFreeCard: vi.fn(),
}))
vi.mock('~~/server/utils/db', () => ({ getDb: vi.fn() }))

const SUPABASE_URL = 'https://x.supabase.co'

const row: PublicListingRow = {
  slug: 'aria', name: 'Aria',
  tagline: { zh: '温柔而克制', en: 'Warm but reserved' },
  description: { zh: '简介', en: 'About' },
  tags: { zh: ['温柔'], en: ['warm'] },
  cover_path: 'aria.webp', accent: 'pink', nsfw: false, price_points: 0,
  published_at: '2026-11-28T00:00:00Z',
}
const card: ErosCharacterCard = {
  spec: 'eros-character', spec_version: '1.1',
  data: { name: 'Aria', system_prompt: 'You are Aria, warm but reserved.' },
}

const app = createApp()
const router = createRouter()
router.get('/api/listings', indexRoute)
router.get('/api/listings/:slug', slugRoute)
router.get('/api/listings/:slug/card', cardRoute)
app.use(router)
const handle = toWebHandler(app)
const get = (path: string) => handle(new Request(`http://localhost${path}`))

beforeAll(() => vi.stubGlobal('useRuntimeConfig', () => ({ supabaseUrl: SUPABASE_URL })))
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => vi.resetAllMocks())

describe('GET /api/listings', () => {
  it('returns projected listings with no card content', async () => {
    // The row carries a card on purpose: the response must not, whatever the query returned.
    vi.mocked(listPublished).mockResolvedValue([{ ...row, card } as PublicListingRow])
    const res = await get('/api/listings')
    const text = await res.text()
    expect(res.status).toBe(200)
    expect(JSON.parse(text)).toEqual([{
      slug: 'aria', name: 'Aria',
      tagline: row.tagline, description: row.description, tags: row.tags,
      coverUrl: `${SUPABASE_URL}/storage/v1/object/public/covers/aria.webp`,
      accent: 'pink', nsfw: false, pricePoints: 0, publishedAt: '2026-11-28T00:00:00Z',
    }])
    expect(text).not.toContain('card')
    expect(text).not.toContain('system_prompt')
  })
})

describe('GET /api/listings/:slug', () => {
  it('is 404 for an unknown or draft slug', async () => {
    vi.mocked(getPublished).mockResolvedValue(null)
    const res = await get('/api/listings/ghost')
    expect(res.status).toBe(404)
    expect(vi.mocked(getPublished)).toHaveBeenCalledWith('ghost')
    expect(await res.json()).toMatchObject({ statusCode: 404 })
  })
  it('returns the projected listing for a published slug', async () => {
    vi.mocked(getPublished).mockResolvedValue({ ...row, card } as PublicListingRow)
    const res = await get('/api/listings/aria')
    const text = await res.text()
    expect(res.status).toBe(200)
    expect(JSON.parse(text)).toMatchObject({ slug: 'aria', name: 'Aria', pricePoints: 0, accent: 'pink' })
    expect(text).not.toContain('card')
    expect(text).not.toContain('system_prompt')
  })
})

describe('GET /api/listings/:slug/card', () => {
  it('returns the card as an attachment for a free listing', async () => {
    vi.mocked(getFreeCard).mockResolvedValue(card)
    const res = await get('/api/listings/aria/card')
    expect(res.status).toBe(200)
    expect(vi.mocked(getFreeCard)).toHaveBeenCalledWith('aria')
    expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8')
    expect(res.headers.get('content-disposition')).toBe('attachment; filename="aria.eros-character.json"')
    expect(await res.text()).toBe(JSON.stringify(card)) // compact: the form the 64 KiB limit was measured on
  })
  it('is 404 for a paid or draft listing and sends no card bytes', async () => {
    vi.mocked(getFreeCard).mockResolvedValue(null)
    const res = await get('/api/listings/aria/card')
    const text = await res.text()
    expect(res.status).toBe(404)
    expect(res.headers.get('content-disposition')).toBeNull()
    expect(text).not.toContain('system_prompt')
    expect(text).not.toContain('Aria')
  })
  it.each(['Aria', '-aria', 'a%22b', 'a%0d%0ab', 'a.b'])('is 404 for the slug "%s" before any query runs', async (slug) => {
    vi.mocked(getFreeCard).mockResolvedValue(card)
    const res = await get(`/api/listings/${slug}/card`)
    expect(res.status).toBe(404)
    expect(res.headers.get('content-disposition')).toBeNull()
    expect(vi.mocked(getFreeCard)).not.toHaveBeenCalled()
  })
  it('is a 500, not a 404, when the query fails', async () => {
    vi.mocked(getFreeCard).mockRejectedValue(new Error('connection refused by db.internal'))
    const res = await get('/api/listings/aria/card')
    const text = await res.text()
    expect(res.status).toBe(500)
    expect(text).not.toContain('db.internal')
    expect(text).not.toContain('system_prompt')
  })
})

describe('server/utils/listings', () => {
  // The real module over a recording stand-in for the query builder.
  type Result = { data: unknown, error: { message: string } | null }
  const actual = () => vi.importActual<typeof import('~~/server/utils/listings')>('~~/server/utils/listings')
  function stubQuery(result: Result) {
    const calls: unknown[][] = []
    const query: unknown = new Proxy({}, {
      get: (_, method: string) => method === 'then'
        ? (resolve: (value: Result) => void) => resolve(result)
        : (...args: unknown[]) => { calls.push([method, ...args]); return query },
    })
    vi.mocked(getDb).mockReturnValue({ from: () => query } as unknown as ReturnType<typeof getDb>)
    return calls
  }

  it('never selects the card column in the public queries', () => {
    const source = readFileSync(new URL('../../utils/listings.ts', import.meta.url), 'utf8')
    const columns = source.match(/const PUBLIC_COLUMNS = '([^']+)'/)?.[1]
    expect(columns).toBeDefined()
    expect(columns).not.toContain('*')
    expect(columns).toContain('name:card->data->>name')
    expect(columns!.replace('name:card->data->>name', '')).not.toContain('card')
    for (const fn of ['listPublished', 'getPublished']) {
      const body = source.match(new RegExp(`export async function ${fn}\\b[\\s\\S]*?\\n}\\n`))?.[0]
      expect(body, fn).toContain('.select(PUBLIC_COLUMNS)')
      expect(body, fn).not.toContain('card')
    }
    expect(source.match(/\.select\(/g)).toHaveLength(3) // the two public queries and getFreeCard
  })
  it('getFreeCard filters on published and free inside the query', async () => {
    const calls = stubQuery({ data: { card }, error: null })
    expect(await (await actual()).getFreeCard('aria')).toEqual(card)
    expect(calls).toContainEqual(['select', 'card'])
    expect(calls).toContainEqual(['eq', 'slug', 'aria'])
    expect(calls).toContainEqual(['not', 'published_at', 'is', null])
    expect(calls).toContainEqual(['eq', 'price_points', 0])
  })
  it('getFreeCard is null when no row matches', async () => {
    stubQuery({ data: null, error: null })
    expect(await (await actual()).getFreeCard('aria')).toBeNull()
  })
  it('the public queries leave drafts out, and the list is newest first', async () => {
    const listCalls = stubQuery({ data: [row], error: null })
    expect(await (await actual()).listPublished()).toEqual([row])
    expect(listCalls).toContainEqual(['not', 'published_at', 'is', null])
    expect(listCalls).toContainEqual(['order', 'published_at', { ascending: false }])
    const getCalls = stubQuery({ data: row, error: null })
    expect(await (await actual()).getPublished('aria')).toEqual(row)
    expect(getCalls).toContainEqual(['eq', 'slug', 'aria'])
    expect(getCalls).toContainEqual(['not', 'published_at', 'is', null])
  })
  it('a database error throws without the database text', async () => {
    const { listPublished: list, getPublished: one, getFreeCard: free } = await actual()
    const secret = 'password authentication failed for user "postgres"'
    stubQuery({ data: null, error: { message: secret } })
    for (const query of [list(), one('aria'), free('aria')]) {
      await expect(query).rejects.toThrow(/^listings query failed$/)
    }
  })
})
