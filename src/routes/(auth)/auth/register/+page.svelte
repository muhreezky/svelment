<script lang="ts">
	import { AuthForm } from "#lib/components/ui/auth-form/index.js";
	import * as Card from "#lib/components/ui/card/index.js";
	import { createAuthClient } from "better-auth/svelte";
	import { invalidateAll } from "$app/navigation";
	import type { PageData } from "./$types";

	let data: PageData = $props();

	const authClient = createAuthClient();

	let error = $state("");
	let loading = $state(false);

	async function onSignUp({ email, password }: { email: string; password: string }) {
		error = "";
		loading = true;
		try {
			const res = await authClient.signUp.email({ email, name: email.split("@")[0], password });
			if (res.error) {
				error = res.error.message ?? "Sign up failed";
				return;
			}
			await invalidateAll();
		} catch (e) {
			error = e instanceof Error ? e.message : "Sign up failed";
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex items-center justify-center min-h-screen px-6">
	{#if data.enabled}
		<AuthForm
			action="sign-up"
			{error}
			{loading}
			onsubmit={onSignUp}
			class="max-w-md w-full"
		/>
	{:else}
		<Card.Root class="max-w-md w-full">
			<Card.Header>
				<Card.Title>Registration disabled</Card.Title>
			</Card.Header>
			<Card.Content>
				<p>Public registration is disabled. Ask an administrator to create an account.</p>
			</Card.Content>
		</Card.Root>
	{/if}
</div>
