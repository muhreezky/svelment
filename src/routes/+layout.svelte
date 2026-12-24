<script lang="ts">
  import type { LayoutProps } from "./$types";
  import "../app.css";
  import { Header } from "#lib/components/ui/header/index.js";

  let { children }: LayoutProps = $props();
</script>

<Header />
{@render children?.()}
