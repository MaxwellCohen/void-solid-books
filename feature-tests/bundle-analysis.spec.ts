import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { check, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "third-party",
  method:
    "rollup-plugin-visualizer (treemap + raw-data) added to vite.config.ts when ANALYZE=1, limited to the client environment; Void documents no analyzer - https://github.com/btd/rollup-plugin-visualizer",
};

export async function run(ctx: Ctx) {
  const html = join(ctx.root, "feature-tests/.output/bundle-report.html");
  const json = join(ctx.root, "feature-tests/.output/bundle-report.json");
  const data = existsSync(json) ? JSON.parse(readFileSync(json, "utf8")) : null;
  const parts = data ? Object.keys(data.nodeParts ?? {}).length : 0;
  const solid = data ? JSON.stringify(data.nodeMetas ?? {}).includes("solid-js") : false;
  return check([
    [ctx.buildLogs.node?.includes("ANALYZE=1") ?? false, "ran `ANALYZE=1 vite build` (the production build under test)"],
    [existsSync(html) && statSync(html).size > 1000, `HTML report ${existsSync(html) ? statSync(html).size : 0} bytes`],
    [parts > 0 && solid, `JSON report lists ${parts} module parts incl. solid-js`],
  ]);
}
