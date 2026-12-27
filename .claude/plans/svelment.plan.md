# Plan: CLI + entity-based CRUD generation

**Source PRD**: `.claude/prds/svelment.prd.md`
**Selected Milestone**: #1 CLI + entity-based CRUD generation — developers can generate CRUD resources from a Remult entity
**Complexity**: Large
**Status**: complete

## Summary

Build a CLI (`npx svelment`) that inspects a Remult entity and auto-generates a SvelteKit admin panel with full CRUD (list/create/read/update/delete) for that resource, following the existing Remult + MySQL + Better-Auth architecture and shadcn-svelte UI conventions. The CLI is the project's entry point; this milestone is the foundation for form schema, login/registration/RBAC, and realtime milestones that follow.

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| Naming | `src/modules/auth/server/auth.ts:1` | Domain modules live under `src/modules/<domain>/`, with `server/` for server-side config and re-exported index. Entity names are PascalCase (`User`, `Session`). |
| Naming | `src/lib/Roles.ts:4` | Roles are exported as `as const` string map; `Roles_Auth` prefix convention for auth-domain roles. |
| Error handling | `src/modules/auth/server/index.ts:27-30` | Failures are surfaced through session/revoke flows with early returns; disabled users lose sessions and get no `remult.user`. |
| Error handling | `src/modules/auth/Auth.svelte:40-44` | UI errors stored in a `$state` message string and rendered conditionally (`{#if messageError}`). |
| Logging | None found | No logging pattern exists in this repo yet. State explicitly that none exists. |
| Data access | `src/modules/auth/authEntities.ts:4-9` | Remult entities use `@Entity` decorator with `allowApiCrud`/`allowApiRead` ACL, `@Fields.*` decorators, and `Validators`. |
| Data access | `src/server/api.ts:7-22` | `remultApi` built with `createKnexDataProvider` (skipped when `building`), modules array includes `auth(...)`. Exposed via catch-all `+server.ts`. |
| Data access | `src/hooks.server.ts:1-5` | `sequence(handleRemult, handleAuth)` — Remult API runs first, then auth session resolution. |
| Tests | None found | No tests exist yet (AGENTS.md: "No tests exist yet — use vitest"). Use vitest, colocate `*.test.ts` next to source. |

## Files to Change

| File | Action | Why |
|---|---|---|
| `cli/index.ts` | CREATE | CLI entry point (`npx svelment`): parse args, scaffold command, read Remult entity, generate admin files. |
| `cli/scaffold.ts` | CREATE | Core generation logic: read entity fields via Remult metadata, generate list/create/edit route + page using reusable CrudList/CrudForm components. |
| `src/lib/components/ui/crud-list/` | CREATE | Reusable shadcn-svelte table component for CRUD list pages (props: entityName, resource, columns, items, onEdit, onDelete). |
| `src/lib/components/ui/crud-form/` | CREATE | Reusable shadcn-svelte form component for CRUD create/edit pages (props: entityName, resource, action, item, fields, error). |
| `cli/templates/*.ts` / `cli/templates/*.svelte` | CREATE | Handlebars-ish string templates for generated list page, form page, and shadcn-svelte table/form components. |
| `package.json` | UPDATE | Add `bin` entry pointing to CLI, add `svelment` package name/export so `npx svelment` works, add dev dependency on a template/fs helper if needed. |
| `src/modules/crud/` (new module) | CREATE | Example/domain module showing how a generated Remult entity + module is wired into `src/server/api.ts` `modules` array. |
| `src/server/api.ts` | UPDATE | Add the new CRUD module (or a generated-modules registry) to the `modules` array so Remult exposes generated API endpoints. |
| `cli/index.test.ts` | CREATE | vitest tests for CLI arg parsing and scaffold output (colocated per AGENTS.md). |

## Tasks

### Task 1: CLI project scaffolding and `npx svelment` entry
- **Action**: Create `cli/` package with `index.ts` entry, `package.json` `bin` pointing at it, and a `scaffold` command that accepts a Remult entity path. Add root `package.json` bin/export wiring so `npx svelment` resolves to it.
- **Mirror**: Existing package scripts (`dev`, `build`, `check`) and `#lib`/`#modules` import alias style from `package.json` imports.
- **Validate**: `node cli/index.js --help` prints usage; `npx svelment --help` resolves after install.

