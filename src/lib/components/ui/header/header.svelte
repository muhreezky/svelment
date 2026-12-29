<script lang="ts">
  import { ThemeToggle } from "#lib/components/ui/theme-toggle/index.js";
</script>

<nav
  class="flex items-center justify-between px-6 py-4 border-b border-border bg-background"
>
  <div class="flex items-center gap-4">
    <a href="/" class="text-lg font-semibold tracking-tight">Svelment</a>
  </div>
  <div class="flex items-center gap-2">
    <ThemeToggle />
  </div>
</nav>
