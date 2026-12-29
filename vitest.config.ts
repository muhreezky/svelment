import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: ["**/node_modules/**", "**/.agents/**", "**/.claude/**", "**/.svelte-kit/**", "**/dist/**", "**/build/**"],
    include: ["cli/**/*.test.ts", "src/**/*.test.ts"],
  },
});
