import { check, openPage, waitHydrated, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    "Solid's own fine-grained signals (`createSignal`) in a @void/solid page; the component function runs once - https://void.cloud/guide/pages-routing/overview , https://docs.solidjs.com/concepts/signals",
};

export async function run(ctx: Ctx) {
  const page = await openPage(ctx, "/feature-tests/reactivity");
  await waitHydrated(page);
  for (let i = 0; i < 3; i++) await page.click('[data-testid="increment"]');
  const count = await page.textContent('[data-testid="count"]');
  const shown = await page.textContent('[data-testid="renders"]');
  const renders = await page.evaluate(() => (window as unknown as { __reactivityRenders?: number }).__reactivityRenders);
  await page.close();
  return check([
    [count === "3", `bound text updated to ${count} after 3 clicks`],
    [renders === 1 && shown === "1", `component function ran ${renders} time(s) in the browser (counter shows ${shown})`],
  ]);
}
