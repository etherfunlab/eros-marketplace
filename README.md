# eros-marketplace

English | [简体中文](README.zh.md)

A reference storefront for Eros character cards: a market outside eros3.ai whose code anyone can read, run and fork. Each listing holds one [`eros-character`](https://github.com/etherfunlab/eros-engine/blob/main/docs/eros-character/eros-character-v1.1.md) card, a JSON document that describes one character. The storefront accepts format versions `1` and `1.1`.

## Status

This first step is a catalogue: visitors browse, search and sort listings, read about a character, and download the cards of free listings. The interface comes in Simplified Chinese, English and Traditional Chinese. The site's address is market.eros3.ai, and it stays unlisted: every response carries `X-Robots-Tag: noindex, nofollow`.

**Planned: sign-in and payment.** A visitor will sign in with an eros3.ai account by redirect, and the market will receive an identifier for that user, a display name and an avatar. To buy a card, the buyer will confirm the amount in Eros Points on eros3.ai. The market's server will then read the payment from eros3.ai, and release the card only if it is paid and belongs to the signed-in buyer.

**Planned: opening a card in eros3.ai.** The market will send the user to eros3.ai with a one-time ticket, and eros3.ai's server will exchange the ticket for the card. The character will then open as a bring-your-own-character ([BYOC](https://github.com/etherfunlab/eros-engine/blob/main/docs/byoc.md)) companion.

Until then, a listing with a price shows the price and has no download.

## Run it

You need bun 1.3, Node 24.11 or newer, and a Supabase project.

1. Run `bun install`.
2. Apply the files in `supabase/migrations/` to the Supabase project. They create the `listings` table and the public `covers` storage bucket.
3. Copy `.env.example` to `.env` and fill in the two variables the app needs:
   - `NUXT_SUPABASE_URL`: the project's URL.
   - `NUXT_SUPABASE_SECRET_KEY`: the project's secret key. Only the server and the listing script use it.
4. Publish a sample (see below), then run `bun run dev`.

The third variable, `OPENROUTER_API_KEY`, is for drafting interface copy; the app does not read it.

| Command | What it does |
|---|---|
| `bun run dev` | Starts the dev server |
| `bun run build` | Builds for production |
| `bun run test` | Runs the unit tests (vitest) |
| `bun run typecheck` | Type-checks the project |
| `bun run lint` | Runs eslint |
| `bun run fonts:cjk` | Regenerates the Chinese font CSS and downloads the font files |
| `bun run publish-listing <dir>` | Writes one listing to the database |

The generated font CSS in `public/css/cjk/` is committed; the font files are not. An install with `VERCEL_ENV=production` downloads them. In the page, the browser tries the visitor's own fonts first, then jsDelivr, then the downloaded files. See `FONTS.md` §3.

## List a card

A listing is a folder with three files:

- `card.json`: the character card.
- `listing.json`: slug, tagline, description, tags, accent colour, adult flag, price in points, and `publish`.
- `cover.webp`: the cover image.

`bun run publish-listing <dir>` validates both JSON files, uploads the cover and writes the row. Running it again updates the listing. With `"publish": false`, a new listing is saved as a draft and a live one returns to draft.

`samples/` holds three free adult listings: `aria`, `kenji` and `miel`. For example: `bun run publish-listing samples/aria`.

Notes for operators:

- The cover is uploaded before the row is written. If a run fails in between, run it again.
- A draft's cover is public. The `covers` bucket serves it at a predictable URL ending in `<slug>.webp`, although the listing itself is hidden.
- There is no command to delete a listing.

## Design

Three documents, written in Chinese, govern the interface:

- `DESIGN.md`: surfaces and glass, the token contract, alignment, and the page ground.
- `FONTS.md`: font weights by role, and font supply.
- `GRID.md`: containers and columns of public pages.

They are the design rules of the host application, eros3.ai, published whole, so they include sections for surfaces this storefront does not have. The storefront departs from them, or lacks what they describe, in these places:

- It uses the `md:` and `xl:` breakpoints; the rules allow only `sm:` and `lg:`.
- Filter pills are weight 700; the rules say 600.
- Price labels and section headings are uppercase with letter-spacing, in Chinese too.
- It has no serif, Japanese or Korean font supply.
- Of the guard tests the documents mention, only the font-face test exists here (`app/assets/css/cjk-font-faces.test.ts`).

## Licence

The code and the text of the sample cards and listings are under the [MIT licence](LICENSE). The cover images under `samples/` are not covered by it and may not be reused. Font files are not in the repository. Third-party credit is in [`docs/credits.md`](docs/credits.md).
