import type { Props } from "./target.server";

export const layout = "!plain";

export default function PrefetchTarget(props: Props) {
  return (
    <>
      <h1 data-testid="target-heading">Prefetch target</h1>
      <p>Loaded at {props.loadedAt}</p>
    </>
  );
}
