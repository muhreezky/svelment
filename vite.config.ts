import adapter from "@sveltejs/adapter-auto";
import type { KIT_ROUTES } from "#lib/ROUTES.ts";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { kitRoutes } from "vite-plugin-kit-routes";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
      // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapters for a list.
      // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
      adapter: adapter(),
    }),
    kitRoutes<KIT_ROUTES>(),
    tailwindcss(),
  ],
});
