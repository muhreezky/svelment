import type { EntityInfo } from "../../introspect.ts";
import type { FormSchema } from "../../form-schema.ts";
import { editableFields, formValue } from "./helpers.ts";

export function renderFormPage(
    info: EntityInfo,
    resource: string,
    action: string,
    entityImportPath: string,
    isEdit: boolean,
    itemInit: string,
    crudFormImportPath: string,
    schema: FormSchema,
): string {
    const fieldsJson = JSON.stringify(
        schema.fields.map((f) => ({
            name: f.name,
            label: f.label,
            type: f.type,
            inputType: f.inputType,
            required: f.required,
            minLength: f.minLength,
            maxLength: f.maxLength,
            email: f.email,
            unique: f.unique,
            messages: f.messages,
        })),
        null,
        2,
    );
    const editable = editableFields(info.fields);
    const formAction = isEdit ? "update" : "default";
    const repoCall = isEdit
        ? `await remult.repo(${info.entityName}).update(id, item);`
        : `await remult.repo(${info.entityName}).insert(item);`;
    return `<script lang="ts">
  import { remult } from "remult";
  import { ${info.entityName} } from "${entityImportPath}";
  import type { PageData, Actions } from "./\$types";
  import { CrudForm, type CrudField } from "${crudFormImportPath}";

  let data: PageData = $props();
  const item = ${itemInit} as unknown as Record<string, unknown>;

  const fields: CrudField[] = ${fieldsJson};

  let error = $state("");

  const actions: Actions = {
    ${formAction}: async ({ request, params }) => {
      const formData = await request.formData();
      ${isEdit ? "const id = params.id as string;" : ""}
      const item = new ${info.entityName}();
      ${editable
          .map((f) => `item.${f.name} = ${formValue(f, "formData")};`)
          .join("\n      ")}
      try {
        ${repoCall}
      } catch (e) {
        error = e instanceof Error ? e.message : "Save failed";
        return { error };
      }
    },
  };
</script>

<CrudForm
  entityName="${info.entityName}"
  resource="${resource}"
  action="${action}"
  {item}
  {fields}
  {error}
/>

<style>
  form { display: flex; flex-direction: column; gap: 0.75rem; max-width: 400px; margin-top: 1rem; }
</style>
`;
}
