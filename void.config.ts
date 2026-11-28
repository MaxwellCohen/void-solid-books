import { defineConfig } from "void/config";

const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((t==="system"||!t)&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default defineConfig({
  // Default Void target: Cloudflare Workers, deployed with `void deploy`.
  cloudflare: { name: "void-solid-books", workers_dev: true, preview_urls: false, routes: [] },
  worker: { compatibility_date: "2026-11-01", compatibility_flags: ["nodejs_compat"] },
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
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400&display=swap",
      },
    ],
    script: [{ innerHTML: themeScript }],
  },
});
