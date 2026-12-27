<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";

	export interface CrudColumn {
		key: string;
		label: string;
		type?: "string" | "number" | "boolean" | "date";
	}

	export interface CrudListProps extends HTMLAttributes<HTMLDivElement> {
		entityName: string;
		resource: string;
		columns: CrudColumn[];
		items: Record<string, unknown>[];
		onEdit?: (id: string) => void;
		onDelete?: (id: string) => void;
	}
</script>

<script lang="ts">
	import { cn } from "#lib/utils.js";
	import * as Table from "#components/ui/table";
	import { Button } from "#components/ui/button";
	import { Badge } from "#components/ui/badge";

	let {
		class: className,
		entityName,
		resource,
		columns,
		items,
		onEdit,
		onDelete,
		...restProps
	}: CrudListProps = $props();

	const labelFor = (name: string) =>
		name.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();
</script>

<div class={cn("admin-page", className)} {...restProps}>
	<h1 class="text-xl font-semibold mb-2">{labelFor(entityName)}s</h1>
	<p class="mb-4">
		<a href="./{resource}/new" class="text-primary underline-offset-4 hover:underline">
			New {labelFor(entityName)}
		</a>
	</p>

	<Table.Root class="w-full">
		<Table.Header>
			<Table.Row>
				{#each columns as col}
					<Table.Head>{col.label}</Table.Head>
				{/each}
				<Table.Head>Actions</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each items as item (String(item.id))}
				<Table.Row>
					{#each columns as col}
						<Table.Cell>
						{#if col.type === "boolean"}
							<Badge variant="secondary">{String(item[col.key])}</Badge>
						{:else}
							{item[col.key] ?? "-"}
						{/if}
					</Table.Cell>
					{/each}
					<Table.Cell>
						<div class="flex items-center gap-2">
							{#if onEdit}
								<Button size="sm" variant="outline" onclick={() => onEdit(String(item.id))}
									>Edit</Button
								>
							{/if}
							{#if onDelete}
								<Button size="sm" variant="destructive" onclick={() => onDelete(String(item.id))}
									>Delete</Button
								>
							{/if}
						</div>
					</Table.Cell>
				</Table.Row>
			{:else}
				<Table.Row>
					<Table.Cell colspan={columns.length + 1}>
						No {labelFor(entityName).toLowerCase()}s found.
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>

<style>
	.admin-page {
		padding: 1.5rem;
		max-width: 900px;
	}
</style>
