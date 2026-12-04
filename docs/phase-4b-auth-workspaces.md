# SyncSpace Phase 4B — Authentication, Workspaces & Membership

## Scope

Phase 4B adds real user identity and workspace membership on top of the Phase 4A PostgreSQL/Prisma foundation.

Included:
- Better Auth email/password sign-up, sign-in, sign-out and database-backed sessions.
- Express session middleware. Every `/api/v1` business route in this phase validates the Better Auth session server-side.
- Workspace listing and creation.
- Workspace member directory backed by PostgreSQL.
- Owner/Admin role controls for member role changes and removal.
- Hashed, single-use invitation tokens with seven-day expiry and optional email restriction.
- Next.js 16 `proxy.ts` optimistic cookie guard. This is only a navigation convenience; API authorization remains authoritative.
- Members UI connected to the real member API, including invitations and role management.

Not included yet:
- Email delivery / email verification / password reset email delivery.
- Project, task and document metadata migration from localStorage to PostgreSQL (Phase 4C).
- Hocuspocus per-user/document authorization and short-lived signed collaboration tickets (Phase 4D).
- Real online presence or contribution analytics.

## Compatibility / versions

- Better Auth stable line: `1.7.29` (pin the same version for `better-auth` and `@better-auth/prisma-adapter`).
- Prisma remains pinned to `7.10.0`; this phase does not change the Phase 4A Prisma schema and does not require a new database migration.
- Express 5 catch-all syntax uses `app.all("/api/auth/*splat", toNodeHandler(auth))`, before `express.json()`.
- Next.js 16 uses `src/proxy.ts` and exports `proxy`.

## Important local hostname rule

Use **one hostname consistently** for the browser and API:

- Frontend: `http://127.0.0.1:3000`
- API / Better Auth: `http://127.0.0.1:4000`

Do not open the frontend at `127.0.0.1` while the API is configured as `localhost`, or vice versa. Browser cookies are host-scoped. The API process binds to `127.0.0.1`, so this configuration uses the explicit IPv4 loopback address for both browser and API.

## Install API dependencies

From PowerShell:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\api
pnpm add better-auth@1.7.29 @better-auth/prisma-adapter@1.7.29
```

## Install frontend dependency

In another PowerShell window:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\web
pnpm add better-auth@1.7.29
```

## Environment setup

### API: `apps/api/.env`

Preserve the existing `DATABASE_URL`, `PORT` and other settings. Add/update:

```dotenv
BETTER_AUTH_SECRET=<unique random secret of at least 32 characters>
BETTER_AUTH_URL=http://127.0.0.1:4000
WEB_ORIGINS=http://127.0.0.1:3000
```

Generate a secret in PowerShell (do not commit it):

```powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 32
$rng.GetBytes($bytes)
$secret = [Convert]::ToBase64String($bytes)
$rng.Dispose()
$secret
```

Copy the generated value into `BETTER_AUTH_SECRET`.

### Web: `apps/web/.env.local`

Preserve existing Hocuspocus values. Add/update:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:4000
```

Do not commit `.env` or `.env.local`.

## Prisma setup

The Phase 4A schema already contains Better Auth's required `User`, `Session`, `Account` and `Verification` models. It also contains workspace, membership and invitation models. No schema change is introduced in this phase.

After installing the API dependencies, run:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\api
pnpm db:generate
pnpm typecheck
```

Do not run `prisma migrate reset`. Do not reset the database. A new migration should not be necessary unless your local Phase 4A database does not already contain the checked-in models.

## Start services

Terminal 1 — PostgreSQL (if it is not already running):

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace
docker compose -f .\infra\docker-compose.postgres.yml up -d
```

Terminal 2 — API:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\api
pnpm dev
```

Terminal 3 — Hocuspocus (keep local dev service running for existing document editing):

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\collaboration
pnpm dev
```

Terminal 4 — Next.js:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\web
pnpm dev
```

Open the web app at `http://127.0.0.1:3000`.

## User flows

