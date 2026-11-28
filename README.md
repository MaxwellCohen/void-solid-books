# void-solid-books

> `main` now builds for Cloudflare Workers (the Void default) and deploys with `void deploy`; see [Deploy](#deploy). Notes below about `target: "node"` and `npm start` describe the earlier local Node build.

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

## Deploy

`main` deploys to Cloudflare Workers at https://void-solid-books.to-email-max.workers.dev with
`void deploy` from `.github/workflows/void-deploy.yml` on every push. The workflow needs the
`CLOUDFLARE_API_TOKEN` and `POSTGRES_URL` secrets and the `CLOUDFLARE_ACCOUNT_ID` variable.
`POSTGRES_URL` is stored as a Worker secret; without it the app shows the preview catalog.
