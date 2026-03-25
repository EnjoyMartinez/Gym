# Cloud Migration Strategy

This project is still local-first, but the core data model is already shaped
to support a later move to Supabase/Postgres/Auth with minimal UI churn.

## Current approach

- The app resolves a single active profile through [`src/lib/app-config.ts`](../src/lib/app-config.ts).
- Routes and server data loaders should ask for the active `profileId` through
  `getActiveProfileId()` instead of hardcoding local-only ownership.
- UI and domain logic work with `profileId` as the ownership boundary.
- `authUserId` exists on `Profile`, but the app does not depend on it yet.

## Why this helps

- Local mode and authenticated mode share the same domain model.
- We can add real sessions later without rewriting page components.
- A future auth provider only needs to resolve the current session into a
  `profileId`, then the rest of the app keeps using the same repositories and queries.

## Planned migration path

1. Add auth/session resolution
- Replace `getActiveProfileContext()` implementation with server-side session lookup.
- Resolve the authenticated provider user id into `Profile.authUserId`.
- Create the profile automatically on first sign-in if it does not exist yet.

2. Move storage from SQLite to Postgres
- Switch Prisma datasource.
- Keep schema shape aligned around `profileId`.
- Reuse the same route handlers and server loaders where possible.

3. Introduce sync metadata
- Add fields such as `deletedAt`, `lastSyncedAt`, `clientUpdatedAt`, or
  `sourceDeviceId` only when online sync really starts.
- Keep this metadata orthogonal to current business fields.

4. Handle offline + merge
- Use `updatedAt` plus future sync metadata for conflict handling.
- Keep app-level target keys centralized through [`src/lib/data-access/target-key.ts`](../src/lib/data-access/target-key.ts).

## Data ownership rules

- `Profile` owns user-scoped data: settings, goals, recipes, meals, favorites,
  recents, dashboard widgets, metric preferences.
- `Food` supports two modes:
  - seeded/global foods
  - profile-owned custom foods via `createdByProfileId`

## Guardrails for future work

- Do not read `authUserId` directly from UI code.
- Do not hardcode `LOCAL_PROFILE_ID` in new route handlers.
- Prefer profile-aware helpers and centralized target-key generation.
- Keep seeded/global catalog behavior distinct from user-owned content.
