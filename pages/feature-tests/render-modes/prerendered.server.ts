import { defineHandler } from "void";
import type { InferProps } from "void";

export const prerender = true;

export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ mode: "prerendered", renderedAt: new Date().toISOString() }));
