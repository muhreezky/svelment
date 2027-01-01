import {
    readFileSync,
    writeFileSync,
    mkdirSync,
    statSync,
} from "fs";
import { join, resolve } from "path";
import { introspectEntity, type EntityInfo } from "../../introspect.ts";
import { kebabCase } from "./helpers.ts";

/** Path to the Remult API config file. */
export const API_PATH = join("src", "server", "api.ts");

/** Default directory for newly generated entities. */
export const ENTITIES_DIR = join("src", "shared", "entities");

/** True when a file exists at the given absolute path. */
export function fsExists(absPath: string): boolean {
    try {
        return statSync(absPath).isFile();
    } catch {
        return false;
    }
}

/** Render a minimal entity file for a newly created entity. */
export function renderEntityFile(entityName: string): string {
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

/** Create the entity file if missing, then load and introspect it. */
export async function createEntityIfMissing(
    rootDir: string,
    entityName: string,
): Promise<string> {
    const entityPath = join(ENTITIES_DIR, `${entityName}.ts`);
    const absEntityPath = resolve(rootDir, entityPath);

    if (!fsExists(absEntityPath)) {
        mkdirSync(join(rootDir, ENTITIES_DIR), { recursive: true });
        writeFileSync(absEntityPath, renderEntityFile(entityName));
        console.log(`Created entity at ${entityPath}`);
    }

    return entityPath;
}

/** Load and introspect the entity source file. */
export function loadEntityInfo(
    rootDir: string,
    entityPath: string,
    entityName: string,
): EntityInfo {
    const absPath = resolve(rootDir, entityPath);
    const source = readFileSync(absPath, "utf8");
    const info = introspectEntity(source);
    info.entityName = entityName;
    return info;
}
