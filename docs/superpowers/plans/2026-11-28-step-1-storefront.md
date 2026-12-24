# Step 1 — Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** market.eros3.ai serves a catalogue of character cards on the ported styles, with three free sample cards a visitor can download, deployed but not public.

**Architecture:** One Nuxt application. Pages read listings through the app's own server routes; the server alone talks to the market's database with a secret key, and never selects the card column for a public response. Cards are listed by a script the operator runs.

**Tech Stack:** bun 1.3 · Node ≥ 24.11 · Nuxt ^4.5 · Vue ^3.5 · Tailwind ^4.3 (`@tailwindcss/vite`) · `@nuxtjs/i18n` ^9 · `@nuxt/fonts` · `@supabase/supabase-js` ^2 · vitest ^5 + `@vue/test-utils` + happy-dom · Vercel · Supabase.

**Spec:** `docs/superpowers/specs/2026-11-28-eros-marketplace-design.md`. This plan covers step 1 of its section 8. Steps 2 and 3 get their own plans once the host app's designs exist; step 4 gets its own design.

**Private sources:** files copied from the host app are named here by id (S1–S14). The ids resolve in `docs/superpowers/plans/2026-11-28-step-1-storefront.sources.local.md`, which is git-ignored and exists only on the owner's machine. That file also holds the hygiene denylist command.

## Global Constraints

- Licence MIT. Commit messages in English, Conventional Commits.
- The repository never names a private repository or quotes its paths. Run the hygiene denylist command from the local sources file before every push; it must print nothing.
- A card's content appears in no client bundle and in no response except the free-card download route.
- Database: the market's own Supabase project, region `eu-central-2`. Row level security on, no grants to `anon` or `authenticated`; every access is server-side with the secret key.
- Vercel function regions: `fra1`, `hkg1`, `sin1`. No hop in Japan.
- No Docker and no local image builds, so no local Supabase: tests stub the database client.
- Every response carries `X-Robots-Tag: noindex, nofollow`. No `robots.txt` disallow: a crawler that cannot fetch a page never sees the header.
- Locales `zh` (default, unprefixed), `en`, `zh-hant`; strategy `prefix_except_default`; fallback `zh-hant → zh → en`, everything else `→ en`. Copy sources are `zh` and `en`.
- Font weights 500 / 600 / 700 / 800 only, per FONTS.md.
- Look and copy are the owner's to judge. No test judges how something looks or reads. Mechanical guards against banned values (raw colours, banned weights, copy gates) are allowed, as `AGENTS.md` describes them. Tasks 3, 8 and 10 stop for the owner where marked **Owner gate**.
- Paid external APIs (copy drafting, image generation) run one round, then stop for the owner.
- KISS: no admin page, no session, no orders or tickets tables, no sign-in or purchase button in this step.

## Review Focus

1. A draft or paid listing's card requested through the download route by slug → 404 with no card bytes. *(Task 6)*
2. A card whose `art_metadata` holds wrong-shaped or unknown keys (`age: "27"`, `quirks: "x"`, `foo: 1`) → accepted, as the engine ignores them; an unknown key in `data` or at the top level → rejected. *(Task 5)*
3. A CJK-heavy card under 65,536 characters but over 65,536 UTF-8 bytes → rejected. *(Task 5)*
4. A `zh-hant` visitor on a listing with only `zh` and `en` text → sees the `zh` text, never a blank or a key, and search matches the text shown. *(Tasks 6, 9)*
5. Search text with regex metacharacters, surrounding spaces, mixed case or CJK → no throw, matches name and tags. *(Task 9)*

## File Structure

```
package.json · bun.lock · nuxt.config.ts · tsconfig.json · vitest.config.ts · eslint.config.mjs
vercel.json · .env.example · .gitignore · LICENSE · README.md · README.zh.md
DESIGN.md · GRID.md · FONTS.md              ported from S1
AGENTS.md · CLAUDE.md · LOCALE.md · RELEASE.md · WRITER.md · .workflow.lock   from the workflow
docs/credits.md                             third-party credit (S13)
app/app.vue                                 shell, theme pre-paint, font head
app/assets/css/tailwind.css                 tokens + the utilities this app uses (S2)
app/components/SiteHeader.vue               wordmark + locale switch
app/components/ListingCard.vue · ListingGrid.vue · MarketToolbar.vue · PricePanel.vue
app/pages/index.vue · app/pages/c/[slug].vue
app/utils/filterListings.ts                 search / filter / sort, pure
shared/card.ts                              eros-character validator
shared/listing.ts                           listing types, public projection, locale pick, meta validator
server/utils/db.ts                          database client
server/utils/listings.ts                    the three queries
server/api/listings/index.get.ts · [slug].get.ts · [slug]/card.get.ts
supabase/migrations/0001_listings.sql
scripts/publish-listing.ts                  operator's listing script
scripts/download-cjk-fonts.mjs              CJK font supply (S6)
samples/{aria,kenji,miel}/card.json · listing.json · cover.webp · samples/README.md
i18n/i18n.config.ts · i18n/locales/{zh,en,zh-hant}/market.json
tests/route-rules.test.ts
```

