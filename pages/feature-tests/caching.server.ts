import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import { recordHit } from "@/feature-tests/caching-hits";

// Rendered per request; void.config.ts `routing.headers` adds
// `Cache-Control: public, max-age=5` so browsers and shared caches reuse it.
export const prerender = false;

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(() => ({ renderedAt: new Date().toISOString(), hit: recordHit() }));

export const head = defineHead(() => ({ title: "caching" }));
