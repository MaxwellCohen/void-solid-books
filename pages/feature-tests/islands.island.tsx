import CounterIsland from "./_CounterIsland" with { island: "load" };
import StaticPanel from "./_StaticPanel";

export const layout = "!plain";

export default function IslandsPage() {
  return (
    <>
      <h1>islands</h1>
      <StaticPanel />
      <CounterIsland />
    </>
  );
}
