import {
    readFileSync,
    writeFileSync,
    mkdirSync,
    statSync,
} from "fs";
import { join, relative, resolve } from "path";
import {
    introspectEntity,
    type EntityInfo,
} from "./introspect.ts";
import { buildFormSchema, type FormSchema } from "./form-schema.ts";

/** Path to the Remult API config file. */
const API_PATH = join("src", "server", "api.ts");

/** Default directory for newly generated entities. */
const ENTITIES_DIR = join("src", "shared", "entities");

/**
 * Generate CRUD admin pages for a Remult entity.
 *
 * Reads the entity source file (defaulting to
 * `src/shared/entities/<EntityName>.ts`, creating it with a minimal
 * `@Entity` definition when absent), introspects its fields, and writes
 * SvelteKit route files under `src/routes/(panel)/admin/<resource>/` that
 * provide list, create and edit pages backed by `remult.repo(Entity)`.
 *
 * The generated files use plain Svelte HTML elements so they build without
 * requiring any additional UI library to be installed.
 */
export async function scaffold(options: {
    entityName: string;
}): Promise<void> {
    const { entityName } = options;
    const rootDir = process.cwd();
    const entityPath = join(ENTITIES_DIR, `${entityName}.ts`);
    const absEntityPath = resolve(rootDir, entityPath);

    // Create a minimal entity file when none exists yet.
    if (!fsExists(absEntityPath)) {
        mkdirSync(join(rootDir, ENTITIES_DIR), { recursive: true });
        writeFileSync(
            absEntityPath,
            renderEntityFile(entityName),
        );
        console.log(`Created entity at ${entityPath}`);
    }

    const entityInfo = loadEntity(entityPath);
    entityInfo.entityName = entityName;
    const schema = buildFormSchema(entityInfo);
    const resource = kebabCase(entityName);
    const routesDir = join(rootDir, "src", "routes", "(panel)", "admin", resource);

    // Import path relative to each generated file's directory.
    const importPathList = toPosix(relative(routesDir, absEntityPath)).replace(
        /\.(ts|svelte)$/,
        "",
    );
    const importPathSub = toPosix(
        relative(join(routesDir, "new"), absEntityPath),
    ).replace(/\.(ts|svelte)$/, "");

    // Component import paths relative to each generated file's directory.
    const crudListImportPath = toPosix(
        relative(routesDir, join(rootDir, "src", "lib", "components", "ui", "crud-list")),
    );
    const crudFormImportPath = toPosix(
        relative(join(routesDir, "new"), join(rootDir, "src", "lib", "components", "ui", "crud-form")),
    );

    mkdirSync(routesDir, { recursive: true });

    writeFileSync(
        join(routesDir, "+page.server.ts"),
        renderListServer(entityInfo, importPathList),
    );
    writeFileSync(
        join(routesDir, "+page.svelte"),
        renderListPage(entityInfo, resource, importPathList, crudListImportPath),
    );

    const newDir = join(routesDir, "new");
    mkdirSync(newDir, { recursive: true });
    writeFileSync(
        join(newDir, "+page.server.ts"),
        renderCreateServer(entityInfo, importPathSub),
    );
    writeFileSync(
        join(newDir, "+page.svelte"),
        renderFormPage(
            entityInfo,
            resource,
            "Create",
            importPathSub,
            false,
            `new ${entityInfo.entityName}()`,
            crudFormImportPath,
            schema,
        ),
    );

    const editDir = join(routesDir, "[id]");
    mkdirSync(editDir, { recursive: true });
    writeFileSync(
        join(editDir, "+page.server.ts"),
        renderEditServer(entityInfo, importPathSub),
    );
    writeFileSync(
        join(editDir, "+page.svelte"),
        renderFormPage(
            entityInfo,
            resource,
            "Edit",
            importPathSub,
            true,
            `$derived(data.item ?? new ${entityInfo.entityName}())`,
            crudFormImportPath,
            schema,
        ),
    );

    console.log(`Generated CRUD resource at src/routes/(panel)/admin/${resource}/`);

    await registerEntityInApi(entityPath, entityName);
}

/** True when a file exists at the given absolute path. */
function fsExists(absPath: string): boolean {
    try {
        return statSync(absPath).isFile();
    } catch {
        return false;
    }
}

/** Render a minimal entity file for a newly created entity. */
function renderEntityFile(entityName: string): string {
    const resource = kebabCase(entityName);
    return `import { Entity, Fields } from "remult";

@Entity<${entityName}>("${resource}s", { allowApiCrud: true })
export class ${entityName} {
    @Fields.id({})
    id = "";
    @Fields.string({})
    title = "";
}
`;
}

