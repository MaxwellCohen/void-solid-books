import { BASE, check, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    "void.config.ts `routing.headers` sets `Cache-Control: public, max-age=5` on a loader page (works on the node target; ISR `routing.revalidate`/`export const revalidate` is Cloudflare-only) - https://void.cloud/guide/edge/headers , https://void.cloud/integrations/nodejs-bun-deno",
};

const hits = async () => ((await (await fetch(BASE + "/api/feature-tests/caching-hits")).json()) as { hits: number }).hits;

export async function run(ctx: Ctx) {
  const context = await ctx.browser.newContext();
  const read = async () => {
    const page = await context.newPage();
    const response = await page.goto(BASE + "/feature-tests/caching");
    const value = await page.textContent('[data-testid="rendered-at"]');
    const cacheControl = (await response?.allHeaders())?.["cache-control"] ?? "";
    await page.close();
    return { value, cacheControl };
  };
  const h0 = await hits();
  const first = await read();
  const h1 = await hits();
  const second = await read();
  const h2 = await hits();
  await new Promise((r) => setTimeout(r, 6000));
  const third = await read();
  const h3 = await hits();
  await context.close();
  return check([
    [/public/.test(first.cacheControl) && /max-age=5/.test(first.cacheControl), `Cache-Control: ${first.cacheControl}`],
    [h1 === h0 + 1, "first visit ran the loader"],
    [second.value === first.value && h2 === h1, `second visit within TTL reused the cached page (same timestamp ${first.value}, loader runs ${h1}->${h2})`],
    [third.value !== first.value && h3 === h2 + 1, `after TTL a fresh render (${third.value})`],
  ]);
}
