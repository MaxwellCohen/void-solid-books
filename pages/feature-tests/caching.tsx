import type { Props } from "./caching.server";

export const layout = "!plain";

export default function CachingPage(props: Props) {
  return (
    <>
      <h1>caching</h1>
      <p>Rendered at <time data-testid="rendered-at">{props.renderedAt}</time> (loader run #{props.hit})</p>
    </>
  );
}
