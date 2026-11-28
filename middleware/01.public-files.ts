import { defineMiddleware } from "void";

type Assets = { fetch(request: Request): Promise<Response> };

// With `target: "node"`, Void matches pages before it looks at dist/client:
// - the root `[id]` page would answer `/favicon.ico` with a 404, and
// - pages prerendered by `output: "static"` (dist/client/<path>.html) are
//   rendered again on every request instead of being served as files.
// Serve both from the client build first. On Cloudflare the asset layer
// already serves these files before the Worker runs.
export default defineMiddleware(async (c, next) => {
  const assets = (c.env as { ASSETS?: Assets } | undefined)?.ASSETS;
  const method = c.req.method;
  if (assets && (method === "GET" || method === "HEAD")) {
    const path = c.req.path;
    if (/^\/[^/]+\.[a-z0-9]+$/i.test(path)) {
      const response = await assets.fetch(c.req.raw);
      if (response.ok) return response;
    } else if (path !== "/" && !path.endsWith("/") && !path.includes(".") && !c.req.header("X-VoidPages")) {
      // Document requests only; client navigations (X-VoidPages) still run the loader.
      const url = new URL(c.req.url);
      url.pathname = `${path}.html`;
      const response = await assets.fetch(new Request(url, { method, headers: c.req.raw.headers }));
      if (response.ok) {
        const headers = new Headers(response.headers);
        headers.set("x-prerendered", "1");
        return new Response(response.body, { status: 200, headers });
      }
    }
  }
  await next();
});