Tests sit beside their source as `*.test.ts`.

---

### Task 1: Scaffold and toolchain

**Files:**
- Create: `package.json`, `nuxt.config.ts`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs`, `vercel.json`, `.env.example`, `LICENSE`, `README.md`, `app/app.vue`
- Modify: `.gitignore`
- Test: `tests/route-rules.test.ts`

**Interfaces:**
- Produces: scripts `dev`, `build`, `test` (`vitest run`), `typecheck` (`nuxt typecheck`), `lint` (`eslint .`). `runtimeConfig.supabaseUrl`, `runtimeConfig.supabaseSecretKey` (env `NUXT_SUPABASE_URL`, `NUXT_SUPABASE_SECRET_KEY`). Exported `LOCALE_PREFIXES = ['', '/en', '/zh-hant']` and `localeRules(path, rule)` from `nuxt.config.ts`, which returns the rule under each prefix.

- [ ] **Step 1: Write the failing test**

```ts
// tests/route-rules.test.ts
import config from '../nuxt.config'
import vercel from '../vercel.json'

it('every response is marked noindex', () => {
  expect(config.routeRules?.['/**']?.headers?.['X-Robots-Tag']).toBe('noindex, nofollow')
})
it('functions run in the three decided regions', () => {
  expect(vercel.regions).toEqual(['fra1', 'hkg1', 'sin1'])
})
it('the catalogue is cached under every locale prefix; the card download is not', () => {
  for (const p of ['', '/en', '/zh-hant']) {
    expect(config.routeRules?.[p || '/']?.swr).toBe(600)        // '/', '/en', '/zh-hant'
    expect(config.routeRules?.[`${p}/c/**`]?.swr).toBe(600)
  }
  expect(config.routeRules?.['/api/listings']?.swr).toBe(600)
  expect(config.routeRules?.['/api/listings/*/card']).toBeUndefined()
})
```

- [ ] **Step 2: Run it** — `bun run test` → FAIL, config missing.

- [ ] **Step 3: Write the scaffold**

`package.json`: `"packageManager": "bun@1.3.14"`, `"engines": { "node": ">=24.11.0" }`, `"license": "MIT"`, the dependencies in Tech Stack at those ranges, plus `typescript`, `eslint`, `@nuxt/eslint`. `vercel.json`: the three regions and the install command of S14. `nuxt.config.ts`: imports `defineNuxtConfig` from `nuxt/config` explicitly, so the test can import the file; modules `@nuxtjs/i18n`, `@nuxt/fonts`, `@nuxt/eslint`; the Tailwind vite plugin; the route rules the test names; `runtimeConfig` as above. `app/app.vue`: `<NuxtPage />` only. `.gitignore`: add `node_modules`, `.nuxt`, `.output`, `.env`, `.vercel`, `.DS_Store`. `.env.example`: the two variables, empty. `LICENSE`: MIT, `Copyright (c) 2026 etherfunlab`. `README.md`: one paragraph from spec section 1 and the scripts.

- [ ] **Step 4: Verify** — `bun install && bun run test && bun run typecheck && bun run lint` → all pass. `bun run dev`, then `curl -sI localhost:3000 | grep -i x-robots-tag` → `noindex, nofollow`.

- [ ] **Step 5: Commit** — `chore: scaffold nuxt app, toolchain and deploy config`

---

### Task 2: Design documents

**Files:**
- Create: `DESIGN.md`, `GRID.md`, `FONTS.md`, `docs/credits.md`

**Interfaces:**
- Produces: the three documents at the repository root, section numbers unchanged, so `DESIGN.md §N` and `FONTS.md §N` references written in later tasks resolve.

- [ ] **Step 1: Copy S1 whole** to the repository root.

- [ ] **Step 2: Remove what must not be public.** In all three: issue and pull-request numbers; dates attached to headings and rules; names of private repositories; paths into the host app's source tree that do not exist in this repository. Where a rule cites such a path as its example, keep the rule and name the kind of surface instead ("the chat header", "the settings sub-page"). Paths that will exist here (`app/assets/css/tailwind.css`, `nuxt.config.ts`) stay. Section numbers are anchors and are never renumbered; a section whose whole subject is absent from this app (back-office, landing page) stays as written, since the documents are published as the design rules themselves.

- [ ] **Step 3: Write `docs/credits.md`** from S13, keeping only the patterns this app uses (listing card layout, toolbar filter pills, badge pills).

- [ ] **Step 4: Verify** — the hygiene denylist command prints nothing; `git grep -n -E '20[0-9]{2}-[0-9]{2}-[0-9]{2}' -- DESIGN.md GRID.md FONTS.md` prints nothing; every hit of `git grep -n -E '#[0-9]{2,5}\b' -- DESIGN.md GRID.md FONTS.md` is a colour value, none an issue number; `grep -c '^## ' DESIGN.md` equals the same count on S1's DESIGN.md.

- [ ] **Step 5: Commit** — `docs: publish the design, grid and font rules`

---

### Task 3: Workflow adoption — **Owner gate**

**Files:**
- Create: `AGENTS.md`, `CLAUDE.md`, `LOCALE.md`, `RELEASE.md`, `WRITER.md`, `.workflow.lock`, and whatever the chosen modules install

**Interfaces:**
- Consumes: Task 1's script names (the `Frontend` section of AGENTS.md lists build and verification commands); Task 2's three documents, already in place, so the procedure keeps them.
- Produces: `WRITER.md`, which names who drafts interface copy and how; Task 8 follows it.

- [ ] **Step 1: Follow `ADOPT.md`** of `https://github.com/etherfunlab/workflow` from its HEAD, as a **new project**, templates `base` and `frontend`. Its section 2 asks the owner which modules, which language, where skills go and which optional hooks; its section 3 shows the change list and waits for a yes. Ask and wait as it says.

