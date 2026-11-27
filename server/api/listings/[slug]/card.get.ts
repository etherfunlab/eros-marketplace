import { createError, defineEventHandler, getRouterParam, setHeader } from 'h3'
import { getFreeCard } from '~~/server/utils/listings'

// The slug becomes part of a header value, so only the characters the table allows get through.
const SLUG = /^[a-z0-9][a-z0-9-]*$/

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const card = SLUG.test(slug) ? await getFreeCard(slug) : null
  if (!card) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="${slug}.eros-character.json"`)
  return JSON.stringify(card)
})
