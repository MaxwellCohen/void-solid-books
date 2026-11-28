import { defineHead } from "void";

// The preload Link *response header* comes from void.config.ts routing.headers.
export const prerender = false;
export const head = defineHead(() => ({
  title: "early-hints",
  link: [{ rel: "stylesheet", href: "/vendor/early-hints.css" }],
}));
