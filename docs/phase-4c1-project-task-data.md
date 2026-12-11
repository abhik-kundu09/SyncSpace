# SyncSpace Phase 4C1 — PostgreSQL-backed Projects and Tasks

**Status:** Implementation package prepared; local installation and runtime checks are still required.

## Scope

Phase 4C1 moves workspace project and task operations from browser `localStorage` to authenticated Express/Prisma/PostgreSQL APIs. The existing Forest & Stone UI, route structure, task board interactions, authentication and Hocuspocus editor are retained.

### Included

- Workspace-scoped project listing, creation, update and archive/restore.
- Project overview and task metrics calculated from PostgreSQL.
- Task listing, creation, editing, status movement and deletion.
- Assignee validation against actual members of the same workspace.
- Read-only enforcement for Viewer role; Owner/Admin-only project archive/restore and legacy-data import.
- Real workspace-member records in task assignee controls.
- A one-time, owner/admin-triggered import of the previous browser-local project/task store.
- API authorization on every project/task operation.
- API body limit increased to 2 MB for bounded legacy data migration.
- Existing document routes now resolve project records through the API, while document metadata remains local until Phase 4C2.

### Still pending

- PostgreSQL-backed document metadata and library CRUD (Phase 4C2).
- Real-time task broadcasts via Socket.IO/Redis (later phase). Other members see persisted changes when their data is reloaded/refetched; this slice does not claim instant task push updates.
- Hocuspocus per-user/per-document authorization and PostgreSQL Yjs persistence (Phase 4D).
- Comments, version history, notifications and activity workflows (Phase 5).

## API endpoints

All endpoints below require a valid Better Auth session.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspaces/by-slug/:slug/projects?status=ACTIVE\|ARCHIVED\|ALL` | List workspace projects and computed task metrics |
| POST | `/api/v1/workspaces/by-slug/:slug/projects` | Create a project |
| GET | `/api/v1/projects/:projectId` | Get project and current user's role |
| PATCH | `/api/v1/projects/:projectId` | Update project fields or archive/restore |
| GET | `/api/v1/projects/:projectId/tasks` | List tasks and assignee summaries |
| POST | `/api/v1/projects/:projectId/tasks` | Create task |
| PATCH | `/api/v1/tasks/:taskId` | Update task fields, status, assignee, due date or position |
| DELETE | `/api/v1/tasks/:taskId` | Delete task |
| GET | `/api/v1/workspaces/by-slug/:slug/local-import-status` | Check migration status |
| POST | `/api/v1/workspaces/by-slug/:slug/import-local-data` | Import legacy browser projects/tasks once |

### Authorization rules

- A user must have an active membership in the resource's workspace to read it.
- Members and workspace admins/owners can create and update projects/tasks.
- Viewers are read-only.
- Only Owners and Admins can archive/restore projects or import legacy browser data.
- A task assignee must be a member of that task's workspace.
- Project/task access is checked server-side; client-side button visibility is not treated as authorization.

## Legacy data import

The previous Phase 2 browser store uses the key `syncspace:projects-demo:v1`.

1. A workspace owner/admin opens the Projects directory in a browser that contains the old local data.
2. The page detects the legacy projects/tasks and offers an explicit import action.
3. The browser sends a strict payload that excludes the legacy `workspaceSlug` field; the destination workspace is determined from the authenticated API route.
4. The server validates the payload, maps project IDs, imports projects and tasks in a transaction, and records a `WorkspaceDataMigration` marker.
5. Task assignments that referred to demo identities such as `alex` or `sarah` are set to Unassigned unless the ID is an actual member ID in the destination workspace. The result reports how many assignments need to be reassigned.
6. The old localStorage key is not automatically deleted. Keeping it avoids destructive migration behavior. Once the server marker exists, the app stops offering the same import for that workspace.

The prior demo data used a fixed `smart-campus-ai` slug, while newly created Phase 4B workspace slugs may include a collision-resistant suffix. When the browser has exactly one legacy source workspace and there is no exact slug match, the migration prompt offers that sole source data for import into the currently open workspace. Import is always a user-triggered action by an Owner/Admin.

Legacy project IDs are preserved whenever they are available because the previous local document metadata and Yjs room names refer to those IDs. If a global ID collision requires a new project ID, the import creates a new UUID for that project. Task IDs are preserved when possible and changed to a UUID only when another task already owns that ID.

## Database change

Adds one table: `workspace_data_migrations`.

It records a unique `(workspaceId, sourceKey)` marker, the importing user, counts and timestamp. The migration is additive; it does not reset, delete or rewrite existing user, session, workspace or membership data.

## Installation

Use Windows PowerShell and the existing project path:

`C:\Users\KIIT\OneDrive\Desktop\SyncSpace`

1. Merge the package's `apps` and `docs` files into the existing project. Do not replace `.env`, `.env.local`, `node_modules`, the collaboration `data` directory or other local state.
2. Back up PostgreSQL before applying a migration.
3. From `apps\api`, apply the included migration and regenerate Prisma Client:

```powershell
pnpm db:deploy
pnpm db:generate
pnpm typecheck
```

4. From `apps\api`, restart the API:

```powershell
pnpm dev
```

5. From `apps\web`, restart Next.js:

```powershell
pnpm dev
```

Keep PostgreSQL and Hocuspocus running. Continue using `http://127.0.0.1:3000` and `http://127.0.0.1:4000`; do not mix `localhost` and `127.0.0.1` during local authentication.

## Verification plan

1. `GET http://127.0.0.1:4000/api/v1/health` returns `ok`.
2. `GET http://127.0.0.1:4000/api/v1/ready` reports PostgreSQL `ready`.
3. Sign in and open the workspace Projects directory.
4. If legacy browser data is found, review the import prompt and import it as the workspace Owner/Admin.
5. Confirm project and task counts match the import summary; inspect tasks with legacy demo assignees and reassign them to actual workspace members.
6. Create a project and verify it remains after refresh.
7. Create/edit/move/delete tasks and verify each operation after refresh.
8. Sign in from another browser account that belongs to the same workspace; reload the project list/board and verify it sees the same database-backed projects and tasks.
9. Sign in as a Viewer and verify read access works while write actions are rejected by the API.
10. Confirm the existing Yjs editor still opens for existing project IDs. Document titles/library metadata remain browser-local in this phase.

## Runtime validation status

The generated source files passed TypeScript/TSX syntax transpilation in the package-building environment. A full project typecheck, Prisma migration application, database integration test and browser test must be performed in the user's local SyncSpace installation; those cannot be claimed as completed until the commands above pass there.
