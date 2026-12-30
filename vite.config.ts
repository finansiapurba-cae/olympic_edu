import { sceneArt } from "./scripts/scene-art";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { publicPages } from "./scripts/public-pages";

// `npm run build:single` membuat satu file HTML mandiri (dist-single/index.html).
sceneArt();
export default defineConfig(({ mode }) => ({
  plugins: [react(), publicPages(mode === "single"), ...(mode === "single" ? [viteSingleFile()] : [])],
  base: mode === "single" ? "./" : "/",
  build: mode === "single" ? { outDir: "dist-single" } : {},
}));
