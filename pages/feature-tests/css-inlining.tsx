// Vite's `?inline` query returns the processed CSS as a string instead of
// emitting a stylesheet; the page writes it into an inline <style>.
import inlineCss from "@/feature-tests/css-inlining.css?inline";

export const layout = "!plain";

export default function CssInliningPage() {
  return (
    <>
      <style id="ft-inline-css" innerHTML={inlineCss} />
      <h1>css-inlining</h1>
      <div class="ft-inline-box" data-testid="inline-box">Styled by inline CSS</div>
    </>
  );
}
