import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolves the "@/" alias declared in tsconfig.json (native in Vite 8)
    tsconfigPaths: true,
    alias: {
      // "server-only" is provided by Next.js at build time; in tests, server code is allowed
      "server-only": fileURLToPath(
        new URL(
          "./node_modules/next/dist/compiled/server-only/empty.js",
          import.meta.url,
        ),
      ),
    },
  },
  test: {
    // Domain classes only: no browser environment needed (see F8)
    environment: "node",
  },
});
