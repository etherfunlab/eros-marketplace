// The eros-character card format, v1 and v1.1: the engine's docs/eros-character/eros-character-v1.1.md.

export interface ErosCharacterCard {
  spec: 'eros-character'
  spec_version: '1' | '1.1'
  data: { name: string; system_prompt: string; tip_personality?: string | null; art_metadata?: Record<string, unknown> }
}

export const CARD_MAX_BYTES = 65536

export type CardResult = { ok: true; card: ErosCharacterCard } | { ok: false; error: string }

const TOP_LEVEL_KEYS = ['spec', 'spec_version', 'data']
const DATA_KEYS = ['name', 'system_prompt', 'tip_personality', 'art_metadata']

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isNonBlank = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

const fail = (error: string): CardResult => ({ ok: false, error })

export function validateCard(input: unknown): CardResult {
  if (!isObject(input)) return fail('card must be a JSON object')
  const extraKey = Object.keys(input).find(key => !TOP_LEVEL_KEYS.includes(key))
  if (extraKey !== undefined) return fail(`unknown top-level key "${extraKey}"`)
  if (input.spec !== 'eros-character') return fail('spec must be "eros-character"')
  if (input.spec_version !== '1' && input.spec_version !== '1.1') return fail('spec_version must be "1" or "1.1"')

  const { data } = input
  if (!isObject(data)) return fail('data must be an object')
  const extraDataKey = Object.keys(data).find(key => !DATA_KEYS.includes(key))
  if (extraDataKey !== undefined) return fail(`unknown key "${extraDataKey}" in data`)
  if (!isNonBlank(data.name)) return fail('data.name must be a non-blank string')
  if (!isNonBlank(data.system_prompt)) return fail('data.system_prompt must be a non-blank string')
  const tip = data.tip_personality
  if (tip !== undefined && tip !== null && typeof tip !== 'string') return fail('data.tip_personality must be a string or null')
  if (data.art_metadata !== undefined && !isObject(data.art_metadata)) return fail('data.art_metadata must be an object')

  if (new TextEncoder().encode(JSON.stringify(input)).length > CARD_MAX_BYTES) {
    return fail(`card must be at most ${CARD_MAX_BYTES} bytes of UTF-8`)
  }
  return { ok: true, card: input as unknown as ErosCharacterCard }
}
