# SyncSpace

**Work together. Stay in sync.**

SyncSpace is a collaborative workspace for software engineering teams. It brings project organization, Kanban task management, team visibility and shared technical documentation into one focused workspace. Its long-term technical centerpiece is real-time collaborative document editing powered by Yjs.

> **Project status: Frontend MVP in progress (pre-alpha).** The current application is a working Next.js frontend with a Forest & Stone design system, responsive workspace shell, project and task workflows, a members directory, and browser-local demo persistence. The Express API, PostgreSQL/Prisma backend, authentication, shared multi-user data, and Yjs/Hocuspocus collaboration service are planned and are not yet implemented. This README distinguishes working frontend behavior from the target architecture.

---

## Contents

- [Product overview](#product-overview)
- [Current implementation status](#current-implementation-status)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Design system](#design-system)
- [Application architecture](#application-architecture)
- [Planned real-time collaboration](#planned-real-time-collaboration)
- [Planned database design](#planned-database-design)
- [Planned API](#planned-api)
- [Security and authorization](#security-and-authorization)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Local persistence](#local-persistence)
- [Responsive design](#responsive-design)
- [Testing](#testing)
- [Deployment direction](#deployment-direction)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Product overview

Engineering teams often spread project information across documents, task boards, chat applications and spreadsheets. This fragmentation makes it harder to understand progress, find decisions, coordinate work and keep technical documentation current.

SyncSpace aims to provide one shared environment where an engineering team can:

- Organize work into workspaces and projects.
- Create, assign, prioritize and track tasks on a Kanban board.
- See project progress and recent workspace activity.
- Find teammates and understand their workspace roles.
- Write and edit technical documents together.
- See collaborator presence, comments and document changes as they happen.

### Target users

The initial audience is small software engineering teams, including:

- Student software project teams.
- Hackathon teams.
- Open-source contributor groups.
- Small startup engineering teams.

The first product iteration is designed around small teams of approximately 2–10 members. This is a product-design target, not a tested capacity claim.

### Product principles

1. **One source of truth:** project information should live with the project.
2. **Collaboration first:** relevant team changes should be visible without manual refreshes.
3. **Reliable editing:** concurrent document changes must not silently overwrite one another.
4. **Clear permissions:** every shared resource must be protected by server-side authorization.
5. **Calm UX:** the interface should be simple, readable and predictable—not overloaded with decorative dashboards.

---

## Current implementation status

The current milestone is a frontend-first MVP. Interactive demo behavior should not be confused with a production backend or shared multi-user persistence.

| Area | Status | Current behavior |
|---|---|---|
| Next.js application | Implemented | Next.js App Router application runs locally. |
| Forest & Stone design system | Implemented | Semantic light/dark tokens are defined in the global stylesheet. |
| Theme switching | Implemented | Light, dark and system theme selection; mobile theme control is available. |
| Workspace application shell | Implemented | Responsive sidebar, workspace navigation, top bar, profile and notification UI. |
| Workspace dashboard | Implemented (demo data) | Statistics, recent activity and recent project cards. |
| Recent project navigation | Implemented | Clicking the project card opens its corresponding project overview. |
| Project directory | Implemented (demo data) | Create, search, archive and restore project interactions. |
| Project overview | Implemented (demo data) | Project summary and task/progress information. |
| Kanban task board | Implemented (demo data) | Four statuses, task creation/editing, assignee, priority, due date, filtering and drag-and-drop. |
| Browser-local persistence | Implemented | Demo project/task changes persist in the same browser using local storage. This is not shared between users or devices. |
| Responsive project UI | Implemented | Mobile/tablet layout refinements, horizontally scrollable Kanban columns and mobile-friendly dialogs. |
| Workspace members directory | Implemented (illustrative data) | Member cards/list, roles, search and filtering. Contributor records are not yet backed by real accounts. |
| Activity and notifications | Demo UI | Illustrative activity and notification content; no server event delivery. |
| Documents route | Placeholder | Route exists; collaborative editor is not yet implemented. |
| Authentication and sessions | Planned | Not yet implemented. |
| Express REST API | Planned | Not yet implemented. |
| PostgreSQL and Prisma | Planned | Not yet implemented. |
| Shared workspace data and RBAC enforcement | Planned | Current frontend role/member examples are illustrative only. |
| TipTap + Yjs + Hocuspocus | Planned | Real-time document editing is not yet implemented. |
| Socket.IO + Redis events | Planned | Not yet implemented. |
| Automated test suite | Planned | Manual frontend checks have been performed; automated coverage is future work. |

### Current routes

The sample workspace slug used in the frontend demo is `smart-campus-ai`.

| Route | Purpose | Status |
|---|---|---|
| `/design-preview` | Design system preview | Working |
| `/w/smart-campus-ai` | Workspace overview | Working |
| `/w/smart-campus-ai/projects` | Project directory | Working |
| `/w/smart-campus-ai/projects/syncspace` | Project overview | Working |
| `/w/smart-campus-ai/projects/syncspace/board` | Kanban board | Working |
| `/w/smart-campus-ai/members` | Team members directory | Working |
| `/w/smart-campus-ai/activity` | Activity view | Demo / placeholder data |
| `/w/smart-campus-ai/documents` | Documents area | Placeholder |
| `/w/smart-campus-ai/settings` | Workspace settings | Placeholder / demo |

---

## Features

### Workspace experience

- Responsive navigation and workspace shell.
- Workspace switcher with sample workspaces.
- Overview statistics and recent activity.
- Search and notification interface.
- Profile menu and theme preferences.

### Project management

- Project directory with search.
- Create projects with a name and description.
- Archive and restore projects.
- Open the project overview by selecting the project card.
- Display project progress and summary information.

### Task management

- Four task statuses: `To Do`, `In Progress`, `In Review` and `Done`.
- Create and edit tasks.
- Set task priority, assignee and due date.
- Move tasks between columns using drag-and-drop.
- Filter tasks by priority.
- Persist demo changes in browser local storage.

### Team directory

- Workspace members view.
- Illustrative member names, avatars, emails and roles.
- Search and filters for the sample directory.
- Online/presence indicators are demo presentation data, not live presence yet.

### UI and accessibility details

- Light, dark and system themes.
- Mobile-friendly navigation and notification popover.
- Responsive project cards, forms and dialogs.
- Horizontal scrolling within the Kanban board on narrow screens.
- Keyboard focus indicators and semantic controls where applicable.
- Forest-themed primary action buttons, with softer action fills in dark mode.

---

## Technology stack

The stack below separates technologies already used by the frontend from the proposed backend and collaboration stack.

### Implemented frontend stack

| Technology | Responsibility |
|---|---|
| [Next.js](https://nextjs.org/) 16 App Router | React application, routing and page composition. |
| [React](https://react.dev/) | Component-based UI. |
| [TypeScript](https://www.typescriptlang.org/) | Static typing. |
| [Tailwind CSS](https://tailwindcss.com/) v4 | Utility styling and design tokens. |
| [next-themes](https://github.com/pacocoursey/next-themes) | Light, dark and system theme handling. |
| [Lucide React](https://lucide.dev/) | Interface icons. |
| Geist / Geist Mono | UI and monospace typography through `next/font`. |
| pnpm | Package manager and local development scripts. |
| Browser `localStorage` | Local demo persistence for project/task changes. |

### Planned backend and collaboration stack

| Technology | Planned responsibility |
|---|---|
| Node.js | Backend runtime. |
| Express | Versioned REST API and business logic. |
| Better Auth | Authentication and session management. |
| PostgreSQL | Persistent relational data and shared workspace records. |
| Prisma ORM | Database schema, migrations and typed access. |
| Zod | Request and input validation. |
| TanStack Query | Frontend server-state fetching, caching and invalidation. |
| TipTap | Rich-text editor interface. |
| Yjs | CRDT-based concurrent document state and awareness. |
| Hocuspocus | WebSocket collaboration server for Yjs documents. |
| Socket.IO | Application-level events such as task updates and notifications. |
| Redis | Pub/Sub and cross-instance Socket.IO event distribution. |
| Vitest | Unit and service-level tests. |
| Playwright | Browser end-to-end tests. |
| Docker | Reproducible local and deployment environments. |
| Vercel + container hosting | Proposed frontend and persistent backend deployment. |

> The planned stack is the target architecture, not a claim that those services are already integrated. Versions and package choices will be confirmed when each implementation milestone begins.

---

## Design system

SyncSpace uses the **Forest & Stone** visual identity: minimal, calm, warm and engineering-focused. Light and dark modes are both first-class experiences.

### Brand palette

| Name | Hex | Use |
|---|---|---|
| Forest Teal | `#1E6B62` | Primary brand and light-theme actions. |
| Deep Forest | `#173B37` | Dark brand surfaces and strong text accents. |
| Soft Sage | `#E5F1ED` | Selected navigation and subtle brand surfaces. |
| Muted Copper | `#C47C55` | Restrained highlights and decorative accents. |

### Light theme

| Token | Hex |
|---|---|
| Background | `#F6F7F3` |
| Surface | `#FFFFFF` |
| Surface subtle | `#EEF1EC` |
| Surface muted | `#E8EDE7` |
| Border | `#E1E7E1` |
| Strong border | `#C9D4CC` |
| Primary text | `#1F2B28` |
| Secondary text | `#52635D` |
| Muted text | `#626F69` |
| Primary | `#1E6B62` |
| Primary hover | `#18594F` |
| Primary active | `#124A43` |
| Primary subtle | `#E5F1ED` |
| Primary action | `#1E6B62` |

### Dark theme

| Token | Hex |
|---|---|
| Background | `#121A18` |
| Surface | `#1A2421` |
| Surface subtle | `#22302B` |
| Surface muted | `#26352F` |
| Border | `#33423B` |
| Strong border | `#46574F` |
| Primary text | `#EFF4F1` |
| Secondary text | `#C0CDC6` |
| Muted text | `#A0AEA8` |
| Primary | `#75B8AA` |
| Primary hover | `#8AC9BC` |
| Primary active | `#5FA394` |
| Primary subtle | `#1D3832` |
| Primary action | `#385F55` |
| Action hover | `#42695F` |
| Action active | `#2D5149` |
| Action foreground | `#F1F5F2` |

Filled primary buttons should use the semantic `action` tokens (`bg-action`, `hover:bg-action-hover`, `active:bg-action-active`) rather than the brighter `primary` token. This keeps dark-mode actions softer while preserving the brighter forest accent for links, icons and focus states.

### Semantic colors

| Meaning | Light background / foreground | Dark background / foreground |
|---|---|---|
| Success | `#EAF4EE` / `#276749` | `#1D382D` / `#9DD6B2` |
| Warning | `#F7F0DE` / `#8A5A16` | `#342819` / `#E6BD76` |
| Danger | `#FBEDEE` / `#A63845` | `#3B2025` / `#F0A1A8` |
| Information | `#EAF1F8` / `#35658C` | `#1B2D3D` / `#8DB9E5` |

### Typography and component language

- **Geist Sans:** UI labels, headings and body text.
- **Geist Mono:** code and technical identifiers.
- 4px base spacing scale.
- Rounded controls (approximately 8px), cards (10–12px) and dialogs (14px).
- Subtle borders and restrained shadows.
- Muted copper is an occasional accent, not a status color.
- Both themes should preserve semantic meaning and readability.

### Collaborative cursor colors (planned)

| Collaborator | Light | Dark |
|---|---|---|
| User 01 | `#1E6B62` | `#75B8AA` |
| User 02 | `#3568A8` | `#7FADE8` |
| User 03 | `#A65331` | `#E2A47D` |
| User 04 | `#A94360` | `#E28CA5` |
| User 05 | `#4E6692` | `#9DAFD8` |
| User 06 | `#5C702F` | `#B0C77A` |
| User 07 | `#855A91` | `#C09ACB` |
| User 08 | `#216D78` | `#75C0C8` |

---

## Application architecture

### Current architecture

The current milestone is a client-side Next.js frontend. Project and task demo state is stored in the browser; there is no server-side shared source of truth yet.

```mermaid
flowchart TB
    U[User browser]
    U --> N[Next.js App Router]
    N --> UI[Workspace shell and feature components]
    UI --> THEME[Forest & Stone theme tokens]
    UI --> LOCAL[Browser localStorage demo state]
```

### Target architecture

The intended production architecture is a **modular monolith for core business operations plus a dedicated collaboration service**. This provides clear domain boundaries without introducing unnecessary microservice complexity during the MVP.

```mermaid
flowchart TB
    B[Browser / Next.js client]
    B -->|HTTPS / REST| API[Express API]
    B <-->|WebSocket / Yjs sync| H[Hocuspocus collaboration server]
    B <-->|Socket.IO events| API
    API --> AUTH[Better Auth]
    API --> DB[(PostgreSQL)]
    API <--> R[(Redis)]
    H --> DB
    H -. optional multi-instance coordination .-> R
    DB --- DATA[Users, workspaces, projects, tasks, comments, document state]
```

### Planned service responsibilities

| Service | Responsibility |
|---|---|
| `apps/web` | Next.js UI, routes, client interactions and editor interface. |
| `apps/api` | Express REST endpoints, authorization, business rules and application event broadcasting. |
| `apps/collaboration` | Hocuspocus WebSocket server, Yjs room lifecycle, connection authorization and document persistence hooks. |
| `packages/db` | Shared Prisma schema, migrations and database client. |
| `packages/auth` | Shared Better Auth configuration and authorization helpers. |
| `packages/shared` | Shared TypeScript types, Zod schemas, constants and event contracts. |

### Communication boundaries

1. **REST API:** workspace, project, task, membership, comment and notification operations.
2. **Hocuspocus + Yjs WebSocket:** collaborative document updates, document synchronization, cursor positions and editor awareness.
3. **Socket.IO:** application-level events such as task changes, comment notifications and activity updates.

Document keystrokes will not be sent through Socket.IO. Yjs/Hocuspocus owns document synchronization; Socket.IO handles other application events.

### Planned application event flow

```mermaid
sequenceDiagram
    participant U as User browser
    participant API as Express API
    participant DB as PostgreSQL
    participant R as Redis / Socket.IO adapter
    participant T as Teammate browser
    U->>API: Update task
    API->>API: Authenticate and authorize
    API->>DB: Validate and persist change
    DB-->>API: Commit successful
    API->>R: Publish task-updated event
    R-->>T: Broadcast to authorized room
    T->>T: Update task interface
```

The production server should commit business-data changes before broadcasting the corresponding event. PostgreSQL remains the source of truth.

---

## Planned real-time collaboration

Real-time document editing is the primary technical differentiator planned for SyncSpace.

### Components

- **TipTap:** rich-text editor UI.
- **Yjs:** CRDT document model that merges concurrent updates.
- **Yjs Awareness:** ephemeral collaborator presence, cursor and selection information.
- **Hocuspocus:** WebSocket provider/server for distributing Yjs document updates.
- **PostgreSQL `BYTEA`:** persistent binary Yjs document state.

### Planned connection flow

```mermaid
sequenceDiagram
    participant A as User A
    participant H as Hocuspocus
    participant DB as PostgreSQL
    participant B as User B
    A->>H: Connect to authorized document room
    H->>DB: Load persisted Yjs state
    DB-->>H: Binary document state
    H-->>A: Synchronize document
    B->>H: Connect to same document room
    H-->>B: Synchronize current state
    A->>H: Send Yjs update
    H-->>B: Broadcast update
    B->>B: Apply update to local Yjs document
    A->>H: Publish awareness / cursor update
    H-->>B: Broadcast awareness
    H->>DB: Persist updated binary state
```

### Planned persistence rules

- Persist encoded Yjs state as binary data, not by repeatedly converting it to plain JSON and reconstructing a CRDT document.
- Use debounced persistence where appropriate while ensuring the server can acknowledge durable storage.
- Keep document metadata separate from binary collaboration state.
- A successful WebSocket connection alone is not proof that edits are durably saved.
- Version restore must be a controlled operation that resynchronizes connected clients.

Planned collaboration targets include concurrent editing, cursor presence, read-only viewers, reconnection and document recovery after service restarts. A first load-test target is 10 concurrent editor clients; this is a target to verify, not a measured capacity result.

---

## Planned database design

PostgreSQL is the planned relational source of truth. Prisma will define models, relations, constraints and migrations.

### Core entities

| Entity | Purpose |
|---|---|
| `User` | User profile and identity; authentication fields managed by Better Auth. |
| `Session` | Authenticated sessions managed by Better Auth. |
| `Account` | Linked authentication accounts managed by Better Auth. |
| `Verification` | Verification records managed by Better Auth. |
| `Workspace` | Team workspace and ownership metadata. |
| `WorkspaceMember` | User-to-workspace membership and role. |
| `WorkspaceInvite` | Expiring workspace invitations. |
| `Project` | Project belonging to a workspace. |
| `Task` | Work item belonging to a project. |
| `Document` | Document metadata belonging to a project. |
| `YjsDocumentState` | Persisted binary Yjs state, one current state per document. |
| `DocumentVersion` | Stored document snapshots and version metadata. |
| `DocumentCommentThread` | Comment anchor and resolution state. |
| `DocumentComment` | Comment or reply within a thread. |
| `Notification` | User-specific notification record. |
| `ActivityEvent` | Append-oriented record of workspace activity. |

### Entity relationship overview

```mermaid
erDiagram
    USER ||--o{ WORKSPACE_MEMBER : joins
    WORKSPACE ||--o{ WORKSPACE_MEMBER : contains
    WORKSPACE ||--o{ WORKSPACE_INVITE : issues
    WORKSPACE ||--o{ PROJECT : contains
    PROJECT ||--o{ TASK : contains
    PROJECT ||--o{ DOCUMENT : contains
    DOCUMENT ||--|| YJS_DOCUMENT_STATE : persists
    DOCUMENT ||--o{ DOCUMENT_VERSION : snapshots
    DOCUMENT ||--o{ DOCUMENT_COMMENT_THREAD : has
    DOCUMENT_COMMENT_THREAD ||--o{ DOCUMENT_COMMENT : contains
    USER ||--o{ TASK : assigned
    USER ||--o{ DOCUMENT_COMMENT : writes
    USER ||--o{ NOTIFICATION : receives
    WORKSPACE ||--o{ ACTIVITY_EVENT : records
```

### Important model fields

**Workspace**

- `id` (UUID primary key), `name`, `slug`, `description`.
- `ownerId` (user reference), `createdAt`, `updatedAt`.
- Unique workspace slug.

**WorkspaceMember**

- `workspaceId`, `userId`, `role` (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`), `joinedAt`.
- Composite uniqueness on `(workspaceId, userId)`.

**WorkspaceInvite**

- `id`, `workspaceId`, optional `invitedEmail`, `tokenHash`, `role`, `expiresAt`, `acceptedAt`, `createdAt`.
- Store only a hash of the invitation token.

**Project**

- `id`, `workspaceId`, `name`, `slug`, `description`.
- `status` (`ACTIVE`, `ARCHIVED`), `createdById`, `createdAt`, `updatedAt`.
- Unique `(workspaceId, slug)`.

**Task**

- `id`, `projectId`, `title`, `description`.
- `status` (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`).
- `priority` (`LOW`, `MEDIUM`, `HIGH`, `URGENT`).
- Nullable `assigneeId`, `createdById`, nullable `dueAt`, `position`, timestamps.

**Document**

- `id`, `projectId`, `title`, `createdById`, `lastEditedById`, timestamps.

**YjsDocumentState**

- `documentId` (primary key and document reference), `state` (`BYTEA`), `updatedAt`.

**DocumentVersion**

- `id`, `documentId`, `versionNumber`, `snapshot` (`BYTEA`), `createdById`, optional `label`, `createdAt`.
- Unique `(documentId, versionNumber)`.

**DocumentCommentThread**

- `id`, `documentId`, `authorId`, `anchorData` (`JSONB`), `resolvedAt`, `resolvedById`, `createdAt`.

**DocumentComment**

- `id`, `threadId`, `authorId`, `body`, timestamps.

**Notification**

- `id`, `recipientId`, optional `actorId`, `workspaceId`, `type`, `payload` (`JSONB`), `readAt`, `createdAt`.

**ActivityEvent**

- `id`, `workspaceId`, optional `actorId`, `entityType`, `entityId`, `action`, `metadata` (`JSONB`), `createdAt`.

### Integrity and indexing plan

- Index foreign keys and frequent filters.
- Index tasks by `(projectId, status)` and by `assigneeId` / `dueAt` where useful.
- Enforce workspace membership uniqueness and project slug uniqueness within a workspace.
- Use transactions for multi-row operations.
- Store timestamps in UTC.
- Define explicit foreign-key delete behavior.
- Treat activity records as append-only history.

> This is the proposed data model. The Prisma schema and database migrations have not yet been implemented.

---

## Planned API

The planned REST API is versioned under `/api/v1`. The routes below are **design contracts and are not yet implemented**.

### Authentication

Authentication and session endpoints will be provided by the Better Auth integration.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/sign-up/email` | Register with email and password. |
| POST | `/api/auth/sign-in/email` | Sign in. |
| POST | `/api/auth/sign-out` | Sign out. |
| GET | `/api/auth/get-session` | Retrieve the current session. |

### Workspaces and members

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspaces` | List workspaces for the current user. |
| POST | `/api/v1/workspaces` | Create a workspace. |
| GET | `/api/v1/workspaces/:workspaceId` | Retrieve workspace details. |
| PATCH | `/api/v1/workspaces/:workspaceId` | Update workspace metadata. |
| GET | `/api/v1/workspaces/:workspaceId/members` | List workspace members. |
| POST | `/api/v1/workspaces/:workspaceId/invites` | Create an invitation. |
| POST | `/api/v1/invites/:token/accept` | Accept a valid invitation. |
| PATCH | `/api/v1/workspaces/:workspaceId/members/:userId` | Change a member role. |
| DELETE | `/api/v1/workspaces/:workspaceId/members/:userId` | Remove a member. |

### Projects

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspaces/:workspaceId/projects` | List workspace projects. |
| POST | `/api/v1/workspaces/:workspaceId/projects` | Create a project. |
| GET | `/api/v1/projects/:projectId` | Retrieve project details. |
| PATCH | `/api/v1/projects/:projectId` | Update a project. |
| DELETE | `/api/v1/projects/:projectId` | Archive or delete a project according to policy. |

### Tasks

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/projects/:projectId/tasks` | List project tasks. |
| POST | `/api/v1/projects/:projectId/tasks` | Create a task. |
| GET | `/api/v1/tasks/:taskId` | Retrieve task details. |
| PATCH | `/api/v1/tasks/:taskId` | Update task fields or status. |
| DELETE | `/api/v1/tasks/:taskId` | Delete a task. |

### Documents and version history

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/projects/:projectId/documents` | List documents. |
| POST | `/api/v1/projects/:projectId/documents` | Create document metadata and collaboration state. |
| GET | `/api/v1/documents/:documentId` | Retrieve document metadata. |
| PATCH | `/api/v1/documents/:documentId` | Rename or update metadata. |
| DELETE | `/api/v1/documents/:documentId` | Delete a document according to retention policy. |
| GET | `/api/v1/documents/:documentId/versions` | List saved versions. |
| POST | `/api/v1/documents/:documentId/versions` | Create a named/manual snapshot. |
| POST | `/api/v1/documents/:documentId/restore/:versionId` | Restore a version through a controlled resynchronization flow. |

Document content updates will use the Hocuspocus WebSocket connection rather than a conventional REST `PUT` of the entire document body.

### Comments, notifications and activity

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/documents/:documentId/threads` | Create a document comment thread. |
| POST | `/api/v1/threads/:threadId/comments` | Add a comment or reply. |
| PATCH | `/api/v1/threads/:threadId/resolve` | Resolve a comment thread. |
| GET | `/api/v1/notifications` | List the current user's notifications. |
| PATCH | `/api/v1/notifications/:notificationId/read` | Mark a notification as read. |
| GET | `/api/v1/workspaces/:workspaceId/activity` | Retrieve workspace activity. |

### API conventions (planned)

- Validate request bodies and query parameters with Zod.
- Use consistent JSON response envelopes and structured error codes.
- Return appropriate HTTP status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`).
- Paginate potentially large collections.
- Use transactions for related writes.
- Verify resource membership and role on every protected operation.
- Never trust workspace, project or document IDs supplied by the client without verifying their relationships.

---

## Planned real-time application events

Socket.IO is planned for application events that are not document CRDT updates.

### Room model

- `workspace:{workspaceId}`
- `project:{projectId}`

The server must authorize membership before allowing a socket to join a room.

### Planned server events

| Event | Purpose |
|---|---|
| `task:created` | A task was created. |
| `task:updated` | A task was changed. |
| `task:deleted` | A task was deleted. |
| `document:created` | Document metadata was created. |
| `comment:created` | A comment or thread was added. |
| `notification:new` | A new notification is available. |
| `activity:new` | A workspace activity event was recorded. |

The Redis Socket.IO adapter is intended for cross-instance broadcast when multiple API instances are deployed. Redis is not the source of truth for tasks, comments or notifications; PostgreSQL is.

---

## Security and authorization

Security is a first-class requirement because workspaces contain private team data. The rules below describe the planned production implementation; the current frontend demo does not yet enforce server-side identity or workspace permissions.

### Workspace roles

| Role | Intended permissions |
|---|---|
| Owner | Full workspace control, ownership and deletion. |
| Admin | Manage workspace settings, members and projects, subject to owner-only restrictions. |
| Member | Create and edit permitted project content, tasks and documents. |
| Viewer | Read workspace content without modifying it. |

### Authorization rules

For every protected operation, the server must verify:

1. The request has a valid authenticated session or collaboration credential.
2. The user is an active member of the resource's workspace.
3. The user's role permits the requested action.
4. The target project, task or document belongs to that workspace.

### Collaboration connection security

1. The client requests authorization for a specific document.
2. The server validates the user's session and workspace membership.
3. The server issues or validates a short-lived, document-scoped collaboration credential.
4. Hocuspocus verifies the credential during connection authentication.
5. Viewer connections are read-only.
6. Removed members and expired credentials are denied or disconnected.

### Additional controls

- Store invitation tokens as hashes and enforce expiry.
- Keep secrets on the server; never expose them through `NEXT_PUBLIC_` variables.
- Use HTTPS and secure cookies in production.
- Configure explicit CORS origins.
- Validate request payloads and limit upload / WebSocket message sizes.
- Apply rate limits to authentication, invitation and mutation endpoints.
- Avoid logging passwords, session cookies, bearer tokens or raw invitation tokens.
- Keep PostgreSQL and Redis off the public network.

---

## Repository structure

### Current frontend structure

The active frontend lives in `apps/web`. Feature routes and reusable UI components are organized around the Next.js App Router.

```text
SyncSpace/
├── .gitignore
├── README.md
└── apps/
    └── web/
        ├── public/
        ├── src/
        │   ├── app/
        │   │   ├── (workspace)/
        │   │   │   └── w/
        │   │   │       └── [workspaceSlug]/
        │   │   │           ├── layout.tsx
        │   │   │           ├── page.tsx
        │   │   │           ├── projects/
        │   │   │           ├── activity/
        │   │   │           ├── documents/
        │   │   │           ├── members/
        │   │   │           └── settings/
        │   │   ├── design-preview/
        │   │   ├── globals.css
        │   │   ├── layout.tsx
        │   │   └── page.tsx
        │   ├── components/
        │   │   ├── app-shell/
        │   │   └── theme-switcher.tsx
        │   ├── features/
        │   │   ├── members/
        │   │   └── projects/
        │   └── providers/
        │       └── theme-provider.tsx
        └── package.json
```

### Target monorepo structure (planned)

```text
SyncSpace/
├── apps/
│   ├── web/                    # Next.js frontend
│   ├── api/                    # Express REST API
│   └── collaboration/          # Hocuspocus / Yjs WebSocket service
├── packages/
│   ├── db/                     # Prisma schema, migrations and client
│   ├── auth/                   # Shared Better Auth configuration
│   ├── shared/                 # Shared types, schemas and event contracts
│   └── config/                 # Shared TypeScript / lint configuration
├── infra/
│   └── docker-compose.yml      # Local PostgreSQL and Redis services
├── docs/
│   ├── PRD.md
│   ├── architecture.md
│   ├── database-design.md
│   └── API.md
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

The target structure is a roadmap, not a claim that the API, collaboration app or shared packages already exist.

---

## Getting started

### Prerequisites

- Node.js version supported by the installed Next.js release.
- pnpm.
- Git.
- A modern browser.

### Run the current frontend

From the repository root:

```powershell
cd apps/web
pnpm install
pnpm dev
```

Open:

- Workspace demo: `http://localhost:3000/w/smart-campus-ai`
- Projects: `http://localhost:3000/w/smart-campus-ai/projects`
- Kanban board: `http://localhost:3000/w/smart-campus-ai/projects/syncspace/board`
- Team members: `http://localhost:3000/w/smart-campus-ai/members`
- Design preview: `http://localhost:3000/design-preview`

Stop the development server with `Ctrl + C`.

### Current frontend scripts

The current development command is:

```powershell
pnpm dev
```

Use `pnpm run` inside `apps/web` to inspect the scripts available in the checked-out version. Build and production-start scripts should only be documented as available after they have been added and verified in `apps/web/package.json`.

---

## Local persistence

The current project and task demo uses browser `localStorage` so changes can survive refreshes in the same browser profile.

This has important limitations:

- Data is local to the browser and origin.
- `localhost:3000` and a LAN address such as `10.x.x.x:3000` have separate browser storage.
- Data is not shared with another user, browser profile or device.
- Clearing site data removes the locally stored demo state.
- Local storage is not a substitute for server-side persistence, backups or authorization.

The planned PostgreSQL-backed API will replace this demo persistence when backend implementation begins.

---

## Responsive design

The interface is designed for desktop, tablet and mobile screens.

| Viewport | Intended behavior |
|---|---|
| Large desktop | Full sidebar, dashboard panels and four-column Kanban board. |
| Laptop | Full or compact sidebar and flexible content panels. |
| Tablet | Collapsible navigation and reduced column density. |
| Mobile | Navigation drawer, compact header, viewport-contained notifications and horizontally scrollable Kanban columns. |

Responsive refinements include mobile theme switching, notification popover sizing, project card wrapping, task dialog sizing and touch-friendly task status controls. Manual checks have been performed by the project developer at common mobile/tablet/desktop widths; automated responsive regression tests are planned.

---

## Testing

### Current verification

The following frontend interactions have been manually verified in the local demo:

- Create a project.
- Search for a project.
- Archive and restore a project.
- Open a project overview.
- Create a task.
- Edit task priority and assignee.
- Change a task due date.
- Drag a task between Kanban columns.
- Filter tasks by priority.
- Refresh the browser and verify local demo changes persist.
- Switch light and dark themes on mobile.
- Open and use the notification popover on mobile.
- Navigate the members directory.

These are manual checks, not an automated test suite.

### Planned automated tests

**Unit tests**

- Workspace role and permission checks.
- Project and task validation.
- Task status transitions and ordering.
- Invitation token expiry and acceptance.
- Notification generation.
- Document access rules.

**API integration tests**

- Registration and authenticated sessions.
- Workspace creation and membership.
- Invitation acceptance and role changes.
- Project and task CRUD.
- Document metadata and version creation.
- Unauthorized and cross-workspace access attempts.
- Database transaction failures.

**Collaboration tests**

- Two independent clients editing one document concurrently.
- Concurrent inserts at the same position.
- Reconnection after temporary disconnection.
- A new collaborator joining an active document.
- Persistence after collaboration-service restart.
- Viewer attempts to modify a document.
- Workspace member removal while a collaboration connection is active.
- Concurrent updates surviving a page refresh.

---

## Deployment direction

The proposed deployment separates the Next.js frontend from persistent backend and WebSocket services.

| Component | Proposed hosting approach |
|---|---|
| Next.js web app | Vercel or equivalent Next.js-compatible hosting. |
| Express API | Container-based hosting. |
| Hocuspocus server | Persistent container hosting with WebSocket support. |
| PostgreSQL | Managed PostgreSQL service with backups. |
| Redis | Managed Redis or private container service. |

Production considerations:

- Use HTTPS for web/API traffic and WSS for collaboration.
- Configure explicit allowed origins and secure cookies.
- Keep database and Redis connections private.
- Add health checks to API and collaboration services.
- Run migrations through a controlled deployment step.
- Configure backups and test restoration procedures.
- Monitor API errors, WebSocket disconnects and persistence failures.
- Do not deploy Hocuspocus as a short-lived serverless function.

No public production deployment is claimed at this stage.

---

## Roadmap

| Milestone | Scope | Status |
|---|---|---|
| Phase 0 — Frontend foundation | Next.js setup, TypeScript, Tailwind v4, Forest & Stone tokens, theme support. | Complete |
| Phase 1 — Application shell | Responsive sidebar, workspace switcher, top bar, navigation and dashboard shell. | Complete |
| Phase 2 — Projects and tasks | Project directory, project overview, Kanban board, task operations and local demo persistence. | Working frontend milestone |
| Phase 2 polish | Members directory, clickable project cards, responsive refinements, mobile theme/notification fixes and dark action colors. | Implemented in frontend |
| Phase 3 — Collaborative documents | TipTap, Yjs, Hocuspocus, presence, cursors and binary persistence. | Planned |
| Phase 4 — Backend and database | Express API, Better Auth, PostgreSQL, Prisma and server-side authorization. | Planned |
| Phase 5 — Application real-time events | Socket.IO, Redis, comments, notifications and activity events. | Planned |
| Phase 6 — Quality and deployment | Automated tests, Docker, production hosting, observability and documentation. | Planned |

### Next engineering milestone

The next major capability is the collaborative document editor:

1. Establish document metadata and document routes.
2. Integrate TipTap as the rich-text editor.
3. Create a Yjs document and provider lifecycle.
4. Run Hocuspocus as the collaboration WebSocket service.
5. Add document-scoped authentication and read-only access.
6. Persist Yjs binary state and test concurrent editing/reconnection.

---

## Engineering principles

- Prefer a modular monolith until there is a measured reason to split services.
- Keep document CRDT synchronization separate from application-level events.
- Treat the database as the source of truth for shared business data.
- Commit state changes before broadcasting application events.
- Enforce authorization on the server, not only in the UI.
- Keep user-facing messages simple and free of internal implementation details.
- Preserve accessible contrast and keyboard navigation in both themes.
- Measure performance and reliability rather than inventing benchmarks.

---

## Contributing

Contributions, ideas and constructive feedback are welcome.

For changes:

1. Open an issue describing the problem or proposed improvement.
2. Keep pull requests focused on one feature or fix.
3. Include screenshots for meaningful UI changes.
4. Include tests for new behavior when test infrastructure is available.
5. Avoid committing credentials, `.env` files, local databases, build output or dependency folders.

Suggested branch naming:

```text
feat/project-task-filters
fix/mobile-notification-layout
docs/update-readme
```

---

## License

No open-source license has been selected for this repository yet. Until a license file is added, the source code is not granted an explicit open-source reuse license. Add a `LICENSE` file before presenting the project as MIT-licensed or otherwise open source.

---

**SyncSpace — Work together. Stay in sync.**
