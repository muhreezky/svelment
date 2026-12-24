<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";

	export interface CrudField {
		name: string;
		type: "string" | "number" | "boolean" | "date";
		email?: boolean;
		required?: boolean;
	}

	export interface CrudFormProps extends HTMLAttributes<HTMLDivElement> {
		entityName: string;
		resource: string;
		action: "Create" | "Edit";
		item: Record<string, unknown>;
		fields: CrudField[];
		error: string;
	}
</script>

<script lang="ts">
	import { cn } from "#lib/utils.js";
	import { Input } from "../input";
	import { Button } from "../button";
	import { Card } from "../card";
	import { CardHeader } from "../card";
	import { CardTitle } from "../card";
	import { CardContent } from "../card";

	let {
		class: className,
		entityName,
		resource,
		action,
		item,
		fields,
		error,
		...restProps
	}: CrudFormProps = $props();

	const labelFor = (name: string) =>
		name.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();

	const inputType = (f: CrudField) => {
		if (f.type === "boolean") return "checkbox";
		if (f.type === "date") return "date";
		if (f.type === "number") return "number";
		return f.email ? "email" : "text";
	};
</script>

<div class={cn("max-w-lg mx-auto mt-6", className)} {...restProps}>
	<Card>
		<CardHeader>
			<CardTitle>{action} {labelFor(entityName)}</CardTitle>
		</CardHeader>
		<CardContent>
			{#if error}
				<p class="text-destructive text-sm mb-4">{error}</p>
			{/if}
			<form method="POST" class="flex flex-col gap-3">
				{#each fields as f}
					{#if f.type === "boolean"}
						<div class="flex items-center gap-2">
							<input
								type="checkbox"
								bind:checked={item[f.name] as boolean}
								id={f.name}
							/>
							<label class="text-sm" for={f.name}>
								{labelFor(f.name)}
							</label>
						</div>
					{:else}
						<div class="flex flex-col gap-1">
							<label class="text-sm font-medium" for={f.name}>
								{labelFor(f.name)}
							</label>
							<Input
								id={f.name}
								type={inputType(f)}
								bind:value={item[f.name] as string}
								class="w-full"
							/>
						</div>
					{/if}
				{/each}
				<Button type="submit">Save</Button>
				<a href="./" class="text-sm text-muted-foreground underline-offset-4 hover:underline">
					Cancel
				</a>
			</form>
		</CardContent>
	</Card>
</div>
