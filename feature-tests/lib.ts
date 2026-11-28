import { chromium, type Browser, type Page } from "playwright-core";

export const PORT = Number(process.env.FEATURE_TESTS_PORT ?? 4342);
export const BASE = `http://localhost:${PORT}`;
export const CHROME = "/home/maxc/.local/bin/google-chrome";

export type Outcome = { status: "pass" | "fail" | "n/a"; evidence: string; suggestedLabel?: string };
export type Meta = { claimedLabel: "first-party" | "experimental" | "third-party" | "manual"; method: string };
export type Ctx = { browser: Browser; root: string; buildLogs: Record<string, string> };

export async function launch(): Promise<Browser> {
  return chromium.launch({ executablePath: CHROME, headless: true });
}

export async function openPage(ctx: Ctx, path: string): Promise<Page> {
  const page = await ctx.browser.newPage();
  await page.goto(BASE + path, { waitUntil: "load" });
  return page;
}

export async function waitHydrated(page: Page) {
  await page.waitForSelector("#app[data-hydrated]", { timeout: 10_000 });
}

export async function getText(path: string, init?: RequestInit) {
  const response = await fetch(BASE + path, init);
  return { response, text: await response.text() };
}

export function check(conditions: Array<[boolean, string]>): Outcome {
  const failed = conditions.filter(([ok]) => !ok).map(([, why]) => why);
  return failed.length
    ? { status: "fail", evidence: `failed: ${failed.join("; ")}` }
    : { status: "pass", evidence: conditions.map(([, why]) => why).join("; ") };
}
