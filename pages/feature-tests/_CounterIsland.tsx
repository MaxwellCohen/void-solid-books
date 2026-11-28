import { createSignal } from "solid-js";

export default function CounterIsland() {
  const [count, setCount] = createSignal(0);
  return (
    <button type="button" data-testid="island-button" onClick={() => setCount((n) => n + 1)}>
      Island clicks: <span data-testid="island-count">{count()}</span>
    </button>
  );
}
