import { For } from "solid-js";
import { featureIds } from "@/feature-tests/features";

export const layout = "!plain";

export default function FeatureTestsIndex() {
  return (
    <>
      <h1>Feature tests</h1>
      <ul>
        <For each={featureIds}>{(id) => <li><a href={`/feature-tests/${id}`}>{id}</a></li>}</For>
      </ul>
    </>
  );
}
