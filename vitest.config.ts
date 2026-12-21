import { resolve } from "node:path";
import { configDefaults, defineConfig } from "vitest/config";

const sharedAlias = {
  "@": resolve(import.meta.dirname, "./src"),
};

const sharedExclude = [...configDefaults.exclude, "e2e/**", "dist/**", ".next/**"];

export default defineConfig({
  resolve: {
    alias: sharedAlias,
  },
  test: {
    globals: false,
    isolate: true,
    clearMocks: true,
    restoreMocks: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/**/*.test.ts"],
          exclude: sharedExclude,
        },
      },
      {
        extends: true,
        test: {
          name: "components",
          environment: "jsdom",
          setupFiles: ["./vitest.setup.ts"],
          include: ["tests/**/*.test.tsx"],
          exclude: sharedExclude,
        },
      },
    ],
  },
});
