<script lang="ts">
	import { Button } from "#lib/components/ui/button/index.js";
	import SunIcon from "@lucide/svelte/icons/sun";
	import MoonIcon from "@lucide/svelte/icons/moon";

	const stored = typeof document !== "undefined" ? localStorage.getItem("theme") : null;
	const systemDark = typeof document !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
	let dark = $state(
		stored === "dark" || (stored === null && systemDark),
	);

	$effect(() => {
		if (typeof document !== "undefined") {
			document.documentElement.classList.toggle("dark", dark);
			localStorage.setItem("theme", dark ? "dark" : "light");
		}
	});

	function toggle() {
		dark = !dark;
	}
</script>

<Button
	size="icon"
	class="rounded-full hover:cursor-pointer"
	onclick={toggle}
	aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
>
	{#if dark}
		<SunIcon data-icon="inline-start" />
	{:else}
		<MoonIcon data-icon="inline-start" />
	{/if}
	<span class="sr-only">{dark ? "Dark mode" : "Light mode"}</span>
</Button>
