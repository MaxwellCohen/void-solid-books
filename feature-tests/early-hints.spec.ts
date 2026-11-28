import { request } from "node:http";
import { BASE, PORT, check, type Ctx, type Meta } from "./lib.ts";

export const meta: Meta = {
  claimedLabel: "manual",
  method:
    "hand-written `Link: </vendor/early-hints.css>; rel=preload; as=style` response header via void.config.ts `routing.headers`; Void sends no 103 and no automatic preload Link headers - https://void.cloud/guide/edge/headers",
};

function get(path: string): Promise<{ informational: number[]; headers: Record<string, string | string[] | undefined> }> {
  return new Promise((resolve, reject) => {
    const informational: number[] = [];
    const req = request({ host: "localhost", port: PORT, path }, (res) => {
      res.resume();
      res.on("end", () => resolve({ informational, headers: res.headers }));
    });
    req.on("information", (info) => informational.push(info.statusCode));
    req.on("error", reject).end();
  });
}

export async function run(_ctx: Ctx) {
  const page = await get("/feature-tests/early-hints");
  const books = await get("/");
  const link = String(page.headers.link ?? "");
  const target = link.match(/<([^>]+)>/)?.[1];
  const asset = target ? await fetch(new URL(target, BASE)) : null;
  const outcome = check([
    [/rel=preload/.test(link), `preload Link header: ${link}`],
    [asset?.status === 200, `preloaded asset ${target} -> ${asset?.status}`],
  ]);
  outcome.evidence += ` | 103 responses: ${page.informational.length} (none expected from @hono/node-server); default Books page Link header: ${books.headers.link ?? "none"}`;
  return outcome;
}
