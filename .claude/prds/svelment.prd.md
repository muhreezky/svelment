# Svelment

## Problem
Developers moving from Laravel to SvelteKit still code CRUD admin panels repetitively by hand. Existing alternatives like SvelteAdmin consume APIs only and don't do direct database CRUD the way Laravel Filament does, leaving a gap for type-safe, auto-generated admin panels on SvelteKit. Leaving this unsolved means continued slow, boilerplate-heavy admin development and slower migration to Svelte.

## Evidence
- Assumption — needs validation via {user research | prototype}

## Users
- **Primary**: developers migrating from Laravel to SvelteKit who want Filament-style auto-generated CRUD admin panels
- **Not for**: teams building admin panels in Next.js, Nuxt, or other frameworks; users needing a general-purpose CMS or non-admin application builder

## Hypothesis
We believe **Svelment rapid CRUD tool** will **make admin panel development faster** for **developers**. We'll know we're right when **the CRUD admin panel development success is much easier to be achieved**.

## Success Metrics
| Metric | Target | How measured |
|---|---|---|
| Admin panel CRUD development time | TBD — needs validation via {benchmark} | time-to-build comparison vs hand-coded CRUD |

## Scope
**MVP** — CLI (`npx svelment`), CRUD resource generation based on Remult entity, form schema definition based on Remult, generated inputs based on the schema, login page by default, new user registration, widgets, main dashboard page, multiple panel support, RBAC, default public landing page

**Out of scope**
- usage of another frameworks like Next.js, Nuxt, etc. — we just focus on SvelteKit — because Svelment is SvelteKit-specific

## Delivery Milestones
<!-- Business outcomes, not engineering tasks. /plan turns each into a plan. -->
<!-- Status: pending | in-progress | complete -->

| # | Milestone | Outcome | Status | Plan |
|---|---|---|---|---|
| 1 | CLI + entity-based CRUD generation | developers can generate CRUD resources from a Remult entity | complete | .claude/plans/svelment.plan.md |
| 2 | Form schema + generated inputs | form schema defined in TypeScript transforms to form inputs with Remult validation messages | complete | .claude/plans/svelment.milestone2.plan.md |
| 3 | Login + registration + RBAC | login page enabled by default, register (disabled by default, add user via CLI), role-based access control | complete | .claude/plans/svelment.milestone3.plan.md |
| 4 | Realtime + nested resources | liveQuery by default, nested resource support | pending | — |
| 5 | Dashboard + widgets + public landing | main dashboard page, widgets, multiple panel support, default public landing page | pending | — |

## Open Questions
- [ ] where can it be deployed?
- [ ] I'm not familiar enough with Remult, how to learn it?
- [ ] can this use OAuth for authentication, not just credentials?

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Low Remult familiarity among target users | medium | high | provide Remult learning resources and documentation |
| OAuth vs credentials authentication uncertainty | medium | medium | validate auth requirements before implementing |
| Deployment target unclear | medium | medium | confirm deployment platforms early |

---
*Status: DRAFT — requirements only. Implementation planning pending via /plan.*