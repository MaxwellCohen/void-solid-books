# void-solid-books

The Books demo ported to [Void](https://void.cloud) 1.12.2 Pages mode with Solid (`@void/solid`, solid-js 1.9).
Markup, styles, data layer and preview catalog are copied from `../solid-books` (SolidStart).

- `/`: book list (search, filters, pagination via query string)
- `/<id>`: book detail, e.g. `/5333265` (preview catalog) or `/10145787` (database)

Data loads through Void `.server.ts` loaders (`pages/index.server.ts`, `pages/[id].server.ts`).

## Run

```sh
npm install
npm run dev        # http://localhost:4340
npm run build      # vite build -> dist/client + dist/ssr (target: "node")
npm start          # production server, http://localhost:4341 (PORT overrides)
```

## Data

Set `POSTGRES_URL` (Neon/Postgres, `books` table from `src/lib/db/schema.ts`) in `.env` to read from the
database. When it is unset, the built-in preview catalog (`src/features/book/data/sample-books.ts`) is used.
`API_DELAY_MS` adds an artificial loader delay.

The example env file is `env.example`, not `.env.example`: Void 1.12.2 fails the build when any `.env.*`
file other than `.env` exists ("void/env supports one local file: .env"). Copy it with `cp env.example .env`.

## Notes

- `void.config.ts` uses `target: "node"` so the production build runs locally with `node dist/ssr/index.js`.
- `middleware/01.public-files.ts` serves `public/` files such as `/favicon.ico` first. With the node target,
  the root `pages/[id]` route otherwise matches them and returns 404.

## Feature tests (branch `feature-tests`)

`npm run test:features` builds, serves the production build on port 4342, runs the Playwright specs in
`feature-tests/` and writes `feature-tests/results.json`. See `feature-tests/README.md`.
On this branch `void.config.ts` sets `output: "static"` (pages opt out with `prerender = false`), and
Google Fonts moved from config `head` to `middleware/02.book-fonts.ts` so `/feature-tests` pages skip them.
