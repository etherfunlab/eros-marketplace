import { createError, defineEventHandler, getRouterParam } from 'h3'
import { toPublicListing } from '~~/shared/listing'
import { getPublished } from '~~/server/utils/listings'

export default defineEventHandler(async (event) => {
  const row = await getPublished(getRouterParam(event, 'slug') ?? '')
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return toPublicListing(row, useRuntimeConfig().supabaseUrl)
})