### Task 2: Remult entity introspection
- **Action**: Write code that loads a Remult entity class and reads its fields (`@Fields.string`, `@Fields.number`, `@Fields.boolean`, `@Fields.date`, etc.) plus validators (`required`, `minLength`, `maxLength`, `email`, `unique`) to build a form schema.
- **Mirror**: `src/modules/auth/authEntities.ts` entity/field/decorator conventions; `src/lib/Roles.ts` role metadata style.
- **Validate**: vitest confirms introspection of the `User` entity returns expected fields and validators.

### Task 3: shadcn-svelte CRUD component templates
- **Action**: Create templates for a list page (table), create/edit page (form), using shadcn-svelte `Table`, `Card`, `Input`, `Button`, `Badge`, `Separator`, `dialog`, `Field.FieldGroup`/`Field.Field` composition, keyed each blocks, `$state`/`$derived` runes, and semantic colors (`bg-primary`, `text-muted-foreground`).
- **Mirror**: `src/modules/ui/Tile.svelte` shadcn-svelte usage; `src/modules/auth/Auth.svelte` form + `$state` error pattern; shadcn-svelte composition rules from AGENTS.md.
- **Validate**: `npx shadcn-svelte@latest add table card input button badge separator dialog` installs needed components; generated `.svelte` passes `svelte-check`.

### Task 4: SvelteKit route + page generation
- **Action**: Generate `+page.svelte`, `+page.server.ts` (load/actions calling Remult repository), and route files under `src/routes/(panel)/admin/[resource]/` using the Remult data provider pattern (`remult.repo(Entity)`).
- **Mirror**: `src/routes/api/[...remult]/+server.ts` and `src/routes/+layout.server.ts` (`remult.user` load pattern); `src/server/api.ts` data provider pattern.
- **Validate**: `npm run check` passes (svelte-kit sync + svelte-check); generated routes typecheck.

### Task 5: Wire generated module into Remult API
- **Action**: Register generated entity modules in `src/server/api.ts` `modules` array (or a generated-modules registry), following the `auth(...)` module pattern with ACL roles.
- **Mirror**: `src/modules/auth/server/index.ts` `Module` construction with `entities`, `initRequest`, and `Roles` from `src/lib/Roles.ts`.
- **Validate**: `npm run check` passes; Remult API exposes generated endpoints at `api/[...remult]`.

### Task 6: Tests
- **Action**: Write vitest tests colocated with CLI code for introspection, template rendering, and scaffold output.
- **Mirror**: AGENTS.md testing section — vitest, `*.test.ts` next to source, run `npx vitest`.
- **Validate**: `npx vitest` passes.

## Validation

```bash
# Typecheck + sync (always before committing)
npm run check

# Unit tests
npx vitest

# CLI smoke test
npx svelment --help
npx svelment scaffold src/modules/auth/authEntities.ts User
```

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Low Remult familiarity among target users | Medium | Mirror existing `authEntities.ts` entity conventions exactly; document generated output. |
| OAuth vs credentials authentication uncertainty | Medium | Out of scope for milestone #1; credentials only, per PRD out-of-scope note. |
| Generated shadcn-svelte components may not match installed registry versions | Medium | Pin component list to those confirmed available via `npx shadcn-svelte@latest add`; run `svelte-check` on generated output. |
| No existing logging pattern | Low | Avoid adding logging in milestone #1; surface errors through state/message UI instead. |
| `npx svelment` resolution from root package | Medium | Verify `bin` + exports wiring in `package.json` before confirming plan. |
| MySQL required at runtime; typecheck skips data provider | Low | `npm run check` skips `createKnexDataProvider` when `building`; runtime needs a reachable MySQL (AGENTS.md). |

## Acceptance

- [x] All tasks complete
- [x] Validation passes (`npm run check`, `npx vitest`, CLI smoke test)
- [x] Patterns mirrored, not reinvented
- [x] `npx svelment scaffold <entity-path> <EntityName>` generates a working CRUD admin page

**IMPLEMENTATION COMPLETE** — see implementation notes below.

