import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolves the "@/" alias declared in tsconfig.json (native in Vite 8)
    tsconfigPaths: true,
  },
  test: {
    // Domain classes only: no browser environment needed (see F8)
    environment: "node",
  },
});
