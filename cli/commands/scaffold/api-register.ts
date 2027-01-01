import { readFileSync, writeFileSync } from "fs";
import { join, resolve, relative } from "path";
import { toPosix } from "./helpers.ts";
import { API_PATH } from "./entity.ts";

/** Register the generated entity in src/server/api.ts (idempotent). */
export async function registerEntityInApi(
    rootDir: string,
    entityPath: string,
    entityName: string,
): Promise<void> {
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
        if (source.match(new RegExp(`\\b${entityName}\\b`))) {
            return;
        }
    }

    // If the entity is already imported under any path, don't add a duplicate import.
    const alreadyImported = new RegExp(
        `import\\s*\\{[^}]*\\b${entityName}\\b[^}]*\\}\\s*from`,
    ).test(source);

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

    // Ensure the entity is listed in the entities array.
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
