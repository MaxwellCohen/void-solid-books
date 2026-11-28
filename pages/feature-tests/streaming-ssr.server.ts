import { defer, defineHandler } from "void";
import type { InferProps } from "void";

export const prerender = false;
export const STREAM_DELAY_MS = 2000;

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(() => ({
  fast: "FAST_VALUE_READY",
  slow: defer(async () => {
    await new Promise((resolve) => setTimeout(resolve, STREAM_DELAY_MS));
    return { message: "SLOW_VALUE_STREAMED", at: new Date().toISOString() };
  }),
}));
