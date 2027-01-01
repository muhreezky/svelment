import { buildFormSchema } from "../../form-schema.ts";
import { createEntityIfMissing, loadEntityInfo } from "./entity.ts";
import { generateRoutes } from "./generate.ts";
import { registerEntityInApi } from "./api-register.ts";

/**
 * Generate CRUD admin pages for a Remult entity.
 *
 * Reads the entity source file (defaulting to
 * `src/shared/entities/<EntityName>.ts`, creating it with a minimal
 * `@Entity` definition when absent), introspects its fields, and writes
 * SvelteKit route files under `src/routes/(panel)/admin/<resource>/` that
 * provide list, create and edit pages backed by `remult.repo(Entity)`.
 */
export async function scaffold(args: string[]): Promise<void> {
    const entityName = args[0];
    if (!entityName) {
        console.error("Usage: svelment scaffold <EntityName>");
        process.exit(1);
        return;
    }

    const rootDir = process.cwd();
    const entityPath = await createEntityIfMissing(rootDir, entityName);
    const entityInfo = loadEntityInfo(rootDir, entityPath, entityName);
    const schema = buildFormSchema(entityInfo);

    const resource = generateRoutes(rootDir, entityInfo, entityPath, schema);

    console.log(
        `Generated CRUD resource at src/routes/(panel)/admin/${resource}/`,
    );

    await registerEntityInApi(rootDir, entityPath, entityName);
}
