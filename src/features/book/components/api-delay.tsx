import { createSignal } from "solid-js";
import { Range } from "@/components/ui/range";
import {
  API_DELAY_VALUES,
  buildHref,
  formatApiDelay,
  getApiDelayMs,
} from "@/lib/url-state";
import { useReplaceNavigate, useSearchParams } from "@/lib/void-nav";

export function ApiDelay(props: { idPrefix: string }) {
  const searchParams = useSearchParams();
  const navigate = useReplaceNavigate();
  const [draft, setDraft] = createSignal<number>();
  const committed = () => getApiDelayMs(searchParams());
  const value = () => draft() ?? committed();

  return (
    <Range
      hint={
        <>
          <span>Off</span>
          <span>3s</span>
        </>
      }
      id={`${props.idPrefix}-api-delay`}
      label="API delay"
      onCommit={(next) => {
        setDraft(undefined);
        void navigate(
          buildHref({
            ...searchParams(),
            delay: next === 0 ? undefined : String(next),
          }),
        );
      }}
      onValueChange={setDraft}
      readout={formatApiDelay(value())}
      value={value()}
      values={API_DELAY_VALUES}
    />
  );
}
