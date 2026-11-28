import { BASE, check, waitHydrated, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    '@void/solid `<Link prefetch="hover">` (also adapter option `prefetch.defaultStrategy`) - https://void.cloud/guide/pages-routing/overview#prefetching , https://void.cloud/reference/api/pages#prefetching',
};

export async function run(ctx: Ctx) {
  const page = await ctx.browser.newPage();
  await page.goto(BASE + "/feature-tests/route-prefetching");
  await waitHydrated(page);
  const log: Array<{ phase: string; url: string; type: string; voidPages: boolean }> = [];
  let phase = "before-hover";
  page.on("request", (r) => {
    log.push({ phase, url: r.url(), type: r.resourceType(), voidPages: !!r.headers()["x-voidpages"] });
  });
  await page.waitForTimeout(300);
  const idle = log.filter((e) => e.url.includes("/route-prefetching/target")).length;
  phase = "hover";
  await page.hover('[data-testid="prefetch-link"]');
  await page.waitForTimeout(600);
  const prefetched = log.filter((e) => e.phase === "hover" && e.url.includes("target"));
  phase = "click";
  await page.click('[data-testid="prefetch-link"]');
  await page.waitForSelector('[data-testid="target-heading"]');
  const docs = log.filter((e) => e.phase === "click" && e.type === "document").length;
  const clickData = log.filter((e) => e.phase === "click" && e.voidPages).length;
  await page.close();
  return check([
    [idle === 0, "no target request before hover"],
    [prefetched.length > 0, `hover fired ${prefetched.length} request(s) before click: ${prefetched.map((e) => `${e.type} ${new URL(e.url).pathname}${e.voidPages ? " [X-VoidPages]" : ""}`).join(", ")}`],
    [docs === 0, `click navigated client-side (${docs} document requests, ${clickData} data requests after click)`],
  ]);
}
