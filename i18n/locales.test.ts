import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_LOCALE, LOCALES } from './locales'

// LOCALE.md §8: every locale has exactly the keys of zh, and each key carries the
// same {token}s and linked messages in every locale.

/** `surface.dotted.key → text` for one locale's messages. */
export function flatten(messages: object, prefix = ''): Map<string, string> {
  const out = new Map<string, string>()
  for (const [key, value] of Object.entries(messages)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') out.set(path, value)
    else for (const [p, text] of flatten(value, path)) out.set(p, text)
  }
  return out
}

/** The {token}s and linked messages (`@:key`, `@.lower:key`) in a message, sorted, each once. */
export function placeholders(text: string): string[] {
  return [...new Set(text.match(/\{[^{}]*\}|@(?:\.\w+)?:[\w.-]+/g) ?? [])].sort()
}

/** Every way `other` differs from `reference` in keys or placeholders; empty when they agree. */
export function mismatches(reference: Map<string, string>, other: Map<string, string>): string[] {
  const problems: string[] = []
  for (const [key, text] of reference) {
    if (!other.has(key)) problems.push(`missing ${key}`)
    else if (placeholders(text).join(' ') !== placeholders(other.get(key)!).join(' ')) problems.push(`placeholders differ at ${key}`)
  }
  for (const key of other.keys()) if (!reference.has(key)) problems.push(`extra ${key}`)
  return problems
}

describe('mismatches (samples that try to get past the gate)', () => {
  const m = (a: object, b: object) => mismatches(flatten(a), flatten(b))

  it('passes the same keys and placeholders in another order and wording', () => {
    expect(m({ a: { b: '{name} has {n} pts' } }, { a: { b: '{n} pts for {name}' } })).toEqual([])
  })
  it('catches a missing and an extra key', () => {
    expect(m({ a: 'x', b: 'y' }, { a: 'x', c: 'y' })).toEqual(['missing b', 'extra c'])
  })
  it('catches a leaf turned into a group of the same name', () => {
    expect(m({ a: 'x' }, { a: { b: 'x' } })).toEqual(['missing a', 'extra a.b'])
  })
  it('catches a dropped, renamed or translated token', () => {
    expect(m({ a: '{n} pts' }, { a: 'pts' })).toEqual(['placeholders differ at a'])
    expect(m({ a: '{n} pts' }, { a: '{count} pts' })).toEqual(['placeholders differ at a'])
    expect(m({ a: '答应 {name}' }, { a: '答应 {名字}' })).toEqual(['placeholders differ at a'])
  })
  it('catches a token only the target adds, and a dropped linked message', () => {
    expect(m({ a: 'pts' }, { a: '{n} pts' })).toEqual(['placeholders differ at a'])
    expect(m({ a: '@:market.title' }, { a: 'Market' })).toEqual(['placeholders differ at a'])
  })
})

const dir = join(import.meta.dirname, 'locales')

/** Each JSON file under i18n/locales/<code>/, keyed by its surface, flattened. */
function load(code: string): { surfaces: string[], keys: Map<string, string> } {
  const surfaces = readdirSync(join(dir, code)).filter(f => f.endsWith('.json')).sort()
  const messages = Object.fromEntries(surfaces.map(f =>
    [f.replace(/\.json$/, ''), JSON.parse(readFileSync(join(dir, code, f), 'utf8'))]))
  return { surfaces, keys: flatten(messages) }
}

describe('locale files (LOCALE.md §1 parity)', () => {
  const reference = load(DEFAULT_LOCALE)
  for (const { code } of LOCALES.filter(l => l.code !== DEFAULT_LOCALE)) {
    it(`${code} has the surfaces, keys and placeholders of ${DEFAULT_LOCALE}`, () => {
      const target = load(code)
      expect(target.surfaces).toEqual(reference.surfaces)
      expect(mismatches(reference.keys, target.keys)).toEqual([])
    })
  }
})