- [ ] **Step 2: Fill the `TODO:` blanks the spec has already decided**, and no others. In `LOCALE.md`: locales, default, sources and fallback chain from Global Constraints. In `AGENTS.md`: the commands from Task 1. Every other blank stays `TODO:` and is counted in the report.

- [ ] **Step 3: Verify** — `.workflow.lock` exists and lists `templates/base` and `templates/frontend`; `DESIGN.md`, `GRID.md`, `FONTS.md` are byte-identical to Task 2's commit (`git diff --stat HEAD -- DESIGN.md GRID.md FONTS.md` is empty); hygiene command prints nothing.

- [ ] **Step 4: Commit** — `chore: adopt etherfunlab/workflow`

---

### Task 4: Tokens, utilities, fonts, theme

**Files:**
- Create: `app/assets/css/tailwind.css`, `scripts/download-cjk-fonts.mjs`
- Modify: `nuxt.config.ts` (css entry, `fonts` block, `postinstall`), `app/app.vue` (theme pre-paint, font head), `package.json` (`fonts:cjk` script)

**Interfaces:**
- Produces: utilities `glass-card`, `pill`, `pill-active`, `btn-primary`, `btn-secondary`; colour tokens `ink`, `ink-muted`, `brand-primary`, `brand-secondary`, `brand-accent`, `hairline`; `shadow-soft`, `shadow-glow`; radius `4xl`; the `dark` variant, driven by class `theme-dark` on `<html>`.

- [ ] **Step 1: Port the stylesheet from S2.** Copy whole: the imports and `@source` lines that apply, the `dark` custom variant, the `@theme` block, the `:root` block and the dark-theme token block. The token blocks are the contract DESIGN.md §4 describes, so they are not thinned. Copy only these utilities and the rules they depend on: the five named above, the base layer, and the `.glass-card` theme rules. Leave out the `plain` variant and its tokens: this app has light and dark only.

- [ ] **Step 2: Port the font supply from S6** as FONTS.md §3 describes it: the `fonts` block (Inter 500–800), the CJK `@font-face` supply and its download script, the font `useHead`. Drop families this app does not use.

- [ ] **Step 3: Theme.** From S7 take only the pre-paint idea: an inline head script that adds `theme-dark` to `<html>` when `prefers-color-scheme: dark` matches. No stored preference and no switcher.

- [ ] **Step 4: Verify** — `bun run build` succeeds; `bun run dev` and a page with one `<div class="glass-card p-8">` shows the glass surface in both system themes (builder looks; the owner judges in Task 8).

- [ ] **Step 5: Commit** — `feat: port design tokens, utilities and font supply`

