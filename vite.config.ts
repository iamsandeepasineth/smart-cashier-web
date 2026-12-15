import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode, isSsrBuild }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react(), tailwindcss()],
    build: isSsrBuild
      ? { outDir: "dist-ssr", emptyOutDir: true }
      : {
          // manifest.json lets scripts/prerender.mjs find the built Sinhala font stylesheet.
          manifest: true,
          rollupOptions: {
            input: {
              index: "index.html",
              // Linked only from /si/ pages, so English visitors never download the Sinhala font.
              "fonts-si": "src/fonts-si.css",
            },
          },
        },
  };
});
