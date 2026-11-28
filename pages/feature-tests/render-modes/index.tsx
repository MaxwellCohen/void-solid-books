export const layout = "!plain";

export default function RenderModesPage() {
  return (
    <>
      <h1>render-modes</h1>
      <ul>
        <li><a href="/feature-tests/render-modes/prerendered">prerendered (build-time SSG)</a></li>
        <li><a href="/feature-tests/render-modes/ssr">server-rendered per request</a></li>
        <li><a href="/feature-tests/render-modes/client">client-only (ssr = false)</a></li>
      </ul>
    </>
  );
}
