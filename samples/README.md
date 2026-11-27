# Sample listings

Three free listings, `aria`, `kenji` and `miel`, for a fork to show on first run. `kenji` and `miel` are adult listings (`nsfw: true`); `aria` is not.

Each directory holds the three files the listing script reads:

| File | Content |
|---|---|
| `card.json` | The `eros-character` card a buyer receives. |
| `listing.json` | The storefront text and settings: tagline, description and tags in `zh`, `en` and `zh-hant`, the accent colour, the adult flag, the price in points, and whether to publish. |
| `cover.webp` | The cover image. |

## Publishing

Put `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_SECRET_KEY` in `.env`, then run:

```sh
bun run publish-listing samples/aria
```

Running it again on the same directory replaces the cover and updates the row. A listing that was already published keeps its original publish time.

## Licence

The cards and their listing text are etherfunlab's own work, released here under this repository's MIT licence by their author.

The cover images are not covered by the MIT licence and may not be reused.
