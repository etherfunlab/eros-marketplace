// Lists one card on the market: `bun run publish-listing <directory>`.
// The directory holds card.json, listing.json and cover.webp (see samples/).
// Needs NUXT_SUPABASE_URL and NUXT_SUPABASE_SECRET_KEY in the environment or in .env.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { validateCard } from '../shared/card'
import { validateListingMeta } from '../shared/listing'

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  }
  catch (error) {
    throw new Error(`${path}: ${(error as Error).message}`, { cause: error })
  }
}

try {
  const dir = process.argv[2]
  if (!dir) throw new Error('usage: bun run publish-listing <listing directory>')
  const url = process.env.NUXT_SUPABASE_URL
  const key = process.env.NUXT_SUPABASE_SECRET_KEY
  if (!url) throw new Error('NUXT_SUPABASE_URL is not set')
  if (!key) throw new Error('NUXT_SUPABASE_SECRET_KEY is not set')

  const cardPath = join(dir, 'card.json')
  const card = validateCard(readJson(cardPath))
  if (!card.ok) throw new Error(`${cardPath}: ${card.error}`)
  const metaPath = join(dir, 'listing.json')
  const result = validateListingMeta(readJson(metaPath))
  if (!result.ok) throw new Error(`${metaPath}: ${result.error}`)
  const { meta } = result
  const cover = readFileSync(join(dir, 'cover.webp'))

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const coverPath = `${meta.slug}.webp`
  const upload = await db.storage.from('covers').upload(coverPath, cover, { upsert: true, contentType: 'image/webp' })
  if (upload.error) throw new Error(`cover upload: ${upload.error.message}`)

  const existing = await db.from('listings').select('published_at').eq('slug', meta.slug).maybeSingle()
  if (existing.error) throw new Error(`reading ${meta.slug}: ${existing.error.message}`)
  const publishedAt = meta.publish ? (existing.data?.published_at ?? new Date().toISOString()) : null

  const { error } = await db.from('listings').upsert({
    slug: meta.slug,
    card: card.card,
    tagline: meta.tagline,
    description: meta.description,
    tags: meta.tags,
    cover_path: coverPath,
    accent: meta.accent,
    nsfw: meta.nsfw,
    price_points: meta.price_points,
    published_at: publishedAt,
  }, { onConflict: 'slug' })
  if (error) throw new Error(`saving ${meta.slug}: ${error.message}`)

  const outcome = meta.publish ? 'published' : existing.data?.published_at ? 'saved and unpublished' : 'saved, not published'
  console.log(`${meta.slug}: ${outcome}`)
}
catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
