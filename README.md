# eros-marketplace

A reference third-party character card market for the Eros ecosystem. A visitor browses character cards, signs in with their eros3.ai account, buys a card with Eros Points, and opens it in eros3.ai as a bring-your-own-character (BYOC) companion. The card a buyer receives is one [`eros-character`](https://github.com/etherfunlab/eros-engine/blob/main/docs/eros-character-v1.1.md) document, the JSON the engine's BYOC routes accept. The repository is open so that anyone can read how a market outside eros3.ai sells cards into it.

Site: market.eros3.ai. Licence: MIT.

## Scripts

Requires bun 1.3 and Node 24.11 or newer.

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server on localhost:3000 |
| `bun run build` | Build for production |
| `bun run test` | Run the unit tests (vitest) |
| `bun run typecheck` | Type-check the app (`nuxt typecheck`) |
| `bun run lint` | Lint the repository (eslint) |

Copy `.env.example` to `.env` and fill in `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_SECRET_KEY` to run against a database.
