import { defineMiddleware } from "void";

// Google Fonts (Geist) for the Books pages. Kept out of void.config.ts `head`
// so /feature-tests pages (font-optimization) do not load Google Fonts.
const fontLinks = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400&display=swap",
  },
];

export default defineMiddleware(async (c, next) => {
  if (!c.req.path.startsWith("/feature-tests")) {
    const defaults = c.get("headDefaults") ?? {};
    c.set("headDefaults", { ...defaults, link: [...(defaults.link ?? []), ...fontLinks] });
  }
  await next();
});
