/**
 * Statically introspect a Remult entity source file to extract the entity key
 * and its fields.
 *
 * This avoids requiring a Remult context / database connection at generation
 * time. It mirrors the `@Entity` / `@Fields.*` decorator conventions used in
 * `src/modules/auth/authEntities.ts`.
 */
export function introspectEntity(source: string): EntityInfo {
  const key = extractEntityKey(source);
  const fields = extractFields(source);
  return { key, fields };
}

function extractEntityKey(source: string): string {
  // @Entity<User>("users", { ... })  -> capture the first string literal
  const match = source.match(
    /@Entity\s*(?:<[^>]*>)?\s*\(\s*"([^"]+)"\s*,/,
  );
  return match ? match[1] : "";
}

function extractFields(source: string): FieldInfo[] {
  const fields: FieldInfo[] = [];
  // Match each @Fields.<type>({...}) decorator followed by a field declaration.
  const fieldRe = /@Fields\.(\w+)\(\s*(\{[\s\S]*?\})\s*\)\s*\n\s*(\w+)\s*=/g;
  let match: RegExpExecArray | null;
  while ((match = fieldRe.exec(source)) !== null) {
    const type = normalizeType(match[1]);
    const options = parseOptions(match[2]);
    const name = match[3];
    fields.push({ name, type, ...options });
  }
  return fields;
}

function normalizeType(type: string): FieldInfo["type"] {
  switch (type) {
    case "string":
    case "NumberString":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "date":
    case "Date":
      return "date";
    case "json":
      return "json";
    default:
      return "string";
  }
}

/**
 * Best-effort extraction of simple scalar options from a decorator options
 * object literal. Handles strings, numbers, booleans and arrays of strings.
 */
function parseOptions(optionsSrc: string): Partial<FieldInfo> {
  const result: Partial<FieldInfo> = {};

  const required = optionsSrc.match(/\brequired\s*:\s*(true|false)\b/);
  if (required) result.required = required[1] === "true";

  const minLength = optionsSrc.match(/\bminLength\s*:\s*(\d+)/);
  if (minLength) result.minLength = Number(minLength[1]);

  const maxLength = optionsSrc.match(/\bmaxLength\s*:\s*(\d+)/);
  if (maxLength) result.maxLength = Number(maxLength[1]);

  const email = optionsSrc.match(/\bemail\s*:\s*true\b/);
  if (email) result.email = true;

  const unique = optionsSrc.match(/\bunique\s*:\s*true\b/);
  if (unique) result.unique = true;

  const includeInApiFalse = optionsSrc.match(/\bincludeInApi\s*:\s*false\b/);
  if (includeInApiFalse) result.includeInApi = false;

  const defaultValue = optionsSrc.match(/\bdefaultValue\s*:\s*\(\)\s*=>\s*([^\n,}]+)/);
  if (defaultValue) result.defaultValue = defaultValue[1].trim();

  return result;
}

export interface EntityInfo {
  key: string;
  entityName?: string;
  fields: FieldInfo[];
}

export interface FieldInfo {
  name: string;
  type: "string" | "number" | "boolean" | "date" | "json";
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  email?: boolean;
  unique?: boolean;
  includeInApi?: boolean;
  defaultValue?: string;
}
