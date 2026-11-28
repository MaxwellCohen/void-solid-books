# Feature tests

`npm run test:features` (needs bun on PATH for the bun target; uses system Chrome at
`/home/maxc/.local/bin/google-chrome` through `playwright-core`, no browser download):

1. builds the app for the `cloudflare`, `bun` and `deno` targets (`VOID_TARGET=<target>`; multi-host-deployment),
   moving each `dist/` to `feature-tests/.output/targets/<target>`,
2. builds the node target with `ANALYZE=1 npx vite build` (bundle reports in `feature-tests/.output/`),
3. serves it with `node dist/ssr/index.js` on port 4342 (`FEATURE_TESTS_PORT` overrides),
4. runs every `feature-tests/<id>.spec.ts` (plain Node modules: `meta` + `run(ctx)`) and writes
   `feature-tests/results.json`.

`node feature-tests/run.mjs <id> [<id>...]` runs a subset and does not write results.json.
Pages live under `pages/feature-tests/` (index at `/feature-tests`) and use the `!plain` layout
(`pages/feature-tests/_layouts/plain.tsx`) so the Books shell, app.css and Google Fonts stay out.

| Feature | Page | What the test checks |
| --- | --- | --- |
| css-inlining | `/feature-tests/css-inlining` | `<style>` in the HTML holds the route CSS (`?inline` import); no stylesheet link contains it; rule applies |
| font-optimization | `/feature-tests/font-optimization` | no Google Fonts requests; woff2 served from the app; `@font-face` has `font-display: swap`; preload `as=font` targets that file; font loaded |
| image-pipeline | `/feature-tests/image-pipeline` | srcset with 3 widths, width/height, offscreen `loading=lazy` not fetched until scrolled, srcset URL is `image/avif` |
| caching | `/feature-tests/caching` | `Cache-Control: public, max-age=5`; a second visit within 5 s shows the same timestamp and the loader-hit counter (`/api/feature-tests/caching-hits`) does not move; after 6 s a fresh render |
| route-prefetching | `/feature-tests/route-prefetching` | hovering the `Link` requests the target's chunk and `X-VoidPages` data before the click; click navigates without a document request |
| islands | `/feature-tests/islands` | `.island.tsx` page: static marker in HTML, absent from every JS response; the `island: 'load'` counter works; no page-data payload |
| render-modes | `/feature-tests/render-modes/*` | `prerendered` HTML exists in `dist/client` and the served timestamp equals the build one on repeat requests; `ssr` timestamp changes; `client` (`ssr = false`) has no server HTML and renders in the browser |
| reactivity | `/feature-tests/reactivity` | text updates to 3 after 3 clicks while the component ran once (`window.__reactivityRenders === 1`) |
| bundle-analysis | `/feature-tests/bundle-analysis` | `ANALYZE=1` build wrote `bundle-report.html` and `bundle-report.json` (with solid-js modules) |
| third-party-scripts | `/feature-tests/third-party-scripts` | head `<script defer>` for `public/vendor/fake-third-party.js`; it runs after parsing and sets `window.__thirdPartyLoaded` |
| multi-host-deployment | `/feature-tests/multi-host-deployment` | node build plus each other target builds and has its expected files |
| streaming-ssr | `/feature-tests/streaming-ssr` | raw HTTP: shell with the fast prop arrives first, the `defer()`ed value ~2 s later in the same chunked response; browser shows loading then value |
| early-hints | `/feature-tests/early-hints` | `Link: rel=preload` response header present and the asset loads; records 103 count (0) and the Books page's Link header (none) |

Labels in `results.json` (`claimedLabel`) are this port's own classification: first-party = Void API/config
or Solid built-in, third-party = non-Void package, manual = hand-written.
