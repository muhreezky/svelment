<script lang="ts">
	import { AuthForm } from "#lib/components/ui/auth-form/index.js";
	import { createAuthClient } from "better-auth/svelte";
	import { goto, invalidateAll } from "$app/navigation";

	const authClient = createAuthClient();

	let error = $state("");
	let loading = $state(false);

	async function onSignIn({ email, password }: { email: string; password: string }) {
		error = "";
		loading = true;
		try {
			const res = await authClient.signIn.email({ email, password });
			if (res.error) {
				error = res.error.message ?? "Sign in failed";
				return;
			}
			await invalidateAll();
			await goto("/admin");
		} catch (e) {
			error = e instanceof Error ? e.message : "Sign in failed";
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex items-center justify-center min-h-screen px-6">
	<AuthForm
		action="sign-in"
		{error}
		{loading}
		onsubmit={onSignIn}
		class="max-w-md w-full"
	/>
</div>