async function registerEntityInApi(
    entityPath: string,
    entityName: string,
): Promise<void> {
    const rootDir = process.cwd();
    const apiFile = join(rootDir, API_PATH);
    let source: string;
    try {
        source = readFileSync(apiFile, "utf8");
    } catch {
        // api.ts doesn't exist yet; nothing to register into.
        return;
    }

    const absEntityPath = resolve(rootDir, entityPath);
    const importPath = toPosix(
        relative(join(rootDir, "src", "server"), absEntityPath),
    ).replace(/\.ts$/, "");

    const importLine = `import { ${entityName} } from "${importPath}";`;

    // Idempotent: don't re-add if already registered.
    if (source.includes(importLine)) {
        // Still ensure the entity is listed in the entities array.
        if (source.match(new RegExp(`\\b${entityName}\\b`))) {
            return;
        }
    }

    // If the entity is already imported under any path, don't add a duplicate import.
    const alreadyImported = new RegExp(`import\\s*\\{[^}]*\\b${entityName}\\b[^}]*\\}\\s*from`).test(source);

    let next = source;

    // Add the import line after the last existing import, only if not present.
    if (!source.includes(importLine) && !alreadyImported) {
        const lastImportIdx = source.lastIndexOf("\nimport ");
        if (lastImportIdx !== -1) {
            const insertAt = source.indexOf("\n", lastImportIdx) + 1;
            next =
                next.slice(0, insertAt) +
                importLine +
                "\n" +
                next.slice(insertAt);
        } else {
            next = importLine + "\n" + next;
        }
    }

    // Ensure the entity is listed in the entities array (check that line only,
    // since the import line also contains the entity name).
    const entitiesLine = next.match(/entities\s*:\s*\[([^\]]*)\]/);
    if (
        entitiesLine &&
        entitiesLine[1]
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .includes(entityName)
    ) {
        writeFileSync(apiFile, next);
        return;
    }

    const emptyArray = next.replace(
        /entities\s*:\s*\[\s*\]/,
        `entities: [${entityName}]`,
    );
    if (emptyArray !== next) {
        next = emptyArray;
    } else {
        next = next.replace(/entities\s*:\s*\[([^\]]*)\]/, (match, inner) => {
            const items = inner
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            items.push(entityName);
            return `entities: [${items.join(", ")}]`;
        });
    }

    writeFileSync(apiFile, next);
}

function loadEntity(entityPath: string): EntityInfo {
    const rootDir = process.cwd();
    const absPath = resolve(rootDir, entityPath);
    const source = readFileSync(absPath, "utf8");
    return introspectEntity(source);
}

/** Fields editable in a form (excludes system id/timestamp fields). */
function editableFields(fields: FieldInfo[]): FieldInfo[] {
    return fields.filter(
        (f) =>
            f.name !== "id" &&
            f.name !== "createdAt" &&
            f.name !== "updatedAt" &&
            !f.name.endsWith("At"),
    );
}

/** Fields shown in the list table. */
function listFields(fields: FieldInfo[]): FieldInfo[] {
    return fields.filter(
        (f) =>
            f.name !== "password" &&
            !f.name.includes("token") &&
            f.name !== "id",
    );
}

/** Expression to read a form field value with an appropriate cast. */
function formValue(f: FieldInfo, formVar = "data"): string {
    switch (f.type) {
        case "boolean":
            return `${formVar}.get("${f.name}") === "on"`;
        case "number":
            return `Number(${formVar}.get("${f.name}"))`;
        default:
            return `${formVar}.get("${f.name}") as string`;
    }
}

function label(name: string): string {
    return name
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (c) => c.toUpperCase())
        .trim();
}

function kebabCase(name: string): string {
    return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function toPosix(p: string): string {
    return p.split("\\").join("/");
}

/* ------------------------------------------------------------------ */
/* Templates                                                          */
/* ------------------------------------------------------------------ */

function renderListServer(info: EntityInfo, entityImportPath: string): string {
    return `import { remult } from "remult";
import { ${info.entityName} } from "${entityImportPath}";
import type { PageServerLoad } from "./\$types";

export const load: PageServerLoad = async () => {
  const items = await remult.repo(${info.entityName}).find();
  return { items };
};
`;
}

function renderListPage(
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

function renderCreateServer(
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

function renderEditServer(info: EntityInfo, entityImportPath: string): string {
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

function renderFormPage(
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
