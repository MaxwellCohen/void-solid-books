// Fontsource self-hosts Geist: its CSS has @font-face with font-display: swap
// and the woff2 files are bundled into /assets.
import "@fontsource/geist/400.css";

export const layout = "!plain";

export default function FontOptimizationPage() {
  return (
    <>
      <h1>font-optimization</h1>
      <p data-testid="font-text" style={{ "font-family": "'Geist', sans-serif", "font-size": "1.5rem" }}>
        Self-hosted Geist via Fontsource
      </p>
    </>
  );
}
