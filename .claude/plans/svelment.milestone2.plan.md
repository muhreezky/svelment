# Plan: Form schema + generated inputs

**Source PRD**: `.claude/prds/svelment.prd.md`
**Selected Milestone**: #2 Form schema + generated inputs — form schema defined in TypeScript transforms to form inputs with Remult validation messages
**Status**: complete

## Summary

Added a form schema layer on top of the existing CRUD generation. A Remult entity's fields and validators become a TypeScript form schema. Generated CRUD forms render inputs from that schema, showing Remult validation messages (required, minLength, maxLength, email, unique, etc.) inline.

## Files Changed

| File | Action | Why |
| ---- | ------ | --- |
| `cli/form-schema.ts` | CREATE | Build a form schema from introspected Remult entity fields + validators. |
| `cli/form-schema.test.ts` | CREATE | vitest tests for schema derivation from entity fields. |
| `src/lib/components/ui/crud-form/crud-form.svelte` | UPDATE | Render inputs from a form schema, show Remult validation messages per field. |
| `src/lib/components/ui/crud-form/index.ts` | UPDATE | Barrel re-exports `CrudField`, `CrudFormProps` (unchanged interface, expanded `CrudField`). |
| `cli/scaffold.ts` | UPDATE | Build form schema via `buildFormSchema`, pass to generated form pages; cast item/items to `Record<string, unknown>`; dedupe entity imports in `api.ts`. |
| `cli/scaffold.test.ts` | UPDATE | Assert schema-driven fields and validation messages appear in generated forms. |
| `src/server/api.ts` | FIX | Removed duplicate `Task` import added by earlier scaffold run. |

## Design

**Form schema** (`cli/form-schema.ts`):
- `FormField`: `{ name, label, type, inputType, required, minLength, maxLength, email, unique, validators, messages }`
- `FormSchema`: `{ entityName, fields: FormField[] }`
- `buildFormSchema(entityInfo)` converts introspected `FieldInfo[]` into `FormField[]`, deriving validation message strings from Remult validators (required → "X is required", email → "Enter a valid email address", unique → "X is already taken", minLength/maxLength → length bounds).
- System fields (`id`, `createdAt`, `updatedAt`, `*At`) are excluded from editable form fields.

**CrudForm update**:
- `CrudField` expanded with `label`, `inputType`, `messages`.
- Renders each field with `<Input>` plus validation messages below it.
- Keeps shadcn-svelte `Card`, `Button`, `Input` composition.

**Generated form page**:
- `fields` passed to `CrudForm` comes from `buildFormSchema(entityInfo)`.

## Validation

- `npm run check` — 0 errors, 3 warnings (unused CSS in generated pages, pre-existing style)
- `npx vitest run cli/` — 17 tests pass
- `npx tsx cli/index.ts scaffold Task` — generates CRUD pages with schema-driven validation messages
- `npm run build` — production build succeeds