---

### Task 5: Card validator

**Files:**
- Create: `shared/card.ts`
- Test: `shared/card.test.ts`

**Interfaces:**
- Produces:

```ts
export interface ErosCharacterCard {
  spec: 'eros-character'
  spec_version: '1' | '1.1'
  data: { name: string; system_prompt: string; tip_personality?: string | null; art_metadata?: Record<string, unknown> }
}
export const CARD_MAX_BYTES = 65536
export type CardResult = { ok: true; card: ErosCharacterCard } | { ok: false; error: string }
export function validateCard(input: unknown): CardResult
```

Rules, from the engine's `docs/eros-character/eros-character-v1.1.md`: `spec` is `"eros-character"`; `spec_version` is `"1"` or `"1.1"`; `data.name` and `data.system_prompt` are non-blank strings; `tip_personality` is a string, null or absent; `art_metadata` is an object or absent and its contents are not inspected; any other key at the top level or in `data` is rejected; `JSON.stringify(input)` encoded as UTF-8 is at most `CARD_MAX_BYTES`.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run** — `bun run test shared/card.test.ts` → FAIL, module missing.
- [ ] **Step 3: Implement `validateCard`** in `shared/card.ts`. Each error names the rule that failed.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** — `feat: validate eros-character cards`

---

### Task 6: Listings — schema, projection, queries, routes

**Files:**
- Create: `supabase/migrations/0001_listings.sql`, `shared/listing.ts`, `server/utils/db.ts`, `server/utils/listings.ts`, `server/api/listings/index.get.ts`, `server/api/listings/[slug].get.ts`, `server/api/listings/[slug]/card.get.ts`
- Test: `shared/listing.test.ts`, `server/api/listings/listings.test.ts`

**Interfaces:**
- Consumes: `ErosCharacterCard` (Task 5); `runtimeConfig.supabaseUrl`, `supabaseSecretKey` (Task 1).
- Produces:

```ts
// shared/listing.ts
export type Locale = 'zh' | 'en' | 'zh-hant'
export type Accent = 'pink' | 'cyan' | 'violet'
export type Localized<T> = { zh: T; en: T; 'zh-hant'?: T }
export interface PublicListingRow {           // what the public queries select: every column except `card`
  slug: string; name: string                  // name = card->data->>name
  tagline: Localized<string>; description: Localized<string>; tags: Localized<string[]>
  cover_path: string; accent: Accent; nsfw: boolean; price_points: number; published_at: string
}
export interface PublicListing {
  slug: string; name: string
  tagline: Localized<string>; description: Localized<string>; tags: Localized<string[]>
  coverUrl: string; accent: Accent; nsfw: boolean; pricePoints: number; publishedAt: string
}
export function toPublicListing(row: PublicListingRow, supabaseUrl: string): PublicListing
export function pickLocalized<T>(value: Localized<T>, locale: Locale): T   // zh-hant → zh-hant ?? zh; zh → zh; en → en

// server/utils/listings.ts
export function listPublished(): Promise<PublicListingRow[]>               // published_at not null, newest first
export function getPublished(slug: string): Promise<PublicListingRow | null>
export function getFreeCard(slug: string): Promise<ErosCharacterCard | null>  // published and price_points = 0, else null
```

Routes: `GET /api/listings` → `PublicListing[]`; `GET /api/listings/:slug` → `PublicListing`, 404 when absent or draft; `GET /api/listings/:slug/card` → the card as JSON with `Content-Disposition: attachment; filename="<slug>.eros-character.json"`, 404 when absent, draft or paid.

`coverUrl` is `<supabaseUrl>/storage/v1/object/public/covers/<cover_path>`.

Table `public.listings`: `id uuid primary key default gen_random_uuid()`, `slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$')`, `card jsonb not null`, `tagline jsonb not null`, `description jsonb not null`, `tags jsonb not null`, `cover_path text not null`, `accent text not null check (accent in ('pink','cyan','violet'))`, `nsfw boolean not null default false`, `price_points integer not null check (price_points >= 0)`, `published_at timestamptz`, `created_at timestamptz not null default now()`. Row level security enabled; `revoke all … from anon, authenticated`. The migration also creates the public storage bucket `covers`.

- [ ] **Step 1: Write the failing tests**

