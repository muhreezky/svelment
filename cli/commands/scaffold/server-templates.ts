import type { EntityInfo } from "../../introspect.ts";
import { editableFields, formValue, listFields, label } from "./helpers.ts";

export function renderListServer(
    info: EntityInfo,
    entityImportPath: string,
): string {
    return `import { remult } from "remult";
import { ${info.entityName} } from "${entityImportPath}";
import type { PageServerLoad } from "./\$types";

export const load: PageServerLoad = async () => {
  const items = await remult.repo(${info.entityName}).find();
  return { items };
};
`;
}

export function renderListPage(
    info: EntityInfo,
    resource: string,
    entityImportPath: string,
    crudListImportPath: string,
): string {
    const fields = listFields(info.fields);
    const columns = fields.map((f) => ({
        key: f.name,
        label: label(f.name),
        type: f.type,
    }));
    const columnsJson = JSON.stringify(columns, null, 2);
    return `<script lang="ts">
  import type { PageData } from "./\$types";
  import { invalidateAll } from "\$app/navigation";
  import { remult } from "remult";
  import { ${info.entityName} } from "${entityImportPath}";
  import { CrudList, type CrudColumn } from "${crudListImportPath}";

  let data: PageData = $props();
  const items = $derived((data.items ?? []) as unknown as Record<string, unknown>[]);

  const columns: CrudColumn[] = ${columnsJson};

  async function deleteItem(id: string) {
    if (!confirm("Delete this item?")) return;
    await remult.repo(${info.entityName}).delete(id);
    await invalidateAll();
  }
</script>

<CrudList
  entityName="${info.entityName}"
  resource="${resource}"
  {columns}
  {items}
  onEdit={(id) => {
    location.href = "./${resource}/" + id;
  }}
  onDelete={deleteItem}
/>

<style>
  .admin-page { padding: 1.5rem; max-width: 900px; }
</style>
`;
}

export function renderCreateServer(
    info: EntityInfo,
    entityImportPath: string,
): string {
    const fields = editableFields(info.fields);
    const fieldAssignments = fields
        .map((f) => `${f.name}: ${formValue(f)}`)
        .join(",\n    ");
    return `import { remult } from "remult";
import { ${info.entityName} } from "${entityImportPath}";
import type { Actions } from "./\$types";

export const actions: Actions = {
  default: async ({ request }) => {
    const data = await request.formData();
    await remult.repo(${info.entityName}).insert({
      ${fieldAssignments}
    });
  },
};
`;
}

export function renderEditServer(
    info: EntityInfo,
    entityImportPath: string,
): string {
    const fields = editableFields(info.fields);
    const fieldAssignments = fields
        .map((f) => `${f.name}: ${formValue(f)}`)
        .join(",\n    ");
    return `import { remult } from "remult";
import { ${info.entityName} } from "${entityImportPath}";
import type { Actions, PageServerLoad } from "./\$types";

export const load: PageServerLoad = async ({ params }) => {
  const item = await remult.repo(${info.entityName}).findFirst({
    id: params.id as string,
  });
  return { item };
};

export const actions: Actions = {
  update: async ({ request, params }) => {
    const data = await request.formData();
    await remult.repo(${info.entityName}).update(params.id as string, {
      ${fieldAssignments}
    });
  },
  delete: async ({ params }) => {
    await remult.repo(${info.entityName}).delete(params.id as string);
  },
};
`;
}
