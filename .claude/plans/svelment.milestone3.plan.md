# Plan: Login + registration + RBAC

**Source PRD**: `.claude/prds/svelment.prd.md`
**Selected Milestone**: #3 Login + registration + RBAC — login page enabled by default, register (disabled by default, add user via CLI), role-based access control
**Status**: complete

## Summary

Add auth UI and access control on top of the existing better-auth + Remult setup:
- `/auth/login` page enabled by default (sign in with email/password).
- `/auth/register` page exists but registration disabled by default; users added via a new CLI command `svelment add-user <email> <password> [role]`.
- RBAC: admin CRUD routes under `src/routes/(panel)/admin/...` are protected — unauthenticated users redirect to login; users without required role get a 403/access-denied page. Role derived from `remult.user.roles`.

## Files to Change

| File | Action | Why |
| ---- | ------ | --- |
| `cli/index.ts` | REWRITE | Dispatch CLI commands via a commands object (`cli/commands/index.ts`) instead of an if/else chain. |
| `cli/commands/` | CREATE | Directory with one file per CLI command: `scaffold.ts`, `add-user.ts`, `help.ts`, plus `index.ts` registry. |
| `cli/scaffold.ts` | MOVED | Moved to `cli/commands/scaffold.ts`; handler signature changed to `(args: string[])`. |
| `cli/add-user.ts` | MOVED | Moved to `cli/commands/add-user.ts`; handler signature changed to `(args: string[])`. |
| `cli/add-user.test.ts` | UPDATE | Import and call signature updated for new location and args-based interface. |
| `cli/scaffold.test.ts` | UPDATE | Import and call signature updated for new location and args-based interface. |
| `src/routes/auth/login/+page.svelte` | CREATE | Login page (enabled by default) using better-auth client `signIn.email`. |
| `src/routes/auth/register/+page.svelte` | CREATE | Register page; registration disabled by default via `AUTH_REGISTER_ENABLED` env flag (defaults false). |
| `src/lib/components/ui/auth-form/` | CREATE | Reusable sign-in/sign-up form shadcn-svelte Card/Input/Button composition shared by login/register. |
| `src/hooks.server.ts` | UPDATE | `sequence(handleRemult, handleAuth)` — Remult API runs first, then auth session resolution. |
| `src/routes/(panel)/+layout.server.ts` | CREATE | RBAC: redirects unauthenticated users from `/(panel)/admin/*` to `/auth/login`; enforces admin role check. |
| `src/lib/Roles.ts` | UPDATE | Ensure `Admin` role exists for RBAC checks alongside `SuperAdmin`, `Editor`. |
| `src/modules/auth/Roles_Auth.ts` | UPDATE | Add `Auth_Admin` role constant (already present) and expose for admin-route gating. |
| `src/server/api.ts` | FIX | May need `Task` import dedup re-check after add-user touches api (not directly). |

## Design

**Auth pages** (`/auth/login`, `/auth/register`):
- Use `createAuthClient` from `better-auth/svelte` (same as `Auth.svelte`).
- `signIn.email({ email, password })` on login; on success `refreshAll()` then redirect to `/(panel)/admin`.
- `signUp.email({ email, password, name })` on register; gated behind `AUTH_REGISTER_ENABLED` env (default `false`) — when disabled, render "Registration is disabled" message.
- shadcn-svelte `Card`, `Input`, `Button` composition; `$state` error message pattern mirroring `Auth.svelte`.

**RBAC** (`hooks.server.ts`):
- `remult.user` is populated by the auth module `initRequest` (roles from `permissions` or super-admin emails).
- Before resolving panel admin routes, check `remult.authenticated()`:
  - Not authenticated → redirect to `/auth/login` (with `?callbackUrl=`).
  - Authenticated but role insufficient → render a 403 access-denied page (via a `+page.svelte`/`+layout.server.ts` error or redirect to `/auth/forbidden`).
- Admin route prefix: `/(panel)/admin/*`.

**CLI `add-user`**:
- `svelment add-user <email> <password> [role]`
- Creates/loads the `User` entity, inserts with `email`, `name`, `password` (better-auth hashes), `permissions: [role]`.
- Runtime only (needs MySQL); skipped gracefully at typecheck.

## Validation

- `npm run check` — 0 errors (typecheck + svelte-kit sync).
- `npx vitest run cli/` — tests pass (including new add-user tests).
- `npm run build` — production build succeeds.

## Acceptance

- [x] `/auth/login` page works and is reachable by default.
- [x] `/auth/register` page exists but registration disabled by default (`AUTH_REGISTER_ENABLED=false`).
- [x] `svelment add-user <email> <password> [role]` CLI command added.
- [x] Admin routes redirect unauthenticated users to login; enforce RBAC by role.
- [x] `npm run check`, `npx vitest`, `npm run build` all pass.

**IMPLEMENTATION COMPLETE** — see implementation notes below.

### Implementation notes

- **Auth route group** (`src/routes/(auth)/`): `login/` and `register/` under the `(auth)` group (URL paths stay `/auth/login`, `/auth/register`). `+layout.server.ts` redirects authenticated+authorized users to `/admin` via server `redirect` (preserves the `better-auth` session cookie).
- **Login page** (`src/routes/(auth)/login/`): `+page.svelte` renders `AuthForm` + `signIn.email`; on success `invalidateAll()` then `goto("/admin")`.
- **Register page** (`src/routes/(auth)/register/`): `+page.server.ts` reads `AUTH_REGISTER_ENABLED` (default `false` via `process.env`); when disabled shows "Registration disabled" message, when enabled shows the `AuthForm` calling `signUp.email`.
- **Auth form** (`src/lib/components/ui/auth-form/`): reusable shadcn-svelte `Card`/`Input`/`Button` form with email + password inputs, `$state` error and loading, `onsubmit` callback prop.
- **Env**: added `AUTH_REGISTER_ENABLED` to `src/env.ts`.
- **CLI** (`cli/index.ts`, `cli/commands/`): CLI entry now dispatches through a `commands` object (`cli/commands/index.ts`) mapping command names to handler functions. Each handler lives in its own file under `cli/commands/`: `scaffold.ts`, `add-user.ts`, `help.ts`. The `svelment add-user <email> <password> [role]` command hashes the password via `@better-auth/utils/password` and inserts a `User` + `Account` (provider `credential`) row through `remult.repo` with a knex data provider.
- **RBAC + auth-guard** (`src/hooks.server.ts`, `src/lib/auth.ts`): `handleRBAC` runs after `handleRemult`/`handleAuth`; redirects unauthenticated users from `/admin/*` to `/auth/login?callbackUrl=...`, redirects authenticated-but-unauthorized users to `/auth/login`. Pure `hasRole` lives in `src/lib/auth.ts` (testable, free of server/api imports).
- **Tests**: `cli/add-user.test.ts` (2 tests), `src/lib/auth.test.ts` (4 tests). vitest config excludes `.agents`, `.claude`, `.svelte-kit`, `dist`, `build`. 23 tests total across 6 files.

### Validation

- `npm run check` — 0 errors, 0 warnings
- `npx vitest run` — 23 tests pass (6 files; `.agents`/`.claude`/`.svelte-kit`/dist/build excluded)
- `npm run build` — production build succeeds
