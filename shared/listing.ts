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
