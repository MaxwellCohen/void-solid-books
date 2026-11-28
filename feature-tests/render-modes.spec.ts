import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { check, getText, openPage, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    "`output: \"static\"` + `export const prerender = true|false` and `export const ssr = false` in .server.ts files (node target: SSG writes dist/client/*.html at build time, but the Node server re-renders those routes, so hand-written middleware/01.public-files.ts serves the .html; edge prerender is Cloudflare-only) - https://void.cloud/guide/ssg , https://void.cloud/reference/config#output",
};

const stamp = (html: string) => html.match(/data-testid="rendered-at"[^>]*>([^<]+)</)?.[1] ?? null;

export async function run(ctx: Ctx) {
  const file = join(ctx.root, "dist/client/feature-tests/render-modes/prerendered.html");
  const built = existsSync(file) ? stamp(readFileSync(file, "utf8")) : null;
  const pre1 = await getText("/feature-tests/render-modes/prerendered");
  const pre2 = await getText("/feature-tests/render-modes/prerendered");
  const ssr1 = await getText("/feature-tests/render-modes/ssr");
  await new Promise((r) => setTimeout(r, 20));
  const ssr2 = await getText("/feature-tests/render-modes/ssr");
  const client = await getText("/feature-tests/render-modes/client");
  const page = await openPage(ctx, "/feature-tests/render-modes/client");
  const clientValue = await page.locator('[data-testid="rendered-at"]').textContent({ timeout: 10_000 });
  await page.close();
  return check([
    [built !== null, `prerendered HTML in dist/client (rendered at build ${built})`],
    [stamp(pre1.text) === built && stamp(pre2.text) === built, `prerendered route stable across requests (${stamp(pre1.text)}, ${stamp(pre2.text)})`],
    [!!stamp(ssr1.text) && stamp(ssr1.text) !== stamp(ssr2.text), `SSR route changes per request (${stamp(ssr1.text)} -> ${stamp(ssr2.text)})`],
    [stamp(client.text) === null && !!clientValue, `ssr=false route: no server HTML for the component, rendered in browser (${clientValue})`],
  ]);
}
