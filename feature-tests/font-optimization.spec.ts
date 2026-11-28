import { BASE, check, openPage, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "third-party",
  method:
    "@fontsource/geist (self-hosted @font-face, font-display: swap) + preload link from Void head() using a Vite `?url` import; Void has no font API - https://fontsource.org/docs/getting-started/install , https://void.cloud/guide/pages-routing/head",
};

export async function run(ctx: Ctx) {
  const requests: string[] = [];
  const page = await ctx.browser.newPage();
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(BASE + "/feature-tests/font-optimization");
  await page.evaluate(() => document.fonts.ready);
  const preload = await page.$$eval('link[rel="preload"][as="font"]', (ls) => ls.map((l) => (l as HTMLLinkElement).href));
  const sheetHrefs = await page.$$eval('link[rel="stylesheet"]', (ls) => ls.map((l) => (l as HTMLLinkElement).href));
  const css = (await Promise.all(sheetHrefs.map(async (h) => (await fetch(h)).text()))).join("\n");
  const fontFace = css.match(/@font-face\{[^}]*Geist[^}]*\}/g) ?? [];
  const withDisplay = fontFace.filter((f) => /font-display:\s*swap/.test(f));
  const loaded = await page.evaluate(() => document.fonts.check("16px Geist"));
  const google = requests.filter((u) => /fonts\.(googleapis|gstatic)\.com/.test(u));
  const fontRequests = requests.filter((u) => /\.woff2(\?|$)/.test(u));
  const preloadUsed = preload.some((href) => fontFace.some((f) => f.includes(new URL(href).pathname)));
  await page.close();
  return check([
    [google.length === 0, "no request to fonts.googleapis.com / fonts.gstatic.com"],
    [fontRequests.length > 0 && fontRequests.every((u) => u.startsWith(BASE)), `font files self-hosted (${fontRequests.map((u) => new URL(u).pathname).join(", ")})`],
    [withDisplay.length > 0, `@font-face with font-display: swap (${withDisplay.length} rules)`],
    [preload.length > 0 && preloadUsed, `<link rel=preload as=font> points at the @font-face file (${preload.map((h) => new URL(h).pathname).join(", ")})`],
    [loaded, "document.fonts.check('16px Geist') is true"],
  ]);
}
