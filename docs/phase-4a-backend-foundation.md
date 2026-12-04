# SyncSpace — Phase 4A: Backend and Persistence Foundation

## Why this phase comes before comments and version history

The current Phase 3 implementation is a verified local collaboration prototype:

- Projects and tasks are stored in browser `localStorage`.
- Document titles and library records are stored in browser `localStorage`.
- Guest collaborator names are stored in `sessionStorage`.
- Yjs content is synchronized through Hocuspocus and persisted to local `.yjs` files.
- Hocuspocus currently accepts a shared development token included in the frontend bundle.
- Workspace membership and per-document authorization are not yet enforced on the server.

Comments, anchored threads, versions and restore must be attributed to real users and shared across devices. Implementing them on top of browser-local metadata would create a misleading pseudo-collaborative experience. Phase 4 therefore begins with the persistent backend and identity foundation.

## Architecture decision

Keep the current independent app layout for now:

- `apps/web`: existing Next.js 16 frontend.
- `apps/collaboration`: existing Hocuspocus v4 service.
- `apps/api`: new Express 5 API and Prisma data layer.
- `infra`: local infrastructure definitions.

No root PNPM workspace conversion is required for Phase 4A. This avoids destabilizing the user's working independent app installs. A monorepo workspace can be introduced in a dedicated, tested change later.

## Phase 4A scope

Implemented in this package:

- Express 5 API service.
- Request IDs, Helmet, CORS allow-list, JSON size limit and rate limiting.
- Liveness endpoint: `GET /api/v1/health`.
- Readiness endpoint: `GET /api/v1/ready`, including PostgreSQL connectivity.
- Prisma ORM 7.10 with PostgreSQL driver adapter.
- Prisma schema covering Better Auth-compatible users/sessions/accounts, workspaces, membership, invitations, projects, tasks, documents, Yjs state, versions, comment threads, comments, notifications and activity events.
- Docker Compose PostgreSQL 17 service for local development.
- Environment validation and graceful HTTP/database shutdown.

Not yet included:

- Better Auth sign-up/sign-in/session routes.
- Workspace and project CRUD API routes.
- Migration of browser `localStorage` data to PostgreSQL.
- Collaboration JWT issuance and per-document membership checks.
- Moving Hocuspocus Yjs persistence from files to PostgreSQL.
- Comments/version-history UI or endpoints.

## Technology choices

- Express 5: dedicated REST API.
- PostgreSQL 17: persistent relational storage.
- Prisma ORM 7.10: stable Prisma major line with PostgreSQL driver adapter.
- `@prisma/adapter-pg` + `pg`: explicit driver adapter required by Prisma 7.
- Zod: fail-fast environment validation.
- Helmet: baseline HTTP security headers.
- CORS: explicit frontend-origin allow-list with credentials enabled for future cookie auth.
- express-rate-limit: initial API request limiting.

Prisma 8 was not selected because it is currently a release candidate and Better Auth's Prisma adapter documentation currently targets Prisma 7.

## Folder layout added

```text
SyncSpace/
├── apps/
│   ├── web/                    # Existing Next.js application (unchanged)
│   ├── collaboration/          # Existing Hocuspocus service (unchanged)
│   └── api/                    # New Express + Prisma service
│       ├── prisma/
│       │   └── schema.prisma
│       ├── src/
│       │   ├── lib/
│       │   ├── middleware/
│       │   ├── routes/
│       │   ├── app.ts
│       │   └── server.ts
│       ├── prisma7.config.ts
│       └── package.json
├── infra/
│   └── docker-compose.postgres.yml
└── docs/
    └── phase-4a-backend-foundation.md
```

## Windows PowerShell setup

Start PostgreSQL from the repository root:

```powershell
docker compose -f .\infra\docker-compose.postgres.yml up -d
```

In `apps/api`, create `.env` from `.env.example`, then install and generate Prisma:

```powershell
cd .\apps\api
Copy-Item .env.example .env
pnpm install
pnpm db:generate
pnpm db:migrate --name init
pnpm typecheck
pnpm dev
```

The API listens on `http://127.0.0.1:4000` by default.

## Verification

Liveness:

```powershell
Invoke-RestMethod http://127.0.0.1:4000/api/v1/health
```

Readiness (database must be up and migrated/generated client available):

```powershell
Invoke-RestMethod http://127.0.0.1:4000/api/v1/ready
```

Expected readiness response has `status: ready` and `dependencies.postgres: ready`.

## Data model overview

- `User`, `Session`, `Account`, `Verification`: Better Auth-compatible identity/session foundation.
- `Workspace`, `WorkspaceMembership`, `WorkspaceInvitation`: tenant boundaries and role membership.
- `Project`, `Task`: shared project/task data.
- `Document`, `YjsDocumentState`: shared document metadata and materialized Yjs state.
- `DocumentVersion`: binary snapshots, attributed to a user.
- `CommentThread`, `Comment`: user-attributed document discussion with anchor metadata.
- `Notification`, `ActivityEvent`: user notifications and append-oriented activity history.

The schema is designed for upcoming phases. A model's presence in the schema does not mean its endpoint or UI has been implemented.

## Security and operational boundaries

This is a local development foundation, not a production deployment.

- The API binds to `127.0.0.1` by default.
- The Compose database binds only to localhost.
- The Compose password is a development-only fallback; replace it for shared environments.
- No authentication middleware is installed in Phase 4A; there are no user-data routes yet.
- Do not expose the API or database publicly until authentication, authorization, HTTPS, secret management, backups, monitoring and rate-limit strategy are completed.
- Keep `.env` files out of Git. Commit `.env.example` only.
- Do not copy browser localStorage data into the database manually; a controlled migration/import will be implemented after auth and API contracts are ready.

## Next milestones

### Phase 4B — Authentication and workspace access

- Better Auth with Prisma 7 adapter.
- Email/password sign-up, sign-in and secure cookie sessions.
- Session-aware API middleware.
- Workspace membership checks and role policy.
- Owner/admin/member/viewer capability matrix.
- Invitation creation/acceptance with hashed, expiring tokens.

### Phase 4C — Shared resource API

- Workspace, project, task and document metadata endpoints.
- Zod request schemas and consistent error contracts.
- Database transactions and ownership checks.
- Migrate existing demo data from localStorage via an explicit import path.
- Replace frontend stores with API-backed query/mutation services.

### Phase 4D — Secure Hocuspocus integration

- Short-lived server-signed collaboration JWTs.
- Validate JWT, document ID and workspace membership inside `onAuthenticate`.
- Enforce viewer/read-write policy server-side.
- Revoke connections when membership changes.
- Move Yjs binary state persistence from local files to PostgreSQL with per-document serialized writes.

### Phase 5 — Collaboration productivity

- Anchored comments and threaded replies.
- Resolve/reopen comment threads.
- Document version snapshots and restore through controlled resynchronization.
- Shared notifications and activity feed.

Comments and version history are deliberately sequenced after real identity and shared metadata so they are genuinely multi-user and auditable.
