import { defineMiddleware } from "void";

// With `target: "node"`, Void runs pages before falling back to files from
// public/, so the root `[id]` page would answer `/favicon.ico` with a 404.
// Serve file-like paths (`/name.ext`) from the client build first. On
// Cloudflare the asset layer already serves these before the Worker runs.
export default defineMiddleware(async (c, next) => {
  const assets = (c.env as { ASSETS?: { fetch(request: Request): Promise<Response> } } | undefined)?.ASSETS;
  if (
    assets &&
    (c.req.method === "GET" || c.req.method === "HEAD") &&
    /^\/[^/]+\.[a-z0-9]+$/i.test(c.req.path)
  ) {
    const response = await assets.fetch(c.req.raw);
    if (response.ok) return response;
  }
  await next();
});
