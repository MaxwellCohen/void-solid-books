import { BASE, check, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "third-party",
  method:
    "vite-imagetools query imports (`?w=480;960;1440&format=avif&as=srcset`) on a plain <img> with width/height/loading; Void has no image API - https://github.com/JonasKruckenberg/imagetools/tree/main/packages/vite",
};

export async function run(ctx: Ctx) {
  const page = await ctx.browser.newPage({ viewport: { width: 1000, height: 800 } });
  const imageRequests: string[] = [];
  page.on("request", (r) => { if (r.resourceType() === "image") imageRequests.push(r.url()); });
  await page.goto(BASE + "/feature-tests/image-pipeline");
  await page.waitForTimeout(500);
  const attrs = (id: string) =>
    page.locator(`[data-testid="${id}"]`).evaluate((img) => ({
      srcset: img.getAttribute("srcset") ?? "",
      width: img.getAttribute("width"),
      height: img.getAttribute("height"),
      loading: img.getAttribute("loading"),
      current: (img as HTMLImageElement).currentSrc,
      complete: (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0,
    }));
  const hero = await attrs("hero");
  const off = await attrs("offscreen");
  const candidates = hero.srcset.split(",").map((s) => s.trim().split(/\s+/));
  const widths = candidates.map(([, w]) => w).filter((w) => /^\d+w$/.test(w));
  const before = imageRequests.length;
  const sample = await fetch(new URL(candidates[0][0], BASE));
  const type = sample.headers.get("content-type") ?? "";
  await page.locator('[data-testid="offscreen"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const offAfter = await attrs("offscreen");
  await page.close();
  return check([
    [widths.length >= 2, `srcset has ${widths.length} widths (${widths.join(", ")})`],
    [!!hero.width && !!hero.height, `width/height set (${hero.width}x${hero.height})`],
    [off.loading === "lazy" && before === 1, `offscreen image is loading=lazy and not fetched before scroll (${before} image request)`],
    [offAfter.complete, "offscreen image loads after scrolling"],
    [/image\/(avif|webp)/.test(type), `srcset URL served as ${type}`],
  ]);
}
