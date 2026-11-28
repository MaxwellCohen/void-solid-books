export const layout = "!plain";

export default function MultiHostPage() {
  return (
    <>
      <h1>multi-host-deployment</h1>
      <p>
        Build-time feature. <code>void.config.ts</code> sets <code>target</code> from <code>VOID_TARGET</code>
        (default <code>node</code>). The test builds for <code>node</code>, <code>bun</code>, <code>deno</code> and
        <code>cloudflare</code> and checks each output directory.
      </p>
    </>
  );
}
