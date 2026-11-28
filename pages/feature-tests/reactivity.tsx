import { createSignal } from "solid-js";

export const layout = "!plain";

declare global {
  interface Window {
    __reactivityRenders?: number;
  }
}

export default function ReactivityPage() {
  const [count, setCount] = createSignal(0);
  // Solid runs a component function once; only the {count()} text node updates.
  let renders = 0;
  renders += 1;
  if (typeof window !== "undefined") window.__reactivityRenders = (window.__reactivityRenders ?? 0) + 1;
  return (
    <>
      <h1>reactivity</h1>
      <button type="button" data-testid="increment" onClick={() => setCount((n) => n + 1)}>
        Count: <span data-testid="count">{count()}</span>
      </button>
      <p>Component renders: <span data-testid="renders">{renders}</span></p>
    </>
  );
}
