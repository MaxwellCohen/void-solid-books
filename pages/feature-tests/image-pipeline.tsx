// vite-imagetools turns query imports into resized avif/webp files at build time.
import heroSrcset from "@/feature-tests/hero.jpg?w=480;960;1440&format=avif&as=srcset";
import heroMeta from "@/feature-tests/hero.jpg?w=960&format=avif&as=metadata";

export const layout = "!plain";

function Picture(props: { id: string; loading: "eager" | "lazy" }) {
  return (
    <img
      data-testid={props.id}
      src={heroMeta.src}
      srcset={heroSrcset}
      sizes="(max-width: 48rem) 100vw, 48rem"
      width={heroMeta.width}
      height={heroMeta.height}
      loading={props.loading}
      decoding="async"
      alt="Gradient test image"
      style={{ "max-width": "100%", height: "auto" }}
    />
  );
}

export default function ImagePipelinePage() {
  return (
    <>
      <h1>image-pipeline</h1>
      <Picture id="hero" loading="eager" />
      <div style={{ height: "3000px" }} />
      <Picture id="offscreen" loading="lazy" />
    </>
  );
}
