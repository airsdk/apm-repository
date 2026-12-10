import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
  resolve: {
    alias: {
      components: path.resolve(rootDir, "components"),
      lib: path.resolve(rootDir, "lib"),
      types: path.resolve(rootDir, "types"),
      pages: path.resolve(rootDir, "pages"),
      generated: path.resolve(rootDir, "generated"),
    },
  },
});
