import { request } from "node:http";
import { PORT, check, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    "`defer()` in the page loader (pages/feature-tests/streaming-ssr.server.ts, 2 s delay), Solid reads it as `{ loading, value, error }` - https://void.cloud/guide/pages-routing/loaders#deferred-props",
};

type Chunk = { t: number; text: string };

function timedGet(path: string): Promise<{ chunks: Chunk[]; headers: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const chunks: Chunk[] = [];
    request({ host: "localhost", port: PORT, path, headers: { accept: "text/html" } }, (res) => {
      res.setEncoding("utf8");
      res.on("data", (text: string) => chunks.push({ t: performance.now() - start, text }));
      res.on("end", () => resolve({ chunks, headers: res.headers }));
    }).on("error", reject).end();
  });
}

export async function run(ctx: Ctx) {
  const { chunks, headers } = await timedGet("/feature-tests/streaming-ssr");
  const firstShell = chunks.find((c) => c.text.includes("FAST_VALUE_READY"));
  const slow = chunks.find((c) => c.text.includes("SLOW_VALUE_STREAMED"));
  const total = chunks.at(-1)?.t ?? 0;
  const page = await ctx.browser.newPage();
  const { BASE } = await import("./lib.ts");
  await page.goto(BASE + "/feature-tests/streaming-ssr", { waitUntil: "commit" });
  await page.waitForSelector('[data-testid="fast"]');
  const early = await page.textContent('[data-testid="slow"]');
  await page.waitForFunction(() => document.querySelector('[data-testid="slow"]')?.textContent?.includes("SLOW_VALUE_STREAMED"), null, { timeout: 10_000 });
  await page.close();
  return check([
    [!!firstShell && firstShell.t < 1000, `shell with fast data arrived at ${firstShell?.t.toFixed(0)} ms`],
    [!!slow && slow.t >= 1900 && slow.t - (firstShell?.t ?? 0) > 1500, `deferred value arrived later in the same response at ${slow?.t.toFixed(0)} ms (${chunks.length} chunks, transfer-encoding ${headers["transfer-encoding"]}, done ${total.toFixed(0)} ms)`],
    [/Loading slow value/.test(early ?? ""), "browser showed the loading state, then the streamed value"],
  ]);
}
