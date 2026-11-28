import { defineHandler } from "void";
import type { InferProps } from "void";

export const prerender = false;
export const ssr = false;

export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ mode: "client", renderedAt: new Date().toISOString() }));
