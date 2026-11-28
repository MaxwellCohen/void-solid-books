import { BASE, check, getText, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "manual",
  method:
    "hand-written `<script src defer>` for a local stand-in (public/vendor/fake-third-party.js) emitted through Void head() `script: [{ src, defer }]`; Void has no third-party-script/worker API - https://void.cloud/guide/pages-routing/head",
};

export async function run(ctx: Ctx) {
  const { text: html } = await getText("/feature-tests/third-party-scripts");
  const head = html.split("</head>")[0];
  const tag = head.match(/<script[^>]*fake-third-party\.js[^>]*>/)?.[0] ?? "";
  const page = await ctx.browser.newPage();
  await page.goto(BASE + "/feature-tests/third-party-scripts", { waitUntil: "commit" });
  await page.waitForFunction(() => (window as unknown as { __thirdPartyLoaded?: unknown }).__thirdPartyLoaded, null, { timeout: 10_000 });
  const loaded = await page.evaluate(() => (window as unknown as { __thirdPartyLoaded: { readyState: string } }).__thirdPartyLoaded);
  const firstRender = await page.locator('[data-testid="first-render"]').count();
  await page.close();
  return check([
    [/\sdefer(=|\s|>)/.test(tag) || /\sasync(=|\s|>)/.test(tag), `head tag is non-blocking: ${tag}`],
    [loaded?.readyState !== "loading", `script ran after parsing (document.readyState=${loaded?.readyState})`],
    [firstRender === 1, "page content rendered; global window.__thirdPartyLoaded set"],
  ]);
}
