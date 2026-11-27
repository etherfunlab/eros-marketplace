import type { ErosCharacterCard } from '~~/shared/card'
import type { PublicListingRow } from '~~/shared/listing'
import { getDb } from './db'

// Every column except `card`; the name is read out of the card's JSON, so it is stored once.
const PUBLIC_COLUMNS = 'slug, name:card->data->>name, tagline, description, tags, cover_path, accent, nsfw, price_points, published_at'

// The database's own message stays in `cause`; it never reaches a response body.
const queryFailed = (cause: unknown) => new Error('listings query failed', { cause })

export async function listPublished(): Promise<PublicListingRow[]> {
  const { data, error } = await getDb()
    .from('listings')
    .select(PUBLIC_COLUMNS)
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false })
    .overrideTypes<PublicListingRow[], { merge: false }>()
  if (error) throw queryFailed(error)
  return data
}

export async function getPublished(slug: string): Promise<PublicListingRow | null> {
  const { data, error } = await getDb()
    .from('listings')
    .select(PUBLIC_COLUMNS)
    .eq('slug', slug)
    .not('published_at', 'is', null)
    .maybeSingle<PublicListingRow>()
  if (error) throw queryFailed(error)
  return data
}

/** The only query that reads `card`. A draft or paid listing matches no row, so its card never leaves the database. */
export async function getFreeCard(slug: string): Promise<ErosCharacterCard | null> {
  const { data, error } = await getDb()
    .from('listings')
    .select('card')
    .eq('slug', slug)
    .not('published_at', 'is', null)
    .eq('price_points', 0)
    .maybeSingle<{ card: ErosCharacterCard }>()
  if (error) throw queryFailed(error)
  return data?.card ?? null
}