```ts
// shared/listing.test.ts
const row: PublicListingRow = {
  slug: 'aria', name: 'Aria',
  tagline: { zh: '温柔而克制', en: 'Warm but reserved' },
  description: { zh: '简介', en: 'About' },
  tags: { zh: ['温柔'], en: ['warm'] },
  cover_path: 'aria.webp', accent: 'pink', nsfw: false, price_points: 0,
  published_at: '2026-11-28T00:00:00Z',
}
it('projects exactly the public fields', () => {
  expect(Object.keys(toPublicListing(row, 'https://x.supabase.co')).sort()).toEqual(
    ['accent', 'coverUrl', 'description', 'name', 'nsfw', 'pricePoints', 'publishedAt', 'slug', 'tagline', 'tags'])
})
it('builds the cover url from the public bucket', () => {
  expect(toPublicListing(row, 'https://x.supabase.co').coverUrl)
    .toBe('https://x.supabase.co/storage/v1/object/public/covers/aria.webp')
})
it('zh-hant falls back to zh, and uses its own text when present', () => {
  expect(pickLocalized(row.tagline, 'zh-hant')).toBe('温柔而克制')
  expect(pickLocalized({ ...row.tagline, 'zh-hant': '溫柔而克制' }, 'zh-hant')).toBe('溫柔而克制')
  expect(pickLocalized(row.tags, 'en')).toEqual(['warm'])
})
```

```ts
// server/api/listings/listings.test.ts — vi.mock('~~/server/utils/listings')
it('GET /api/listings returns projected listings with no card content', async () => {
  // listPublished → [row]; the handler's result, serialised, contains neither "card" nor "system_prompt"
})
it('GET /api/listings/:slug is 404 for an unknown or draft slug', async () => {
  // getPublished → null; handler throws an error with statusCode 404
})
it('GET /api/listings/:slug/card returns the card as an attachment for a free listing', async () => {
  // getFreeCard → card; body equals the card; Content-Disposition is attachment; filename="aria.eros-character.json"
})
it('GET /api/listings/:slug/card is 404 for a paid or draft listing and sends no card bytes', async () => {
  // getFreeCard → null; statusCode 404; no body
})
it('the public queries never select the card column', () => {
  // read server/utils/listings.ts as text: listPublished and getPublished pass a select string
  // that names columns explicitly and contains "name:card->data->>name" and no other "card"
})
```

- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Write the migration, `shared/listing.ts`, the database client, the three queries and the three routes.** `getFreeCard` puts both conditions (`published_at` not null, `price_points = 0`) in the query, so a paid card never leaves the database.
- [ ] **Step 4: Run** — `bun run test && bun run typecheck` → PASS.
- [ ] **Step 5: Commit** — `feat: listings schema, public projection and routes`

---

### Task 7: Listing script and sample listings

**Files:**
- Create: `scripts/publish-listing.ts`, `samples/{aria,kenji,miel}/{card.json,listing.json,cover.webp}`, `samples/README.md`
- Modify: `shared/listing.ts` (meta validator), `package.json` (`"publish-listing": "bun scripts/publish-listing.ts"`)
- Test: `shared/listing.test.ts`, `samples/samples.test.ts`

**Interfaces:**
- Consumes: `validateCard` (Task 5); `Localized`, `Accent` (Task 6).
- Produces:

```ts
export interface ListingMeta {
  slug: string; tagline: Localized<string>; description: Localized<string>; tags: Localized<string[]>
  accent: Accent; nsfw: boolean; price_points: number; publish: boolean
}
export type MetaResult = { ok: true; meta: ListingMeta } | { ok: false; error: string }
export function validateListingMeta(input: unknown): MetaResult
```

`bun run publish-listing <dir>` reads `<dir>/card.json`, `<dir>/listing.json`, `<dir>/cover.webp`; stops with the validator's error on either file; uploads the cover to bucket `covers` as `<slug>.webp`, replacing; upserts the row on `slug`; sets `published_at` to now when `publish` is true and it was null, and to null when `publish` is false. Reads `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_SECRET_KEY` from the environment.

- [ ] **Step 1: Write the failing tests**

