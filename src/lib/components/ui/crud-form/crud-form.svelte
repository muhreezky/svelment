<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";

	export interface CrudField {
		name: string;
		label: string;
		type: "string" | "number" | "boolean" | "date";
		inputType: "text" | "email" | "number" | "date" | "checkbox";
		required: boolean;
		minLength?: number;
		maxLength?: number;
		email: boolean;
		unique: boolean;
		messages: string[];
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
	import { Input } from "#components/ui/input";
	import { Button } from "#components/ui/button";
	import { Card } from "#components/ui/card";
	import { CardHeader } from "#components/ui/card";
	import { CardTitle } from "#components/ui/card";
	import { CardContent } from "#components/ui/card";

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
					{#if f.inputType === "checkbox"}
						<div class="flex items-center gap-2">
							<input
								type="checkbox"
								bind:checked={item[f.name] as boolean}
								id={f.name}
							/>
							<label class="text-sm" for={f.name}>
								{f.label}
							</label>
						</div>
					{:else}
						<div class="flex flex-col gap-1">
							<label class="text-sm font-medium" for={f.name}>
								{f.label}
							</label>
							<Input
								id={f.name}
								type={f.inputType}
								bind:value={item[f.name] as string}
								class="w-full"
							/>
							{#each f.messages as msg}
								<p class="text-destructive text-xs mt-1">{msg}</p>
							{/each}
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
