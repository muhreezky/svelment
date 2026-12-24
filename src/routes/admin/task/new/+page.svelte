<script lang="ts">
  import { remult } from "remult";
  import { Task } from "../../../../shared/entities/Task";
  import type { PageData, Actions } from "./$types";

  let data: PageData = $props();
  const item = new Task();

  let error = $state("");

  const actions: Actions = {
    default: async ({ request, params }) => {
      const formData = await request.formData();
      
      const item = new Task();
      item.title = formData.get("title") as string;
      item.description = formData.get("description") as string;
      item.completed = formData.get("completed") === "on";
      try {
        await remult.repo(Task).insert(item);
      } catch (e) {
        error = e instanceof Error ? e.message : "Save failed";
        return { error };
      }
    },
  };
</script>

<h1>Create Task</h1>
{#if error}
  <p style="color:red">{error}</p>
{/if}
<form method="POST">
  <input type="text" bind:value={item.title} />
<input type="text" bind:value={item.description} />
<label class="checkbox">
        <input type="checkbox" bind:checked={item.completed} /> Completed
      </label>
  <button type="submit">Save</button>
  <a href="./">Cancel</a>
</form>

<style>
  form { display: flex; flex-direction: column; gap: 0.75rem; max-width: 400px; margin-top: 1rem; }
  label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9rem; }
  input { padding: 0.4rem; font-size: 1rem; }
  button { padding: 0.5rem 1rem; font-size: 1rem; cursor: pointer; }
  a { color: #2563eb; text-decoration: underline; margin-left: 0.5rem; }
</style>
