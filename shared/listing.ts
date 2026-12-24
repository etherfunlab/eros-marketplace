// The public face of a listing. The card itself is never part of it.

export type Locale = 'zh' | 'en' | 'zh-hant'
export type Accent = 'pink' | 'cyan' | 'violet'
export type Localized<T> = { zh: T, en: T, 'zh-hant'?: T }

/** What the public queries select: every `listings` column except `card`. */
export interface PublicListingRow {
  slug: string
  name: string // card->data->>name
  tagline: Localized<string>
  description: Localized<string>
  tags: Localized<string[]>
  cover_path: string
  accent: Accent
  nsfw: boolean
  price_points: number
  published_at: string
}

export interface PublicListing {
  slug: string
  name: string
  tagline: Localized<string>
  description: Localized<string>
  tags: Localized<string[]>
  coverUrl: string
  accent: Accent
  nsfw: boolean
  pricePoints: number
  publishedAt: string
}

/** Names every field, so a column a row carries beyond the public ones cannot pass through. */
export function toPublicListing(row: PublicListingRow, supabaseUrl: string): PublicListing {
  return {
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    tags: row.tags,
    coverUrl: `${supabaseUrl}/storage/v1/object/public/covers/${row.cover_path}`,
    accent: row.accent,
    nsfw: row.nsfw,
    pricePoints: row.price_points,
    publishedAt: row.published_at,
  }
}

/** zh-hant falls back to zh; zh and en read their own text. */
export function pickLocalized<T>(value: Localized<T>, locale: Locale): T {
  return locale === 'zh-hant' ? (value['zh-hant'] ?? value.zh) : value[locale]
}

/** What the operator writes in `listing.json`: everything about a listing except the card and the cover. */
export interface ListingMeta {
  slug: string
  tagline: Localized<string>
  description: Localized<string>
  tags: Localized<string[]>
  accent: Accent
  nsfw: boolean
  price_points: number
  publish: boolean
}

export type MetaResult = { ok: true; meta: ListingMeta } | { ok: false; error: string }

const META_KEYS = ['slug', 'tagline', 'description', 'tags', 'accent', 'nsfw', 'price_points', 'publish']
const LANGUAGES = ['zh', 'en', 'zh-hant']
const ACCENTS = ['pink', 'cyan', 'violet']

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isNonBlank = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

const isNonBlankList = (value: unknown): boolean => Array.isArray(value) && value.every(isNonBlank)

const fail = (error: string): MetaResult => ({ ok: false, error })

/** A tag is rendered once per text, so a language cannot hold the same one twice. */
function duplicateTagError(tags: Localized<string[]>): string | undefined {
  for (const [language, list] of Object.entries(tags)) {
    const duplicate = list.find((tag, i) => list.indexOf(tag) !== i)
    if (duplicate !== undefined) return `tags.${language} holds "${duplicate}" more than once`
  }
  return undefined
}

/** zh and en are required; zh-hant is optional, but when present it must hold real text too. */
function localizedError(field: string, value: unknown, valid: (item: unknown) => boolean, shape: string): string | undefined {
  if (!isObject(value)) return `${field} must be an object with zh and en`
  const extraLanguage = Object.keys(value).find(key => !LANGUAGES.includes(key))
  if (extraLanguage !== undefined) return `unknown language "${extraLanguage}" in ${field}`
  for (const language of ['zh', 'en']) {
    if (!valid(value[language])) return `${field}.${language} must be ${shape}`
  }
  if (value['zh-hant'] !== undefined && !valid(value['zh-hant'])) return `${field}.zh-hant must be ${shape}`
  return undefined
}

export function validateListingMeta(input: unknown): MetaResult {
  if (!isObject(input)) return fail('listing meta must be a JSON object')
  const extraKey = Object.keys(input).find(key => !META_KEYS.includes(key))
  if (extraKey !== undefined) return fail(`unknown key "${extraKey}"`)

  if (typeof input.slug !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(input.slug)) {
    return fail('slug must match ^[a-z0-9][a-z0-9-]*$')
  }
  const textError = localizedError('tagline', input.tagline, isNonBlank, 'a non-blank string')
    ?? localizedError('description', input.description, isNonBlank, 'a non-blank string')
    ?? localizedError('tags', input.tags, isNonBlankList, 'an array of non-blank strings')
    ?? duplicateTagError(input.tags as Localized<string[]>)
  if (textError !== undefined) return fail(textError)
  if (typeof input.accent !== 'string' || !ACCENTS.includes(input.accent)) {
    return fail(`accent must be one of ${ACCENTS.join(', ')}`)
  }
  if (typeof input.nsfw !== 'boolean') return fail('nsfw must be a boolean')
  if (!Number.isInteger(input.price_points) || (input.price_points as number) < 0) {
    return fail('price_points must be a non-negative integer')
  }
  if (typeof input.publish !== 'boolean') return fail('publish must be a boolean')
  return { ok: true, meta: input as unknown as ListingMeta }
}