1. Open `/register` and create an account. Passwords must be 12–128 characters.
2. Successful registration takes the user to `/onboarding`.
3. Create a workspace. The API creates the workspace and OWNER membership in one transaction.
4. The user is redirected to `/w/<workspaceSlug>`.
5. The workspace switcher loads memberships from `GET /api/v1/workspaces`.
6. The Members page loads from `GET /api/v1/workspaces/by-slug/:slug/members`.
7. An Owner/Admin can create an invitation from the Members page. The API returns a one-time URL; the UI lets the inviter copy it. No email is sent in this phase.
8. The invitee registers or signs in, then accepts `/invite/:token`. If the invite has a restricted email, the account email must match.
9. The invitation is stored as a SHA-256 hash, expires after seven days and is claimed atomically so it can only be accepted once.

## API endpoints

### Better Auth

Mounted at `/api/auth/*`:
- `GET /api/auth/ok` — auth service availability.
- `POST /api/auth/sign-up/email` — sign up.
- `POST /api/auth/sign-in/email` — sign in.
- `POST /api/auth/sign-out` — sign out.
- `GET /api/auth/get-session` — current session.

### Session

- `GET /api/v1/me` — authenticated user and session metadata; returns 401 without a valid session.

### Workspaces

- `GET /api/v1/workspaces` — workspaces for the current user.
- `POST /api/v1/workspaces` — create workspace and owner membership.
- `GET /api/v1/workspaces/by-slug/:slug/members` — member roster and caller role.
- `GET /api/v1/workspaces/:workspaceId/members` — member roster by workspace ID.
- `POST /api/v1/workspaces/:workspaceId/invitations` — create expiring single-use invitation link.
- `POST /api/v1/invitations/accept` — accept invitation using `{ "token": "..." }`.
- `PATCH /api/v1/workspaces/:workspaceId/members/:userId/role` — update role.
- `DELETE /api/v1/workspaces/:workspaceId/members/:userId` — remove member.

All workspace endpoints require a Better Auth session and verify membership/role on the API server.

## Role policy

| Action | Owner | Admin | Member | Viewer |
|---|---:|---:|---:|---:|
| View workspace members | Yes | Yes | Yes | Yes |
| Invite Admin | Yes | No | No | No |
| Invite Member/Viewer | Yes | Yes | No | No |
| Change Member/Viewer role | Yes | Yes (Member/Viewer only) | No | No |
| Change Admin role | Yes | No | No | No |
| Remove Member/Viewer | Yes | Yes | No | No |
| Remove Admin | Yes | No | No | No |
| Remove Owner | No | No | No | No |

The API is the authority; hiding a control in the UI is not an authorization mechanism.

## Verification checklist

- [ ] `GET http://127.0.0.1:4000/api/auth/ok` returns a successful response.
- [ ] `GET http://127.0.0.1:4000/api/v1/health` returns `status: ok`.
- [ ] `GET http://127.0.0.1:4000/api/v1/ready` returns `status: ready`.
- [ ] `GET http://127.0.0.1:4000/api/v1/me` without a session returns 401.
- [ ] Registration creates a real PostgreSQL user and session.
- [ ] Login survives a browser refresh.
- [ ] Creating a workspace creates OWNER membership.
- [ ] Workspace switcher shows the signed-in user's real workspaces.
- [ ] Members page lists database-backed accounts only (no fabricated online status).
- [ ] Invitation link copies, expires and accepts once.
- [ ] Restricted invitations reject a different account email.
- [ ] Admin/Member/Viewer permission checks are enforced by the API.
- [ ] Sign out invalidates the session and redirects to login.

## Production readiness notes

This is a local development phase, not a public deployment configuration.

Before production:
- Configure a transactional email provider and enable email verification and password-reset delivery.
- Use HTTPS, production secure cookies and exact production trusted origins.
- Add server-side CSRF/origin and rate-limit review for the deployment topology.
- Rotate any local development secrets before deployment.
- Replace the Hocuspocus shared development token with short-lived, document-scoped signed credentials and server-side membership authorization (Phase 4D).
- Add audit logging and operational monitoring for invitation and membership changes.
- Add end-to-end authentication and authorization tests.

## Current data boundary

Phase 4B makes **identity, workspace membership, invitations and the Members directory** database-backed. Existing project/task demo data and document library metadata still use their previous frontend-local stores until Phase 4C. The collaborative Yjs document server still uses the Phase 3 local development credential and file persistence until Phase 4D.
