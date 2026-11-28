import { BASE, check, getText, openPage, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "manual",
  method:
    "Vite `?inline` CSS import rendered into <style innerHTML> in the page (Void has no CSS-inlining option; `?inline` is a Vite feature Void does not document) - https://vite.dev/guide/features#disabling-css-injection-into-the-page , https://void.cloud/guide/pages-routing/overview",
};

export async function run(ctx: Ctx) {
  const { text: html } = await getText("/feature-tests/css-inlining");
  const style = html.match(/<style[^>]*id="ft-inline-css"[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? "";
  const sheetHrefs = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const sheets = await Promise.all(sheetHrefs.map(async (href) => (await fetch(new URL(href, BASE))).text()));
  const leaked = sheetHrefs.filter((_, i) => sheets[i].includes("ft-inline-box"));
  const page = await openPage(ctx, "/feature-tests/css-inlining");
  const border = await page.locator('[data-testid="inline-box"]').evaluate((el) => getComputedStyle(el).borderTopColor);
  await page.close();
  return check([
    [style.includes(".ft-inline-box"), `inline <style> holds the route CSS (${style.length} bytes)`],
    [leaked.length === 0, `no <link rel=stylesheet> carries it (${sheetHrefs.length} stylesheet links on page)`],
    [border === "rgb(220, 38, 38)", `inline rule applied (border ${border})`],
  ]);
}
