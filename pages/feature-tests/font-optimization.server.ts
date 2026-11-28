import { defineHead } from "void";
// Hashed URL of the self-hosted Fontsource file, the same file the @font-face
// rule in @fontsource/geist/400.css points to.
import geistLatin400 from "@fontsource/geist/files/geist-latin-400-normal.woff2?url";

export const head = defineHead(() => ({
  title: "font-optimization",
  link: [{ rel: "preload", href: geistLatin400, as: "font", type: "font/woff2", crossorigin: "" }],
}));
