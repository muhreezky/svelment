import type { FieldInfo } from "../../introspect.ts";

/** Fields editable in a form (excludes system id/timestamp fields). */
export function editableFields(fields: FieldInfo[]): FieldInfo[] {
    return fields.filter(
        (f) =>
            f.name !== "id" &&
            f.name !== "createdAt" &&
            f.name !== "updatedAt" &&
            !f.name.endsWith("At"),
    );
}

/** Fields shown in the list table. */
export function listFields(fields: FieldInfo[]): FieldInfo[] {
    return fields.filter(
        (f) =>
            f.name !== "password" &&
            !f.name.includes("token") &&
            f.name !== "id",
    );
}

/** Expression to read a form field value with an appropriate cast. */
export function formValue(f: FieldInfo, formVar = "data"): string {
    switch (f.type) {
        case "boolean":
            return `${formVar}.get("${f.name}") === "on"`;
        case "number":
            return `Number(${formVar}.get("${f.name}"))`;
        default:
            return `${formVar}.get("${f.name}") as string`;
    }
}

/** Human-readable label from a field name. */
export function label(name: string): string {
    return name
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (c) => c.toUpperCase())
        .trim();
}

export function kebabCase(name: string): string {
    return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

export function toPosix(p: string): string {
    return p.split("\\").join("/");
}
