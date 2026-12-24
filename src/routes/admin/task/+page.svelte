<script lang="ts">
  import type { PageData } from "./$types";
  import { invalidateAll } from "$app/navigation";
  import { remult } from "remult";
  import { Task } from "../../../shared/entities/Task";

  let data: PageData = $props();
  const items = $derived((data.items ?? []) as Task[]);

  async function deleteItem(id: string) {
    if (!confirm("Delete this item?")) return;
    await remult.repo(Task).delete(id);
    await invalidateAll();
  }
</script>

<div class="admin-page">
  <h1>Tasks</h1>
  <p><a href="./task/new">New Task</a></p>

  <table>
    <thead>
      <tr><th>Title</th><th>Description</th><th>Completed</th><th>Created At</th></tr>
    </thead>
    <tbody>
      {#each items as item (item.id)}
        <tr>
          <td>{item.title}</td><td>{item.description}</td><td>{item.completed}</td><td>{item.createdAt}</td>
          <td>
            <a href="./task/{item.id}">Edit</a>
            <button onclick={() => deleteItem(item.id)}>Delete</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .admin-page { padding: 1.5rem; max-width: 900px; }
  h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
  th, td { border: 1px solid #ccc; padding: 0.5rem; text-align: left; }
  a { color: #2563eb; text-decoration: underline; }
  a:hover { text-decoration: none; }
  button { background: #ef4444; color: #fff; border: none; padding: 0.25rem 0.5rem; cursor: pointer; }
  button:hover { background: #dc2626; }
</style>
