import type { JSX } from "solid-js";

// Minimal layout for /feature-tests pages: no app.css, no Books shell, so each
// feature page ships only what the feature under test needs.
export default function PlainLayout(props: { children: JSX.Element }) {
  return (
    <main style={{ "font-family": "system-ui, sans-serif", "max-width": "48rem", margin: "2rem auto", padding: "0 1rem" }}>
      <p><a href="/feature-tests">All feature tests</a></p>
      {props.children}
    </main>
  );
}
