import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { voidSolid } from "@void/solid/plugin";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig, type PluginOption } from "vite";
import { imagetools } from "vite-imagetools";
import { voidPlugin } from "void";

// `ANALYZE=1 npm run build` writes bundle reports (feature-tests/bundle-analysis).
function bundleReports(): PluginOption[] {
  if (!process.env.ANALYZE) return [];
  const report = (template: "treemap" | "raw-data", filename: string) => ({
    ...visualizer({ template, filename, gzipSize: true }),
    // Only the browser bundle matters for the report.
    applyToEnvironment: (environment: { name: string }) => environment.name === "client",
  });
  return [
    report("treemap", "feature-tests/.output/bundle-report.html"),
    report("raw-data", "feature-tests/.output/bundle-report.json"),
  ];
}

export default defineConfig({
  plugins: [tailwindcss(), imagetools(), voidPlugin(), voidSolid(), ...bundleReports()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: { port: 4340, strictPort: true },
  preview: { port: 4341, strictPort: true },
});
