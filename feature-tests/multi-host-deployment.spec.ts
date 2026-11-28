import { execSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { check, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "first-party",
  method:
    "void.config.ts `target` (\"node\" | \"bun\" | \"deno\" | \"cloudflare\"), switched via VOID_TARGET; bun built with `bun --bun vite build` - https://void.cloud/reference/config#target , https://void.cloud/integrations/nodejs-bun-deno",
};

// Build-time spec: runs before the node build that the browser specs use.
const targets: Array<{ target: string; cmd: string; expect: string[] }> = [
  { target: "cloudflare", cmd: "npx vite build", expect: ["dist/ssr/wrangler.json", "dist/ssr/index.js", "dist/client/.vite/manifest.json", ".cloudflare/output/v1"] },
  { target: "bun", cmd: "bun --bun ./node_modules/.bin/vite build", expect: ["dist/ssr/index.js", "dist/ssr/app.js", "dist/client/.vite/manifest.json"] },
  { target: "deno", cmd: "npx vite build", expect: ["dist/ssr/index.js", "dist/ssr/app.js", "dist/client/.vite/manifest.json"] },
];

let rows: Array<{ target: string; ok: boolean; note: string }> = [];

// Called by run.mjs before the node build (each build replaces dist/).
export async function prebuild(ctx: Ctx) {
  const out = join(ctx.root, "feature-tests/.output/targets");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  rows = [];
  for (const t of targets) {
    rmSync(join(ctx.root, "dist"), { recursive: true, force: true });
    try {
      execSync(t.cmd, { cwd: ctx.root, env: { ...process.env, VOID_TARGET: t.target }, stdio: "pipe", timeout: 300_000 });
      const missing = t.expect.filter((p) => !existsSync(join(ctx.root, p)));
      rows.push({ target: t.target, ok: missing.length === 0, note: missing.length ? `missing ${missing.join(", ")}` : `ok (${t.expect.join(", ")})` });
      renameSync(join(ctx.root, "dist"), join(out, t.target));
    } catch (error) {
      const text = String((error as { stderr?: Buffer }).stderr ?? error);
      const line = text.split("\n").find((l) => /Error|not defined|failed/i.test(l)) ?? text.slice(0, 160);
      rows.push({ target: t.target, ok: false, note: `build failed: ${line.trim().slice(0, 160)}` });
    }
  }
}

export async function run(ctx: Ctx) {
  const okTargets = rows.filter((r) => r.ok).map((r) => r.target);
  // The node build is checked by run.mjs (it is the build every browser spec runs against).
  const node = ctx.buildLogs.nodeOk === "1";
  const outcome = check([
    [node, "node: `vite build` -> dist/ssr/index.js + dist/client (served by the browser specs)"],
    [okTargets.length + (node ? 1 : 0) >= 2, `${okTargets.length + (node ? 1 : 0)} targets built`],
  ]);
  outcome.evidence += ` | ${rows.map((r) => `${r.target}: ${r.note}`).join(" | ")}`;
  return outcome;
}
