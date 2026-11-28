// npm run test:features: build, serve the production build, run every spec,
// write feature-tests/results.json.
import { execSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE, PORT, launch } from "./lib.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ids = [
  "css-inlining", "font-optimization", "image-pipeline", "caching", "route-prefetching", "islands",
  "render-modes", "reactivity", "bundle-analysis", "third-party-scripts", "multi-host-deployment",
  "streaming-ssr", "early-hints",
];
const only = process.argv.slice(2);
const selected = only.length ? ids.filter((id) => only.includes(id)) : ids;
const specs = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await import(`./${id}.spec.ts`)])));
const ctx = { root, buildLogs: {}, browser: null };
mkdirSync(join(root, "feature-tests/.output"), { recursive: true });

if (selected.includes("multi-host-deployment")) {
  console.log("[ft] building other targets (cloudflare, bun, deno)...");
  await specs["multi-host-deployment"].prebuild(ctx);
}

console.log("[ft] ANALYZE=1 vite build (node target)...");
try {
  execSync("npx vite build", { cwd: root, env: { ...process.env, ANALYZE: "1", VOID_TARGET: "node" }, stdio: "inherit" });
  ctx.buildLogs.node = "ANALYZE=1 npx vite build";
  ctx.buildLogs.nodeOk = "1";
} catch (error) {
  console.error("[ft] node build failed", error);
  process.exit(1);
}

console.log(`[ft] serving dist on ${BASE}`);
const server = spawn("node", ["dist/ssr/index.js"], { cwd: root, env: { ...process.env, PORT: String(PORT) }, stdio: ["ignore", "inherit", "inherit"] });
const stop = () => { if (server.exitCode === null) server.kill(); };
process.on("exit", stop);
for (let i = 0; ; i++) {
  try { if ((await fetch(BASE + "/feature-tests")).ok) break; } catch {}
  if (i > 100) throw new Error("server did not start");
  await new Promise((r) => setTimeout(r, 100));
}

ctx.browser = await launch();
const results = {};
for (const id of selected) {
  const { meta, run } = specs[id];
  let outcome;
  try {
    outcome = await run(ctx);
  } catch (error) {
    outcome = { status: "fail", evidence: `test error: ${String(error?.message ?? error).split("\n")[0]}` };
  }
  console.log(`[ft] ${id}: ${outcome.status} - ${outcome.evidence}`);
  results[id] = {
    claimedLabel: meta.claimedLabel,
    status: outcome.status,
    method: meta.method,
    evidence: outcome.evidence,
    ...(outcome.suggestedLabel ? { suggestedLabel: outcome.suggestedLabel } : {}),
    test: `feature-tests/${id}.spec.ts`,
  };
}
await ctx.browser.close();
stop();

const commit = execSync("git rev-parse HEAD", { cwd: root }).toString().trim();
const report = { framework: "void-solid", repo: "void-solid-books", commit, ranAt: new Date().toISOString(), results };
if (!only.length) writeFileSync(join(root, "feature-tests/results.json"), JSON.stringify(report, null, 2) + "\n");
else console.log("[ft] partial run, results.json not written");
const failed = Object.values(results).filter((r) => r.status === "fail").length;
console.log(`[ft] ${Object.keys(results).length} features, ${failed} failed`);
process.exit(0);
