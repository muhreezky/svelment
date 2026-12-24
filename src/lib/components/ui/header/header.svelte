<script lang="ts">
	import { Button } from "#lib/components/ui/button/index.js";
	import { Separator } from "#lib/components/ui/separator/index.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { ThemeToggle } from "#lib/components/ui/theme-toggle/index.js";
</script>

<nav class="flex items-center justify-between px-6 py-4 border-b border-border bg-background">
	<div class="flex items-center gap-4">
		<Badge variant="outline">svelment</Badge>
		<Separator orientation="vertical" class="size-6" />
		<Badge variant="secondary">Public Landing</Badge>
	</div>
	<div class="flex items-center gap-2">
		<ThemeToggle />
		<Button variant="outline" size="sm">Sign in</Button>
		<Button size="sm">Get started</Button>
	</div>
</nav>
