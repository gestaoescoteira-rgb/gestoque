import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      config(worker) {
        if (worker.targetEnvironment === "development" && worker.name === "gestoque-dev") {
          // Wrangler reads keep_vars from the root of the generated config.
          return { keep_vars: true };
        }
        return undefined;
      },
    }),
    tanstackStart({
      // Preserve the existing custom SSR error wrapper.
      server: { entry: "server" },
    }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
  ],
});
