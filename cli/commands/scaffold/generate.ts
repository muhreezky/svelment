import { writeFileSync, mkdirSync } from "fs";
import { join, resolve, relative } from "path";
import { toPosix, kebabCase } from "./helpers.ts";
import type { EntityInfo } from "../../introspect.ts";
import { type FormSchema } from "../../form-schema.ts";
import {
    renderListServer,
    renderListPage,
    renderCreateServer,
    renderEditServer,
} from "./server-templates.ts";
import { renderFormPage } from "./form-template.ts";

/** Generate all SvelteKit route files for the CRUD resource. */
export function generateRoutes(
    rootDir: string,
    entityInfo: EntityInfo,
    entityPath: string,
    schema: FormSchema,
): string {
    const resource = kebabCase(entityInfo.entityName ?? entityInfo.key);
    const routesDir = join(
        rootDir,
        "src",
        "routes",
        "(panel)",
        "admin",
        resource,
    );

    const absEntityPath = resolve(rootDir, entityPath);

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

    return resource;
}