```ts
// shared/listing.test.ts
const meta = () => ({ slug: 'aria', tagline: { zh: 'a', en: 'a' }, description: { zh: 'b', en: 'b' },
  tags: { zh: ['c'], en: ['c'] }, accent: 'pink', nsfw: false, price_points: 0, publish: true })
it('accepts a complete listing meta', () => expect(validateListingMeta(meta()).ok).toBe(true))
it.each([
  ['uppercase slug', { ...meta(), slug: 'Aria' }],
  ['missing en tagline', { ...meta(), tagline: { zh: 'a' } }],
  ['blank zh description', { ...meta(), description: { zh: ' ', en: 'b' } }],
  ['unknown accent', { ...meta(), accent: 'green' }],
  ['negative price', { ...meta(), price_points: -1 }],
  ['fractional price', { ...meta(), price_points: 1.5 }],
  ['nsfw not boolean', { ...meta(), nsfw: 'yes' }],
])('rejects %s', (_, input) => expect(validateListingMeta(input).ok).toBe(false))

// samples/samples.test.ts
it.each(['aria', 'kenji', 'miel'])('sample %s is a valid free listing', (slug) => {
  // card.json passes validateCard; listing.json passes validateListingMeta; meta.slug === slug;
  // meta.price_points === 0; cover.webp exists
})
it('Kenji and Miel are adult listings, Aria is not', () => {
  // nsfw: aria false, kenji true, miel true
})
```

- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement `validateListingMeta` and the script.**
- [ ] **Step 4: Build the three samples.** `card.json`: convert `examples/personas/{aria,kenji,miel}.toml` of `etherfunlab/eros-engine` field for field, as its card document describes (top-level keys into `data`, `[art_metadata]` into `data.art_metadata`, `spec_version` `"1.1"`). `listing.json`: tagline, description and tags in `zh`, `en` and `zh-hant` from S9; accents from S11; `price_points` 0; `publish` true; `nsfw` as the test says. `cover.webp`: S10. `samples/README.md`: the cards and their text are etherfunlab's own and released here under MIT by their author; the cover images are not covered by the MIT licence and may not be reused.
- [ ] **Step 5: Run** — `bun run test` → PASS. The script itself is exercised against the real database in Task 10.
- [ ] **Step 6: Commit** — `feat: listing script and three sample listings`

---

### Task 8: Look and copy — **Owner gate**

**Files:**
- Create: `i18n/i18n.config.ts`, `i18n/locales/{zh,en,zh-hant}/market.json`
- Modify: `nuxt.config.ts` (`i18n` block)

**Interfaces:**
- Consumes: the tokens and utilities (Task 4); `WRITER.md` (Task 3).
- Produces: the approved layout that Task 9 builds, and these i18n keys, all under `market.`:
  `title`, `subtitle`, `toolbar.all`, `toolbar.recent`, `toolbar.search_placeholder`, `toolbar.sort_recent`, `toolbar.sort_price_asc`, `toolbar.sort_price_desc`, `empty`, `card.free`, `card.points` (`{n}`), `card.nsfw`, `detail.about_heading`, `detail.price_label`, `detail.download`, `detail.nsfw_notice`, `detail.byoc_heading`, `detail.byoc_limits`, `seo.index_title`, `seo.index_description`, `seo.detail_title` (`{name}`), `seo.detail_description` (`{name}`).

- [ ] **Step 1: Mock the adapted look as a live page** and publish it as an artifact for the owner. It is drawn in CSS with the real tokens from Task 4, switchable between light and dark, and shows the three sample listings. It carries about three variants side by side for each thing that is new relative to S3 and S4: where the adult badge sits now that the edition badge is gone; the price row for a free card and for a points price; and how the detail page states what BYOC does not cover. Everything the legacy pages already decided (grid columns, card proportions, cover on gradient, toolbar, two-column detail, price panel surface) is kept as it is and shown once.

- [ ] **Step 2: Stop.** The owner picks. Apply the picks to the mock, republish, and wait for the owner's yes on the result.

- [ ] **Step 3: Set up i18n** as S12 does, with the values in Global Constraints: `baseUrl: 'https://market.eros3.ai'`, lazy locale files under `i18n/locales`. Browser-language detection is off and there is no locale cookie: the root is cached at the edge and cannot vary by visitor, so `/` always renders `zh`.

- [ ] **Step 4: Copy.** Keys whose meaning is unchanged take their `zh`, `en` and `zh-hant` text from S8: the six `toolbar.*` keys, `empty`, `detail.about_heading`. Every other key is new: draft it the way `WRITER.md` says, one round; the agent picks one per key by `LOCALE.md`. Steps 3 and 4 run before Step 1, so the mock shows the chosen copy and the owner can send any of it back there. `detail.byoc_limits` states that a card opened through BYOC has no voice, group chat, life events or dates. `detail.nsfw_notice` states that the buyer's eros3.ai account must allow adult content.

- [ ] **Step 5: Verify** — the three locale files have identical key sets (`bun -e` one-liner comparing flattened keys, or the gate `LOCALE.md` installs); hygiene command prints nothing.

