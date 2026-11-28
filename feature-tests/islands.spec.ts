import { BASE, check, getText, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    "Void island page `pages/feature-tests/islands.island.tsx` with `import Counter from './_CounterIsland' with { island: 'load' }`; static component imported without the attribute - https://void.cloud/guide/pages-routing/islands",
};

const MARKER = "STATIC_PANEL_MARKER_9b2f4e";

export async function run(ctx: Ctx) {
  const { text: html } = await getText("/feature-tests/islands");
  const page = await ctx.browser.newPage();
  const scripts: Array<Promise<{ url: string; body: string }>> = [];
  page.on("response", (r) => {
    if (r.request().resourceType() === "script") scripts.push(r.text().then((body) => ({ url: r.url(), body })));
  });
  await page.goto(BASE + "/feature-tests/islands");
  await page.waitForLoadState("networkidle");
  const button = page.locator('[data-testid="island-button"]');
  let count = "0";
  for (let i = 0; i < 20 && count === "0"; i++) {
    await button.click();
    await page.waitForTimeout(150);
    count = (await page.textContent('[data-testid="island-count"]')) ?? "0";
  }
  const js = await Promise.all(scripts);
  const inlineScripts = await page.$$eval("script:not([src])", (s) => s.map((x) => x.textContent ?? "").join("\n"));
  const leaked = js.filter((s) => s.body.includes(MARKER)).map((s) => new URL(s.url).pathname);
  const pageData = /__VOID_PAGE_DATA__/.test(html);
  await page.close();
  return check([
    [html.includes(MARKER), "static component rendered in the HTML"],
    [Number(count) >= 1, `island hydrated and handles clicks (count ${count})`],
    [leaked.length === 0 && !inlineScripts.includes(MARKER), `marker absent from all ${js.length} JS files (${js.map((s) => new URL(s.url).pathname).join(", ")}) and inline scripts`],
    [!pageData, "no full-page hydration payload (__VOID_PAGE_DATA__) on the island page"],
  ]);
}
