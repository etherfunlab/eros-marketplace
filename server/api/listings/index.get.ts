import { defineEventHandler } from 'h3'
import { toPublicListing } from '~~/shared/listing'
import { listPublished } from '~~/server/utils/listings'

export default defineEventHandler(async () => {
  const { supabaseUrl } = useRuntimeConfig()
  return (await listPublished()).map(row => toPublicListing(row, supabaseUrl))
})
