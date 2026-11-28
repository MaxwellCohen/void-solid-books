import { defineConfig } from "void/config";

const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((t==="system"||!t)&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default defineConfig({
  // Serve the production build with Node (`node dist/ssr/index.js`) instead of
  // the default Cloudflare Workers target.
  // VOID_TARGET lets the feature tests build the same app for other hosts.
  target: (process.env.VOID_TARGET as "node" | "cloudflare" | "bun" | "deno" | undefined) ?? "node",
  // Build-time SSG for pages that opt in with `export const prerender = true`
  // is only available through `output: "static"` on non-Cloudflare targets.
  // Pages that need a request stay server-rendered (`prerender = false`, or
  // dynamic pages without getPrerenderPaths()).
  output: "static",
  head: {
    title: "Solid Books",
    titleTemplate: "%s · Void Solid Books",
    htmlAttrs: { lang: "en" },
    bodyAttrs: {
      class: "bg-surface text-black antialiased dark:bg-surface-dark dark:text-white",
    },
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
    ],
    link: [
      { rel: "icon", href: "/favicon.ico" },
    ],
    script: [{ innerHTML: themeScript }],
  },
  routing: {
    headers: {
      // feature-tests/caching: HTTP caching of a loader-rendered page.
      "/feature-tests/caching": ["Cache-Control: public, max-age=5"],
      // feature-tests/early-hints: hand-written preload Link header.
      "/feature-tests/early-hints": [
        "Link: </vendor/early-hints.css>; rel=preload; as=style",
      ],
    },
  },
});
