import { CARD_MAX_BYTES, validateCard } from './card'

const base = () => ({ spec: 'eros-character', spec_version: '1.1', data: { name: 'Aria', system_prompt: 'You are Aria.' } })

it('accepts a minimal card, and version "1"', () => {
  expect(validateCard(base()).ok).toBe(true)
  expect(validateCard({ ...base(), spec_version: '1' }).ok).toBe(true)
})
it.each([
  ['wrong spec', { ...base(), spec: 'chara_card_v2' }],
  ['unknown version', { ...base(), spec_version: '2' }],
  ['blank name', { ...base(), data: { ...base().data, name: '  ' } }],
  ['blank prompt', { ...base(), data: { ...base().data, system_prompt: '' } }],
  ['unknown top-level key', { ...base(), extra: 1 }],
  ['unknown data key', { ...base(), data: { ...base().data, avatar: 'x' } }],
  ['art_metadata not an object', { ...base(), data: { ...base().data, art_metadata: [] } }],
  ['not an object', 'a string'],
  ['null', null],
  ['an array', []],
  ['missing data', { spec: 'eros-character', spec_version: '1.1' }],
  ['data not an object', { ...base(), data: 'Aria' }],
  ['name not a string', { ...base(), data: { ...base().data, name: 7 } }],
  ['missing prompt', { ...base(), data: { name: 'Aria' } }],
  ['tip_personality not a string', { ...base(), data: { ...base().data, tip_personality: 3 } }],
  ['art_metadata null', { ...base(), data: { ...base().data, art_metadata: null } }],
])('rejects %s', (_, input) => {
  const r = validateCard(input)
  expect(r.ok).toBe(false)
  if (!r.ok) expect(r.error).not.toBe('')
})
it('does not inspect art_metadata contents', () => {
  const card = { ...base(), data: { ...base().data, art_metadata: { age: '27', quirks: 'x', foo: 1 } } }
  expect(validateCard(card).ok).toBe(true)
})
it('accepts null and absent tip_personality', () => {
  expect(validateCard({ ...base(), data: { ...base().data, tip_personality: null } }).ok).toBe(true)
})
it('measures the limit in UTF-8 bytes, not characters', () => {
  const cjk = { ...base(), data: { ...base().data, system_prompt: '愛'.repeat(22000) } } // 22,000 chars, 66,000 bytes
  expect(validateCard(cjk).ok).toBe(false)
  const ascii = { ...base(), data: { ...base().data, system_prompt: 'a'.repeat(22000) } }
  expect(validateCard(ascii).ok).toBe(true)
})
it('accepts a card of exactly CARD_MAX_BYTES and rejects one byte more', () => {
  const sized = (promptLength: number) => ({ ...base(), data: { ...base().data, system_prompt: 'a'.repeat(promptLength) } })
  const overhead = new TextEncoder().encode(JSON.stringify(sized(0))).length
  expect(validateCard(sized(CARD_MAX_BYTES - overhead)).ok).toBe(true)
  expect(validateCard(sized(CARD_MAX_BYTES - overhead + 1)).ok).toBe(false)
})
it('names the offending key and leaves card content out of the error', () => {
  const r = validateCard({ ...base(), data: { ...base().data, system_prompt: 'secret words', avatar: 'x' } })
  expect(r).toEqual({ ok: false, error: expect.stringContaining('avatar') })
  if (!r.ok) expect(r.error).not.toContain('secret words')
})
it('returns the input itself as the card', () => {
  const card = { ...base(), data: { ...base().data, art_metadata: { age: 27 } } }
  const r = validateCard(card)
  expect(r.ok && r.card).toBe(card)
})
