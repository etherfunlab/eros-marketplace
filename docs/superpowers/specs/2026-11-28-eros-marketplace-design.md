# eros-marketplace — Design

- **Date:** 2026-11-28
- **Status:** Draft — awaiting owner approval
- **Type:** New project. Public repository `etherfunlab/eros-marketplace`, MIT.
- **Owner:** enriquephl (sole dev)
- **Site:** `market.eros3.ai`

## 1. Intent

A reference third-party character card market for the Eros ecosystem. A visitor
browses character cards, signs in with their eros3.ai account, buys a card with
Eros Points, and opens it in eros3.ai as a bring-your-own-character (BYOC)
companion.

The deliverable a buyer receives is one
[`eros-character`](https://github.com/etherfunlab/eros-engine/blob/main/docs/eros-character-v1.1.md)
card: the JSON document the engine's BYOC routes accept.

The repository is open so that anyone can read how a market outside eros3.ai
sells cards into it, and so that the front-end design rules it is built on
(DESIGN.md, GRID.md, FONTS.md) are public.

## 2. Goals, non-goals, anti-goals

**Goals**

1. A card bought on market.eros3.ai can be used on eros3.ai through BYOC.
2. Sign in with an eros3.ai account; a purchase deducts Eros Points.
3. The first version looks like the host app's legacy marketplace pages.
4. The repository is wired into `etherfunlab/workflow`.
5. DESIGN.md, GRID.md and FONTS.md are the host app's, published here.
6. Later: Solana USDC wallet payment as a second way to pay, taking over the
   wallet button and price layout of the legacy pages.

**Non-goals**

- Integration with `eros-nft` or `eros-marketplace-solana`. Later, separately.
- Third-party sellers: no seller accounts, upload form, moderation or payouts.
  The operator lists every card.
- Editions, royalties, owner addresses, resale. The legacy pages' NFT model is
  not carried over.
- Refunds.
- A partner registration console on eros3.ai. One partner, configured by
  environment variables.

**Anti-goals**

- The market reading or writing eros3.ai's database, or holding an eros3.ai
  login session. Points and accounts belong to eros3.ai; the market reaches
  them only through the contract in section 5.
- A paid card's content appearing in this repository, in a client bundle, or in
  any response to someone who has not paid for it.
- The public repository naming private repositories or quoting their paths.

## 3. Constraints

- eros3.ai's login cookie is host-only by design, so a sibling subdomain cannot
  share the session. Sign-in has to cross by redirect.
- eros3.ai has no BYOC entry today. The engine side exists; the host app has
  no import page, stores no key and seals no card.
- A BYOC companion does less than a native one: no voice, group chat, life
  events or dates ([byoc.md](https://github.com/etherfunlab/eros-engine/blob/main/docs/byoc.md)).
  The detail page says so before purchase.
- A card is at most 64 KiB and rejects unknown keys at the top level and in
  `data`. It carries no cover, tagline, tags or price; the listing adds those.
- No hop in Japan. No local image builds. KISS and the foreign-key rules of the
  parent `CLAUDE.md` apply.
- Look and copy are judged by the owner, not by the builder: the adapted
  listing card and detail layout go to the owner as a live mock for sign-off
  before they enter the code, and new interface copy is drafted through the
  workflow's copy skill.

## 4. Approaches

How the market reaches eros3.ai accounts and points:

| | Approach | Trade-off |
|---|---|---|
| **A** | **Redirect contract.** eros3.ai offers three pages (connect, pay, import); the market uses redirects and server-to-server calls. | The market never holds an eros3.ai session, each charge is confirmed on eros3.ai, and any third party can integrate the same way. Most work on the eros3.ai side. |
| B | The market signs users in against eros3.ai's auth directly and calls a charge endpoint with the user's token. | Least work. The market holds a full eros3.ai session, which undoes the host-only cookie, and no real third party could do the same. |
| C | The market's server writes eros3.ai's points ledger directly. | Rejected: the ledger has one owner. |

**Chosen: A** (owner's decision). It is the only one that demonstrates something
a third party could repeat.

## 5. The contract with eros3.ai

Working name: **Eros Connect**. The market is one registered client: a
`client_id`, a `client_secret`, a registered redirect origin and a registered
card endpoint. The shapes below are what the market needs; the final shapes are
settled in eros3.ai's own design, and the market follows them.

**Connect — who is this**

1. Market redirects to `eros3.ai/connect?client_id&redirect_uri&state`.
2. The user, signed in on eros3.ai, agrees. eros3.ai redirects back with a
   one-time `code`.
3. Market server exchanges `code` + `client_secret` for
   `{ subject, display_name, avatar_url }`. `subject` identifies the user to
   this client only.

**Pay — charge points**

1. Market server creates a payment: `{ amount_points, ref, title, return_url }`
   → `{ payment_id, url }`. `ref` is the market's order id; creating twice with
   one `ref` returns the same payment.
2. Market redirects the user to `url`. eros3.ai shows the title and the amount;
   the user confirms; eros3.ai deducts and redirects to `return_url`.
3. Market server reads the payment: `{ status, subject, amount_points, ref }`.
   The card is released only when this read says `paid` and `subject` matches
   the signed-in buyer. Nothing in the browser redirect is trusted.

Points spent are not transferred to anyone; the operator of the market and of
eros3.ai are the same.

**Import — hand over the card**

1. Market issues a one-time ticket for a card the user may have, and redirects
   to `eros3.ai/import?client_id&ticket`.
2. eros3.ai's server calls the client's registered card endpoint with the
   ticket and the client secret, and receives `{ card, cover_url, nsfw }`.
3. eros3.ai creates the BYOC instance and opens the chat.

The same import page accepts an uploaded `.json` card, which is how a card
downloaded from any other market gets in.

## 6. What the market is

**Pages**

- `/` — the grid: search by name or tag, filter (all / recently listed), sort
  (price, newest).
- `/c/<slug>` — one listing: cover, name, tagline, tags, a public description,
  what BYOC does not cover, the price panel.

A cover is a character image placed on a gradient, as on the legacy pages; it
is not a full-bleed picture.

**Adult content** *(owner's decision)* — a listing carries an `nsfw` flag.
Browsing is not gated: an adult listing shows a badge on its card and its
detail page. The flag travels with the card on import, and eros3.ai decides
whether that account may open it. Because there are no refunds, the detail
page of an adult listing says before payment that the buyer's eros3.ai account
must allow adult content.
- `/library` — the signed-in user's cards, each with "Open in Eros³" and
  "Download .json".

Carried over from the legacy pages: the glass listing card, the toolbar pills,
the grid, the detail layout and price panel. Dropped: the listing form, the
edition badge, owner address, royalty line, SOL price. The wallet button comes
back with goal 6.

**Price panel states**

| State | Button |
|---|---|
| Free card | Open in Eros³ · Download .json (no sign-in) |
| Paid, signed out | Sign in with Eros³ |
| Paid, signed in, not owned | Buy · *n* Eros Points |
| Owned | Open in Eros³ · Download .json |

**Data** — the market's own database; every read and write goes through the
market's server, and no table is readable by a client key.

- `listings` — slug, tagline, tags, description, cover image, `accent` (which
  gradient the cover sits on), `nsfw`, `price_points`, `published_at`
  (null = draft), and the card itself as JSON. Tagline, description and tags
  are stored per language; Simplified Chinese and English are required, and a
  missing language falls back the way interface copy does. The name shown is
  the card's `data.name`; it is not stored twice. The server never selects the
  card column for a public response.
- `orders` — listing (foreign key), `buyer_subject`, `payment_id`, `paid_at`.
  `paid_at` non-null is the one fact that means "owns it". One paid order per
  buyer and listing.
- `import_tickets` — hash of the ticket, listing (foreign key),
  `buyer_subject` (null for a free card), `expires_at`, `used_at`.

The market's session is a sealed host-only cookie holding `subject`,
`display_name` and `avatar_url`; there is no session table.

**Listing a card** — a script in the repository, run by the operator: it
validates the card against the v1.1 rules, uploads the cover and writes the
listing. No admin page.

**Sample cards** — three free listings converted from the engine's example
personas (Aria, Kenji, Miel) live in the repository. They are what a fork shows
on first run. Kenji and Miel are adult listings. Their covers are the three
existing eros3.ai character images *(owner's decision)*; the images carry
their own notice and are not covered by the MIT licence.

## 7. How it gets made

Builder's calls unless marked.

- **Stack:** Nuxt 4, Vue 3, Tailwind 4 — the host app's stack, so the styles
  and the three design documents apply as written, and the workflow's
  `frontend` template targets it.
- **Hosting:** Vercel, functions in three regions: Frankfurt (`fra1`), Hong
  Kong (`hkg1`) and Singapore (`sin1`, which also takes US traffic). *(Owner's
  decision.)* Catalog pages are cached at the edge; they change only when the
  operator lists a card.
- **Database:** the market's own Supabase project in **Zurich
  (`eu-central-2`)**. *(Owner: not Singapore, a web3-friendly location.
  Switzerland is the pick; Hong Kong, `ap-east-1`, is the alternative closer to
  Asian users.)*
- **Design documents:** DESIGN.md, GRID.md and FONTS.md are copied whole from
  the host app, with references to private repositories, issue numbers and
  internal paths removed. From then on each repository owns its copy. Font
  files enter the repository only where their licence allows redistribution;
  otherwise the font chain loads them from their public source.
- **Workflow:** adopted as a new project with templates `base` and `frontend`,
  following the workflow's ADOPT procedure, which asks the owner which modules
  to install and in which language. The three design documents are in place
  first, so ADOPT keeps them and fills in only LOCALE.md, RELEASE.md and
  WRITER.md.
- **Languages** *(owner's decision: same as eros3.ai)*: Simplified Chinese is
  the default and owns the unprefixed URLs; copy is sourced in Simplified
  Chinese and English; Traditional Chinese falls back to Simplified, everything
  else to English. First version ships these three.
- **Credit:** the listing card and toolbar take structural inspiration from
  TailAdmin Vue; the credit note moves here with them.

## 8. Order of work

1. **This repository:** git and GitHub repository, MIT licence, workflow,
   design documents, the grid and detail pages on the ported styles, database,
   listing script, sample cards, free download. `/library` arrives with
   sign-in in step 2. Sign-in and purchase buttons are
   absent until step 2. Deployed at market.eros3.ai but not public *(owner's
   decision)*: search engines are told not to index it and eros3.ai does not
   link to it, until import works at the end of step 3.
2. **eros3.ai connect + pay**, designed in the host app's repository; then the
   market's sign-in, order and library.
3. **eros3.ai BYOC import**, designed in the host app's repository — the
   largest piece; then the market's ticket endpoint and "Open in Eros³".
4. **Solana USDC** payment on the market, with its own design when its turn
   comes: who the buyer is when paying by wallet, how the USDC price is set,
   the receiving wallet and how a payment is verified are all open.

This document is enough to plan step 1 in full. The market halves of steps 2
and 3 are planned against section 5 as provisional and firmed up once the host
app's designs exist.

The host app removes its legacy marketplace pages once step 1 has taken the
styles.

## 9. Left to the builder

- Table and column details beyond section 6, and the migrations.
- Ticket lifetime, cookie lifetime, cache durations.
- How the card validator is implemented, and its tests.
- Component breakdown and file layout.
- README content and its languages.
