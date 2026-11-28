import { defineHandler } from "void";
import { readHits } from "@/feature-tests/caching-hits";

export const GET = defineHandler((c) => {
  c.header("Cache-Control", "no-store");
  return { hits: readHits() };
});