- [ ] **Step 6: Commit** — `feat: i18n setup and interface copy`

---

### Task 9: Pages and components

**Files:**
- Create: `app/utils/filterListings.ts`, `app/components/{SiteHeader,ListingCard,ListingGrid,MarketToolbar,PricePanel}.vue`, `app/pages/index.vue`, `app/pages/c/[slug].vue`
- Modify: `app/app.vue`
- Test: `app/utils/filterListings.test.ts`, `app/components/ListingCard.test.ts`, `app/components/PricePanel.test.ts`

**Interfaces:**
- Consumes: `PublicListing`, `Locale`, `pickLocalized` (Task 6); the routes (Task 6); the utilities (Task 4); the keys and the approved layout (Task 8).
- Produces:

```ts
export type MarketFilter = 'all' | 'recent'
export type MarketSort = 'recent' | 'price_asc' | 'price_desc'
export const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000
export function filterListings(listings: PublicListing[], opts: {
  search: string; filter: MarketFilter; sort: MarketSort; locale: Locale; now: number
}): PublicListing[]
```

`search` is trimmed and lower-cased and matched as a plain substring against the name and against the tags in the visitor's locale. `recent` keeps listings published within `RECENT_WINDOW_MS` of `now`. The input array is not mutated.

Components: `ListingCard` (`listing: PublicListing`) links to `/c/<slug>`; `ListingGrid` (`listings`) shows the grid or the empty state; `MarketToolbar` (`filter`, `sort`, `search` with `update:*` emits); `PricePanel` (`listing: PublicListing`). Accent to gradient is the map in S5.

- [ ] **Step 1: Write the failing tests**

```ts
// app/utils/filterListings.test.ts
const NOW = Date.parse('2026-12-01T00:00:00Z')
const mk = (slug: string, name: string, pricePoints: number, publishedAt: string, zhTags: string[], enTags: string[]) =>
  ({ slug, name, pricePoints, publishedAt, tags: { zh: zhTags, en: enTags } }) as PublicListing
const all = [
  mk('aria', 'Aria', 0, '2026-11-30T00:00:00Z', ['温柔'], ['warm']),
  mk('kenji', 'Kenji', 120, '2026-11-10T00:00:00Z', ['沉稳'], ['steady']),
  mk('miel', 'Miel (C++)', 60, '2026-11-29T00:00:00Z', ['活泼'], ['playful']),
]
const run = (o: Partial<Parameters<typeof filterListings>[1]>) =>
  filterListings(all, { search: '', filter: 'all', sort: 'recent', locale: 'en', now: NOW, ...o }).map(l => l.slug)

it('sorts by newest, and by price both ways', () => {
  expect(run({})).toEqual(['aria', 'miel', 'kenji'])
  expect(run({ sort: 'price_asc' })).toEqual(['aria', 'miel', 'kenji'])
  expect(run({ sort: 'price_desc' })).toEqual(['kenji', 'miel', 'aria'])
})
it('recent keeps the last seven days', () => expect(run({ filter: 'recent' })).toEqual(['aria', 'miel']))
it('search ignores case and surrounding spaces, on name and tags', () => {
  expect(run({ search: '  ARIA ' })).toEqual(['aria'])
  expect(run({ search: 'steady' })).toEqual(['kenji'])
})
it('search treats regex characters as text', () => {
  expect(run({ search: '(C++)' })).toEqual(['miel'])
  expect(() => run({ search: '[' })).not.toThrow()
})
it('search matches the tags of the locale shown, with zh-hant falling back to zh', () => {
  expect(run({ search: '温柔', locale: 'zh-hant' })).toEqual(['aria'])
  expect(run({ search: '温柔', locale: 'en' })).toEqual([])
})
it('does not mutate its input', () => { run({ sort: 'price_desc' }); expect(all[0].slug).toBe('aria') })
```

```ts
// app/components/ListingCard.test.ts
it('shows the name and the tagline in the current locale, and links to the detail page')
it('shows the adult badge only when the listing is nsfw')
it('still shows the name when the cover fails to load')   // trigger the img error event; name text remains

// app/components/PricePanel.test.ts
it('a free listing offers a download link to /api/listings/<slug>/card')
it('a paid listing shows its price and offers no button and no link')
it('an adult listing shows the notice; a non-adult one does not')
```

- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement `filterListings`, then the components and pages to the layout approved in Task 8.** `index.vue` fetches `/api/listings` and feeds the toolbar state through `filterListings`. `c/[slug].vue` fetches `/api/listings/<slug>` and raises a 404 error when the route does. Both set title and description from the `seo.*` keys. Font weights follow FONTS.md §1 by role. The only script-side text is i18n keys.
- [ ] **Step 4: Run** — `bun run test && bun run typecheck && bun run lint && bun run build` → PASS.
- [ ] **Step 5: Commit** — `feat: catalogue and listing pages`

---

### Task 9b: Bring the design rules, tokens and font supply up to the host's current version

The owner's instruction after Task 9: DESIGN.md, GRID.md and FONTS.md follow the host app's latest version. The documents describe tokens and a font supply, so those follow too.

**Files:**
- Modify: `DESIGN.md`, `GRID.md`, `FONTS.md`, `docs/credits.md`, `app/assets/css/tailwind.css`, `nuxt.config.ts`, `app/app.vue`, `scripts/download-cjk-fonts.mjs`, `public/css/cjk/`, `package.json` if the supply's scripts change
- Create: whatever the current font supply needs at the path FONTS.md names

**Interfaces:**
- Consumes: the utilities and classes Task 9's pages use; the owner's look decisions from Task 8 (dark forms, `btn-primary` at 700, page titles at 600).
- Produces: the same utilities and token names for the pages; nothing a page imports changes name.

- [ ] **Step 1: Documents.** Re-port the three documents from S1 at its current version under Task 2's rules. Carry the earlier edits forward with a three-way merge (base: the S1 version Task 2 copied; ours: this repository's copy; theirs: S1 now), and resolve conflicts by those rules. A sentence that points at something only the host has (a README section, a rule-file section, the other repository) is made true here with the smallest edit.
- [ ] **Step 2: Tokens.** Re-sync the `@theme`, `:root` and dark token blocks from S2 at its current version, keeping this app's omissions (no `plain` variant). Re-sync the utilities this app uses if S2 changed them, except where an owner decision overrides. List every token whose value changed.
- [ ] **Step 3: Font supply.** Re-port it from S6 at its current version so that it does what FONTS.md §3 now says, for the locales `zh`, `en`, `zh-hant` only.
- [ ] **Step 4: Verify** — `bun run test && bun run typecheck && bun run lint && bun run build`; the section counts of the three documents equal S1's; the hygiene and PCRE checks print nothing new; the pages still render with sample data in both themes and all three locales.
- [ ] **Step 5: Commit** — `docs: refresh the design, grid and font rules`, then `feat: resync design tokens and font supply`.

---

### Task 10: Provision, deploy, hand over — **Owner gate at each step**

Every step here acts outside this machine or costs money. Before each, say what it will do and wait for the owner's yes.

**Files:**
- Modify: `README.md`; Create: `README.zh.md`

- [ ] **Step 1: GitHub.** Run the hygiene command (prints nothing), then `gh repo create etherfunlab/eros-marketplace --public --source . --remote origin` and push the working branch.
- [ ] **Step 2: Database.** `supabase projects create eros-marketplace --region eu-central-2` under the owner's organisation; `supabase link`; `supabase db push`. Confirm with `supabase db query --remote --read-only "select count(*) from public.listings"` → `0`.
- [ ] **Step 3: Sample listings.** With the project's URL and secret key in `.env`: `bun run publish-listing samples/aria`, then `kenji`, then `miel`. Confirm the count is `3`.
- [ ] **Step 4: Vercel.** Create the project from the GitHub repository, set `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_SECRET_KEY`, deploy. The owner points `market.eros3.ai` at it.
- [ ] **Step 5: Check the live site.**
  - `curl -sI https://market.eros3.ai/ | grep -i x-robots-tag` → `noindex, nofollow`
  - `curl -s https://market.eros3.ai/api/listings | grep -c system_prompt` → `0`
  - `curl -s https://market.eros3.ai/api/listings/aria/card | head -c 40` → begins `{"spec":"eros-character"`
  - `curl -s -o /dev/null -w '%{http_code}' https://market.eros3.ai/api/listings/nope/card` → `404`
  - The owner opens `/`, `/c/aria`, `/en/c/kenji` in light and dark.
- [ ] **Step 6: README.** In English and Chinese: what the market is, how to run it (environment variables, migration, listing a card, the samples), how it connects to eros3.ai (spec section 5, in two paragraphs), licence and the image notice.
- [ ] **Step 7: Hand over.** Propose the edit to the parent rules file that adds this repository to the tree and retires the line about the legacy pages; comment on the host app's tracking issue that the styles have been taken. Both are named in the local sources file.
- [ ] **Step 8: Commit and merge** — `docs: readme`.