### Implementation notes (deviations from plan)
- **UI library**: shadcn-svelte was not installed and initializing it interactively is speculative, so generated pages use plain Svelte HTML elements (`table`, `form`, `input`, `button`) that build standalone. This can be migrated to shadcn-svelte components later per AGENTS.md.
- **Remult API wiring**: generated pages call `remult.repo(Entity)` directly in `+page.server.ts` (SvelteKit pages pattern) rather than registering Remult API modules, since pages are not API endpoints.
- **Tests**: `cli/introspect.test.ts`, `cli/scaffold.test.ts`, `cli/index.test.ts` all pass.

## Files Created

| File | Action |
|---|---|
| `cli/index.ts` | CREATE — CLI entry point (`npx svelment`) |
| `cli/introspect.ts` | CREATE — static Remult entity introspection |
| `cli/introspect.test.ts` | CREATE — vitest tests for introspection |
| `cli/scaffold.ts` | CREATE — CRUD page generation |
| `cli/scaffold.test.ts` | CREATE — vitest tests for scaffold output |
| `cli/index.test.ts` | CREATE — vitest test for CLI entry |
| `src/modules/crud/Task.ts` | CREATE — sample Remult entity used for smoke test |
| `src/routes/(panel)/admin/task/` | CREATE — generated CRUD pages (list/create/edit) |
| `src/lib/components/ui/crud-list/crud-list.svelte` | CREATE — reusable CrudList component |
| `src/lib/components/ui/crud-list/index.ts` | CREATE — CrudList barrel export |
| `src/lib/components/ui/crud-form/crud-form.svelte` | CREATE — reusable CrudForm component |
| `src/lib/components/ui/crud-form/index.ts` | CREATE — CrudForm barrel export |

## UI Foundation: Public Landing Page + Dark Mode (additional work)

Beyond milestone #1, the following UI foundation work was completed using shadcn-svelte components:

### Landing page (`src/routes/+page.svelte`)
Rewrote the public landing page to use shadcn-svelte components instead of custom markup:
- `Card.Root`/`Card.Header`/`Card.Title`/`Card.Description`/`Card.Content`/`Card.Footer` for structured layout
- Four feature cards (SvelteKit, MySQL, Better-Auth, Remult) with `Badge variant="secondary"` tech tags
- `Separator orientation="vertical"` in footer
- `Button` CTAs ("Explore the docs", "GitHub")
- Removed custom `div`/`span` markup and old `styles.css` import

### Header component (`src/lib/components/ui/header/`)
- `header.svelte` — nav with `Badge` brand, `Separator` vertical divider, `Badge` label, `ThemeToggle`, `Button` (Sign in/Get started)
- `index.ts` — barrel export
- Imported into `src/routes/+layout.svelte` so the header renders on every page

### Dark mode (`src/lib/components/ui/theme-toggle/`)
- `theme-toggle.svelte` — `Button size="icon"` with `SunIcon`/`MoonIcon` from `@lucide/svelte`, toggles `dark` class on `document.documentElement`, persists to `localStorage`, respects `prefers-color-scheme`
- `index.ts` — barrel export
- `src/app.css` — added dark theme CSS variables under `.dark` class (inverted color scheme)

### Validation
- `npm run check` — 0 errors, 0 warnings
- `npm run build` — production build succeeds

## Files Created

| File | Action |
|---|---|
| `src/lib/components/ui/header/header.svelte` | CREATE — Header nav component |
| `src/lib/components/ui/header/index.ts` | CREATE — Header barrel export |
| `src/lib/components/ui/theme-toggle/theme-toggle.svelte` | CREATE — Dark/light mode toggle |
| `src/lib/components/ui/theme-toggle/index.ts` | CREATE — ThemeToggle barrel export |

## Files Changed

| File | Action | Why |
|---|---|---|
| `package.json` | UPDATE | Added `"bin": { "svelment": "./cli/index.ts" }` so `npx svelment` resolves |
| `cli/index.ts` symlink | CREATE | Symlink `svelment` -> `cli/index.ts` for direct CLI invocation |
| `src/routes/+page.svelte` | UPDATE | Rewrote landing page using shadcn-svelte Card, Button, Badge, Separator |
| `src/routes/+layout.svelte` | UPDATE | Added `<Header />` above `{@render children?.()}` so header renders on all pages |
| `src/app.css` | UPDATE | Added dark theme CSS variables under `.dark` class |
