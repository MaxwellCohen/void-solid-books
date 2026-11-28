import type { Props } from "./streaming-ssr.server";

export const layout = "!plain";

export default function StreamingPage(props: Props) {
  return (
    <>
      <h1>streaming-ssr</h1>
      <p data-testid="fast">{props.fast}</p>
      <div data-testid="slow">
        {props.slow.loading ? (
          <p>Loading slow value...</p>
        ) : props.slow.error ? (
          <p>Failed: {props.slow.error.message}</p>
        ) : (
          <p>{props.slow.value?.message}</p>
        )}
      </div>
    </>
  );
}
