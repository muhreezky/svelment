<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";

	export interface AuthFormProps
		extends Omit<HTMLAttributes<HTMLDivElement>, "onsubmit"> {
		action: "sign-in" | "sign-up";
		error: string;
		loading: boolean;
		onsubmit: (data: { email: string; password: string }) => void;
	}
</script>

<script lang="ts">
	import { cn } from "#lib/utils.js";
	import { Input } from "#components/ui/input";
	import { Button } from "#components/ui/button";
	import * as Card from "#components/ui/card";

	let {
		class: className,
		action,
		error = "",
		loading = false,
		onsubmit,
		...restProps
	}: AuthFormProps = $props();

	let email = $state("");
	let password = $state("");

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		onsubmit({ email, password });
	}
</script>

<div class={cn("auth-form", className)} {...restProps}>
	<Card.Root>
		<Card.Header>
			<Card.Title>{action === "sign-in" ? "Sign in" : "Sign up"}</Card.Title>
		</Card.Header>
		<Card.Content>
			{#if error}
				<p class="text-destructive text-sm mb-4">{error}</p>
			{/if}
			<form method="POST" class="flex flex-col gap-3" onsubmit={handleSubmit}>
				<div class="flex flex-col gap-1">
					<label class="text-sm font-medium" for="auth-email">Email</label>
					<Input
						id="auth-email"
						type="email"
						bind:value={email}
						required
						class="w-full"
					/>
				</div>
				<div class="flex flex-col gap-1">
					<label class="text-sm font-medium" for="auth-password">
						Password
					</label>
					<Input
						id="auth-password"
						type="password"
						bind:value={password}
						required
						class="w-full"
					/>
				</div>
				<Button type="submit" disabled={loading}>
					{action === "sign-in" ? "Sign in" : "Create account"}
				</Button>
			</form>
		</Card.Content>
	</Card.Root>
</div>
