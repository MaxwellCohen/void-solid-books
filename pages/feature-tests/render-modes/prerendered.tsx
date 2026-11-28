import type { Props } from "./prerendered.server";

export const layout = "!plain";

export default function RenderMode(props: Props) {
  return (
    <>
      <h1>render-modes: {props.mode}</h1>
      <p>Rendered at <time data-testid="rendered-at">{props.renderedAt}</time></p>
    </>
  );
}
