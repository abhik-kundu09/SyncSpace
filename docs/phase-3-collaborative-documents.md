# Phase 3 — Collaborative Documents

This phase adds the first real-time editing vertical slice to SyncSpace:

- TipTap provides the rich-text editing UI.
- Yjs maintains the shared CRDT document state.
- Hocuspocus provides the WebSocket synchronization server.
- CollaborationCaret shares participant names, cursors and selections.
- The local Hocuspocus server persists Yjs binary updates to files under `apps/collaboration/data/`.
- Document title/library metadata remains browser-local until the authenticated API/database phase.

## Important development-only security note

The current app does not yet have real user authentication or workspace membership enforcement. The shared `NEXT_PUBLIC_SYNCSPACE_COLLAB_TOKEN` is intentionally a local-development bootstrap token and is visible in the browser bundle. The collaboration server binds to `127.0.0.1` by default. Do not expose this server to the internet, use real/private documents, or deploy this configuration. Production authentication and per-document read/write authorization must be added before deployment.

## Runtime requirement

Use **Node.js 22 or newer** for the Hocuspocus v4 collaboration server. Check with `node -v` in both PowerShell terminals before installing. Hocuspocus v4 documents Node.js 22+ as its Node runtime requirement.

## 1. Install frontend packages

Open PowerShell in the existing OneDrive project location:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\web

pnpm add @tiptap/react@^3 @tiptap/pm@^3 @tiptap/starter-kit@^3 @tiptap/extension-collaboration@^3 @tiptap/extension-collaboration-caret@^3 @tiptap/extension-placeholder@^3 @hocuspocus/provider@^4 @hocuspocus/provider-react@^4 yjs@^13.6.8
```

The Hocuspocus React bindings are the v4 React lifecycle integration. Keep `@hocuspocus/provider` and `@hocuspocus/provider-react` on compatible versions; the command above installs matching current releases through pnpm.

## 2. Configure the frontend

From `apps/web`:

```powershell
Copy-Item .env.local.example .env.local
```

The example file contains:

```dotenv
NEXT_PUBLIC_HOCUSPOCUS_URL=ws://127.0.0.1:1234
NEXT_PUBLIC_SYNCSPACE_COLLAB_TOKEN=syncspace-local-dev-token-change-me
```

These values must match the collaboration server's `.env` file. Restart Next.js after changing `.env.local` because public environment variables are read during the build/dev-server startup.

## 3. Install the collaboration server packages

Open a second PowerShell terminal:

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\collaboration

Copy-Item .env.example .env

pnpm add @hocuspocus/server@^4 yjs@^13.6.8 dotenv
pnpm add -D tsx typescript @types/node
```

The server uses Node's filesystem APIs for local binary persistence. It intentionally does not use SQLite/better-sqlite3 in this first Windows development slice, avoiding native-addon installation issues on some Node/Windows combinations.

## 4. Run both services

**Terminal A — collaboration server:**

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\collaboration
pnpm dev
```

Expected startup message:

```text
SyncSpace collaboration server listening on ws://127.0.0.1:1234
```

**Terminal B — Next.js frontend:**

```powershell
cd C:\Users\KIIT\OneDrive\Desktop\SyncSpace\apps\web
pnpm dev
```

## 5. Create and test a collaborative document

1. Open `http://localhost:3000/w/smart-campus-ai/projects/syncspace`.
2. Select **Documents**.
3. Create a document.
4. Wait for the editor status to become **Connected**. The editor stays read-only until the server connection and initial synchronization are ready.
5. Type a few paragraphs and use the formatting toolbar.
6. Open the exact same document URL in a second browser profile or an Incognito window.
7. Wait for the second editor to connect. The second session receives a generated guest name and cursor color.
8. Type in both sessions. Changes should converge and remote cursor/selection indicators should appear.
9. Wait at least 3 seconds after the final edit so the Hocuspocus debounced store hook can run.
10. Refresh both sessions. The content should load again.
11. Stop the collaboration server with `Ctrl+C`, then start it again with `pnpm dev`. Reopen the document. The Yjs binary state should be restored from disk.

The starter project `syncspace` is present in the initial local demo data. If you test a project created only in another browser's local storage, that project metadata will not exist in the second browser yet; use the seeded `syncspace` project for the first multi-session test.

## 6. Where data is stored

| Data | Current location | Scope |
|---|---|---|
| Document title and library metadata | Browser `localStorage` (`syncspace:documents:v1`) | Per browser profile |
| Collaboration content | `apps/collaboration/data/*.yjs` | Shared by clients connected to this local server |
| Guest collaborator identity | Browser `sessionStorage` | Per browser tab/session |

The `.yjs` files contain Yjs binary updates. Do not convert the primary collaboration state to JSON/HTML and recreate a Y.Doc from that view; the binary update is the CRDT source of truth.

## 7. Current scope and known limitations

Implemented in this phase:

- Workspace and project document library views.
- Create and rename document titles (browser-local metadata).
- Rich-text editing: bold, italic, headings, lists, quotes, code blocks and horizontal rules.
- Yjs collaborative document state.
- Hocuspocus WebSocket synchronization.
- Live collaborator presence, cursors and selections.
- Connection/synchronization status.
- Local binary document persistence with atomic file replacement.
- Document room name validation and a local shared-token check.

Not implemented yet:

- Real login/session authentication.
- Server-side workspace/project membership authorization.
- Per-user read-only permissions.
- Shared document title metadata via an API/database.
- PostgreSQL/Prisma persistence.
- Comments, version history and document restoration.
- Offline IndexedDB persistence.
- Production deployment, TLS and secrets management.

Do not mark those items as complete in the root README until their implementation and tests are finished.

## 8. Troubleshooting

### Editor remains on “Connecting” or “Collaboration offline”

- Confirm Terminal A is running and listening on port `1234`.
- Confirm `apps/web/.env.local` contains the same token as `apps/collaboration/.env`.
- Restart `pnpm dev` in `apps/web` after changing `.env.local`.
- Check whether another process is already using port `1234`.

### Authentication rejected

The two token values must match exactly, including case and punctuation. Restart both services after editing either environment file.

### Port already in use

Change `PORT` in `apps/collaboration/.env` and update `NEXT_PUBLIC_HOCUSPOCUS_URL` in `apps/web/.env.local` to the same port. Restart both services.

### Documents work in one browser but not another

Use the exact same document URL. Each browser has its own local document title metadata, but the shared Yjs content is held by the same collaboration server. The seeded `syncspace` project is available in the initial demo data in both profiles.

### Document content does not appear after restart

Wait several seconds after editing before stopping the server. Stop it with `Ctrl+C` so Hocuspocus can flush pending debounced writes. Confirm that `.yjs` files exist under `apps/collaboration/data/`.

## 9. References

- [Tiptap React integration](https://tiptap.dev/docs/editor/getting-started/install/react)
- [Tiptap real-time collaboration](https://tiptap.dev/docs/editor/extensions/collaboration)
- [Hocuspocus React bindings](https://tiptap.dev/docs/hocuspocus/provider/react)
- [Hocuspocus server configuration](https://tiptap.dev/docs/hocuspocus/server/configuration)
- [Hocuspocus authentication hooks](https://tiptap.dev/docs/hocuspocus/server/hooks)
- [Hocuspocus persistence](https://tiptap.dev/docs/hocuspocus/guides/persistence)
