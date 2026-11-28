import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { voidSolid } from "@void/solid/plugin";
import { defineConfig } from "vite";
import { voidPlugin } from "void";

export default defineConfig({
  plugins: [tailwindcss(), voidPlugin(), voidSolid()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: { port: 4340, strictPort: true },
  preview: { port: 4341, strictPort: true },
});
