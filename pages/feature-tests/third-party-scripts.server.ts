import { defineHead } from "void";

// Void's head() emits the tag; `defer` keeps it from blocking parsing.
export const head = defineHead(() => ({
  title: "third-party-scripts",
  script: [{ src: "/vendor/fake-third-party.js", defer: "" }],
}));
