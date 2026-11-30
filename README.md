# SyncSpace

**Work together. Stay in sync.**

SyncSpace is a collaborative workspace concept for software engineering teams. It brings project planning, task tracking, shared technical documentation and team activity into one place, with real-time collaborative editing as its central engineering capability.

> **Project status: Early development / pre-alpha.** The current repository contains the Next.js frontend foundation and a demo application shell. Backend APIs, persistent database storage, authentication, and live Yjs collaboration are planned but are not implemented yet. This README documents both the working frontend and the intended system architecture; planned capabilities are labelled accordingly.

---

## Contents

- [Product overview](#product-overview)
- [Current implementation status](#current-implementation-status)
- [Product scope](#product-scope)
- [Technology stack](#technology-stack)
- [Design system](#design-system)
- [System architecture](#system-architecture)
- [Real-time collaboration design](#real-time-collaboration-design)
- [Database design](#database-design)
- [API design](#api-design)
- [Authorization and security](#authorization-and-security)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Testing strategy](#testing-strategy)
- [Deployment strategy](#deployment-strategy)
- [Development roadmap](#development-roadmap)
- [Engineering principles](#engineering-principles)
- [Contributing](#contributing)
- [License](#license)

---

## Product overview

Engineering teams often spread project information across documents, task boards, chat applications and spreadsheets. This fragmentation can make it difficult to understand project progress, find decisions, coordinate work and keep documentation current.

SyncSpace aims to provide one shared environment where an engineering team can:

- Create workspaces and invite teammates.
- Organize work into projects.
- Plan and track tasks on a Kanban board.
- Write and edit technical documents together.
- Discuss document sections through comment threads.
- See workspace activity and notifications.
- Understand who is working on what.

### Target users

The initial audience is small software engineering teams, including:

- Student project teams.
- Hackathon teams.
- Open-source contributor groups.
- Small startup engineering teams.

The initial product is designed around teams of approximately 2–10 members. This is a product-design target, not a tested capacity claim.

### Product principles

1. **One source of truth:** project information should live with the project.
2. **Collaboration first:** team members should see relevant changes without manually refreshing.
3. **Reliable editing:** concurrent document changes must not silently overwrite one another.
4. **Clear permissions:** every workspace resource must be protected by server-side authorization.
5. **Focused UX:** the interface should stay calm, readable and useful rather than becoming a collection of decorative dashboards.

---

## Current implementation status

The project is being developed incrementally. The following distinction is intentional: a visible demo interaction is not the same as a production-backed feature.

| Area | Current status | Notes |
|---|---|---|
| Next.js frontend foundation | Implemented | App Router and TypeScript application is running locally. |
| Forest & Stone design tokens | Implemented | Semantic light/dark color tokens are in the global stylesheet. |
| Theme switching | Implemented | Light, dark and system theme support through `next-themes`. |
| Workspace application shell | Implemented | Responsive navigation, workspace switcher and top bar use demo content. |
| Workspace overview | Demo | Dashboard cards and activity are illustrative data. |
| Workspace switching | Demo | Switcher navigates between predefined demo workspaces. |
| Search / command palette | Demo | Frontend navigation interaction; no server search. |
| Notifications | Demo | Local sample notifications and read state; no delivery service. |
| Create project dialog | Demo | Updates local React state only; no API or database write. |
| Project / documents / activity / members / settings routes | Placeholder or demo | UI routes exist, but data and actions are not backend-connected. |
| Authentication and sessions | Planned | Not yet implemented. |
| Express REST API | Planned | Not yet implemented. |
| PostgreSQL and Prisma persistence | Planned | Not yet implemented. |
| Yjs + Hocuspocus collaborative editing | Planned | Not yet implemented. |
| Socket.IO application events | Planned | Not yet implemented. |
| Redis | Planned | Not yet implemented. |
| Automated test suite | Planned | Test infrastructure and coverage are future work. |

**Current working routes** (sample workspace slug: `smart-campus-ai`):

- `/design-preview` — design-system preview.
- `/w/smart-campus-ai` — workspace overview demo.
- `/w/smart-campus-ai/projects` — project directory demo.
- `/w/smart-campus-ai/documents` — documents placeholder.
- `/w/smart-campus-ai/activity` — activity placeholder.
- `/w/smart-campus-ai/members` — members placeholder.
- `/w/smart-campus-ai/settings` — settings placeholder.

---

## Product scope

### Planned MVP modules

| Module | Planned capabilities |
|---|---|
| Workspace management | Create workspaces, invite members, switch workspaces, manage roles. |
| Project management | Create, edit and archive projects within a workspace. |
| Task management | Create tasks, assign teammates, set priority and due dates, move tasks across statuses. |
| Collaborative documents | Rich-text documents with concurrent editing, presence and cursor awareness. |
| Comments | Document comment threads, replies and resolution. |
| Notifications | In-app notifications for relevant workspace events. |
| Activity | Workspace timeline of project, task, document and membership events. |
| Version history | Stored document snapshots and controlled restore workflow. |

### Out of scope for the first release

- Video or voice calls.
- Full Slack-style chat.
- Native mobile applications.
- Enterprise billing and subscription management.
- Complex Gantt charts and resource planning.
- Autonomous AI agents or automatic code changes.
- GitHub issue / pull-request integration.

These may be considered after the core workspace and collaboration workflows are reliable.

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
| Geist / Geist Mono | Primary UI and monospace typography through `next/font`. |
| pnpm | Package management for the frontend. |

### Planned application and backend stack

| Technology | Planned responsibility |
|---|---|
| Node.js | Backend runtime. |
| Express | Versioned REST API and application business logic. |
| Better Auth | Authentication and session management. |
| PostgreSQL | Persistent relational data. |
| Prisma ORM | Database schema, migrations and typed data access. |
| Zod | Request and input validation. |
| TanStack Query | Frontend server-state fetching, caching and invalidation. |
| Socket.IO | Real-time application events such as task updates and notifications. |
| Redis | Pub/Sub and cross-instance Socket.IO event distribution; caching or job coordination where needed. |
| TipTap | Rich-text editing interface. |
| Yjs | CRDT-based concurrent document state and awareness. |
| Hocuspocus | WebSocket collaboration server for Yjs documents. |
| Vitest | Unit and service-level tests. |
| Playwright | Browser end-to-end tests. |
| Docker | Reproducible local and deployment environments. |
| Vercel + container hosting | Proposed frontend and persistent backend deployment. |

> The planned stack is the target architecture, not a statement that these packages or services are already integrated. Package versions will be selected and pinned when each implementation milestone begins.

---

## Design system

SyncSpace uses the **Forest & Stone** visual identity: minimal, calm, warm and engineering-focused. Both light and dark themes are first-class experiences.

### Brand palette

| Name | Hex | Use |
|---|---|---|
| Forest Teal | `#1E6B62` | Primary brand and light-theme actions. |
| Deep Forest | `#173B37` | Dark brand surfaces and strong text accents. |
| Soft Sage | `#E5F1ED` | Selected navigation and subtle brand surfaces. |
| Muted Copper | `#C47C55` | Restrained highlights and decorative accents. |

### Light theme tokens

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

### Dark theme tokens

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

### Semantic colors

| Meaning | Light background / text | Dark background / text |
|---|---|---|
| Success | `#EAF4EE` / `#276749` | `#1D382D` / `#9DD6B2` |
| Warning | `#F7F0DE` / `#8A5A16` | `#342819` / `#E6BD76` |
| Danger | `#FBEDEE` / `#A63845` | `#3B2025` / `#F0A1A8` |
| Information | `#EAF1F8` / `#35658C` | `#1B2D3D` / `#8DB9E5` |

### Typography and component language

- **Geist Sans:** UI labels, headings and body text.
- **Geist Mono:** code and technical identifiers.
- 4px base spacing scale.
- Rounded controls (approximately 8px), cards (10–12px) and modals (14px).
- Subtle borders and restrained shadows.
- Forest teal for primary actions; copper is an occasional accent, not a status color.
- Light and dark themes must preserve semantic meaning and readability.

### Collaborative cursor colors (planned)

Each collaborator will receive a distinct, stable cursor color within a document session. The palette adapts for theme contrast.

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

## System architecture

### Target architecture

The intended architecture is a **modular monolith for core business operations plus a dedicated collaboration service**. This keeps domain boundaries clear without introducing unnecessary microservice complexity during the MVP.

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

### Service responsibilities

| Service | Responsibility |
|---|---|
| `apps/web` | Next.js UI, routes, client interactions and editor interface. |
| `apps/api` | Express REST endpoints, authorization, business rules and application event broadcasting. |
| `apps/collaboration` | Hocuspocus WebSocket server, Yjs room lifecycle, connection authorization and document persistence hooks. |
| `packages/db` | Shared Prisma schema, migrations and database client. |
| `packages/auth` | Shared Better Auth configuration and authorization helpers. |
| `packages/shared` | Shared TypeScript types, Zod schemas, constants and event contracts. |

### Communication boundaries

SyncSpace intentionally separates three communication paths:

1. **REST API:** workspace, project, task, membership, comment and notification operations.
2. **Hocuspocus + Yjs WebSocket:** collaborative document updates, document synchronization, cursor positions and editor awareness.
3. **Socket.IO:** application-level events such as task changes, comment notifications and activity updates.

Document keystrokes will not be sent through Socket.IO. Yjs/Hocuspocus owns document synchronization; Socket.IO handles other application events.

### Application event flow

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

The server should commit the business-data change before broadcasting the corresponding event. The database remains the source of truth.

---

## Real-time collaboration design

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

### Persistence rules

- Persist encoded Yjs state as binary data, not by repeatedly converting it to plain JSON and reconstructing a CRDT document.
- Use debounced persistence where appropriate, while ensuring the server can acknowledge durable storage.
- Keep document metadata separate from the binary collaboration state.
- A successful WebSocket connection alone must not be treated as proof that edits are durably saved.
- Version restore must be a controlled operation that resynchronizes connected clients; do not replace an active document state without a defined recovery procedure.

### Planned collaboration behavior

- Multiple users can edit one document concurrently.
- Concurrent edits merge without last-write-wins overwrites.
- Cursor and selection presence is visible to collaborators.
- Viewers can connect read-only.
- Temporary disconnects trigger reconnection and state synchronization.
- Document state survives service restarts after successful persistence.
- The first planned load test target is 10 concurrent editor clients; this is a target to verify, not a measured capacity result.

---

## Database design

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

- `id` (UUID, primary key)
- `name`, `slug`, `description`
- `ownerId` (user reference)
- `createdAt`, `updatedAt`
- Unique workspace slug.

**WorkspaceMember**

- `workspaceId`, `userId`
- `role` (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`)
- `joinedAt`
- Composite uniqueness on `(workspaceId, userId)`.

**WorkspaceInvite**

- `id`, `workspaceId`, optional `invitedEmail`
- `tokenHash` (never store the raw invitation token)
- `role`, `expiresAt`, `acceptedAt`, `createdAt`.

**Project**

- `id`, `workspaceId`, `name`, `slug`, `description`
- `status` (`ACTIVE`, `ARCHIVED`)
- `createdById`, `createdAt`, `updatedAt`
- Unique `(workspaceId, slug)`.

**Task**

- `id`, `projectId`, `title`, `description`
- `status` (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`)
- `priority` (`LOW`, `MEDIUM`, `HIGH`, `URGENT`)
- `assigneeId` (nullable), `createdById`
- `dueAt` (nullable), `position`, `createdAt`, `updatedAt`.

**Document**

- `id`, `projectId`, `title`
- `createdById`, `lastEditedById`
- `createdAt`, `updatedAt`.

**YjsDocumentState**

- `documentId` (primary key and document reference)
- `state` (`BYTEA` binary Yjs state)
- `updatedAt`.

**DocumentVersion**

- `id`, `documentId`, `versionNumber`
- `snapshot` (`BYTEA`)
- `createdById`, optional `label`, `createdAt`
- Unique `(documentId, versionNumber)`.

**DocumentCommentThread**

- `id`, `documentId`, `authorId`
- `anchorData` (`JSONB`, including relative-position information and contextual text)
- `resolvedAt`, `resolvedById`, `createdAt`.

**DocumentComment**

- `id`, `threadId`, `authorId`, `body`
- `createdAt`, `updatedAt`.

**Notification**

- `id`, `recipientId`, optional `actorId`, `workspaceId`
- `type`, `payload` (`JSONB`), `readAt`, `createdAt`.

**ActivityEvent**

- `id`, `workspaceId`, optional `actorId`
- `entityType`, `entityId`, `action`
- `metadata` (`JSONB`), `createdAt`.

### Indexing and integrity plan

- Index foreign keys and frequent filters.
- Index tasks by `(projectId, status)` and by `assigneeId` / `dueAt` where useful.
- Enforce workspace membership uniqueness.
- Enforce project slug uniqueness within a workspace.
- Use transactions for multi-row operations.
- Store timestamps in UTC.
- Use explicit delete behavior and foreign-key constraints.
- Treat activity records as append-only application history.

> This is the proposed data model. The Prisma schema and database migrations have not yet been implemented.

---

## API design

The planned REST API is versioned under `/api/v1`. All endpoints below are design contracts and are **not yet implemented**.

### Authentication

Authentication and session endpoints will be provided by the Better Auth integration. The intended client operations are:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/sign-up/email` | Register with email and password. |
| POST | `/api/auth/sign-in/email` | Sign in. |
| POST | `/api/auth/sign-out` | Sign out. |
| GET | `/api/auth/get-session` | Retrieve current session. |

### Workspaces and members

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspaces` | List workspaces for the current user. |
| POST | `/api/v1/workspaces` | Create a workspace. |
| GET | `/api/v1/workspaces/:workspaceId` | Retrieve workspace details. |
| PATCH | `/api/v1/workspaces/:workspaceId` | Update workspace metadata. |
| GET | `/api/v1/workspaces/:workspaceId/members` | List members. |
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
| GET | `/api/v1/notifications` | List current user's notifications. |
| PATCH | `/api/v1/notifications/:notificationId/read` | Mark a notification as read. |
| GET | `/api/v1/workspaces/:workspaceId/activity` | Retrieve workspace activity. |

### API conventions (planned)

- Validate request bodies and query parameters with Zod.
- Use consistent JSON response envelopes and structured error codes.
- Return appropriate HTTP status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`).
- Paginate potentially large collections.
- Use transactions for related writes.
- Verify resource membership and role on every protected operation.
- Avoid trusting workspace, project or document IDs supplied by the client without verifying their relationships.

---

## Real-time application events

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

The Redis Socket.IO adapter is intended for cross-instance broadcast when multiple API instances are deployed. Redis is not the source of truth for task, comment or notification records; PostgreSQL is.

---

## Authorization and security

Security is a first-class requirement because workspaces contain private team data.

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
4. The target project, task or document actually belongs to that workspace.

### Collaboration connection security

The planned collaboration flow is:

1. The client requests authorization for a specific document.
2. The server validates the user's session and workspace membership.
3. The server issues a short-lived, document-scoped collaboration credential or validates the session through a secure server-side mechanism.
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
- Review dependency updates and run security checks before release.

---

## Repository structure

### Current frontend structure

The active frontend lives in `apps/web`. The application shell and demo routes are organized around the Next.js App Router.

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
        │   │   │           ├── documents/
        │   │   │           ├── activity/
        │   │   │           ├── members/
        │   │   │           └── settings/
        │   │   ├── design-preview/
        │   │   ├── globals.css
        │   │   ├── layout.tsx
        │   │   └── page.tsx
        │   ├── components/
        │   │   ├── app-shell/
        │   │   └── theme-switcher.tsx
        │   └── providers/
        │       └── theme-provider.tsx
        └── package.json
```

### Target monorepo structure (planned)

The repository is expected to evolve into a pnpm workspace as backend services are introduced.

```text
SyncSpace/
├── apps/
│   ├── web/                    # Next.js frontend
│   ├── api/                    # Express REST API
│   └── collaboration/           # Hocuspocus / Yjs WebSocket service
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
├── pnpm-lock.yaml
└── README.md
```

The target structure is a roadmap, not a claim that the API, collaboration app or shared packages already exist.

---

## Getting started

### Prerequisites

- Node.js version supported by the installed Next.js release.
- pnpm.
- Git.
- A browser with modern JavaScript support.

### Run the current frontend

From the repository root:

```bash
cd apps/web
pnpm install
pnpm dev
```

Open the local application:

- Workspace demo: `http://localhost:3000/w/smart-campus-ai`
- Design preview: `http://localhost:3000/design-preview`

Stop the development server with `Ctrl + C`.

### Current frontend scripts

The exact scripts are defined in `apps/web/package.json`. The standard Next.js development command is:

```bash
pnpm dev
```

Build and production-start scripts can be used once they are present in the app's package configuration:

```bash
pnpm build
pnpm start
```

---

## Environment configuration

The current frontend demo does not require database or backend credentials. The following variables are expected to be introduced as backend services are implemented.

Example template for future local development:

```dotenv
# Web
NEXT_PUBLIC_APP_URL=http://localhost:3000

# API
API_PORT=4000
API_BASE_URL=http://localhost:4000
WEB_ORIGIN=http://localhost:3000

# Authentication
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:4000

# Database
DATABASE_URL=postgresql://syncspace:syncspace@localhost:5432/syncspace

# Redis
REDIS_URL=redis://localhost:6379

# Collaboration service
COLLABORATION_PORT=1234
COLLABORATION_URL=ws://localhost:1234
```

These are proposed variable names and local examples. They are not required by the current frontend-only application. Adjust the final names and URLs when the services are implemented.

**Never commit a real `.env` file or credentials.** Commit an `.env.example` containing placeholders only.

---

## Testing strategy

Testing will expand as the backend and collaboration features are implemented.

### Planned unit tests

- Workspace role and permission checks.
- Project and task validation.
- Task status transitions and ordering.
- Invitation token expiry and acceptance.
- Notification generation.
- Document access rules.

### Planned API integration tests

- Registration and authenticated sessions.
- Workspace creation and membership.
- Invitation acceptance and role changes.
- Project and task CRUD.
- Document metadata and version creation.
- Unauthorized and cross-workspace access attempts.
- Database transaction failures.

### Planned collaboration tests

- Two independent clients editing one document concurrently.
- Concurrent inserts at the same position.
- Reconnection after a temporary disconnect.
- A new collaborator joining an active document.
- Persistence after collaboration-service restart.
- Viewer attempting to modify a document.
- Workspace member removal while a collaboration connection is active.
- Concurrent updates surviving a page refresh.

### Planned end-to-end flow

1. User A registers and creates a workspace.
2. User A invites User B.
3. User B accepts the invitation.
4. Both users open the same project.
5. Both users edit the same document.
6. User B creates or updates a task.
7. User A sees the task update and related activity.

### Initial quality targets

These are targets to test under controlled staging conditions, not current benchmark results.

| Measure | Initial target |
|---|---|
| Ordinary API reads/writes | p95 below 500 ms |
| Document synchronization | p95 below 1 second |
| Concurrent editor test | 10 connected clients |
| Application event delivery | p95 below 1 second |
| Persistence | Successful recovery after service restart following acknowledged persistence |
| Authorization | Cross-workspace access attempts rejected |

---

## Deployment strategy

The proposed deployment separates the Next.js frontend from persistent backend and WebSocket services.

| Component | Proposed hosting approach |
|---|---|
| Next.js web app | Vercel or equivalent Next.js-compatible hosting. |
| Express API | Container-based hosting. |
| Hocuspocus server | Persistent container hosting with WebSocket support. |
| PostgreSQL | Managed PostgreSQL service with backups. |
| Redis | Managed Redis or private container service. |

### Production considerations

- Use HTTPS for web/API traffic and WSS for collaboration.
- Configure explicit allowed origins and secure cookies.
- Keep database and Redis connections private.
- Add health checks to API and collaboration services.
- Run Prisma migrations through a controlled deployment step.
- Configure backups and test restoration procedures.
- Monitor API errors, WebSocket disconnects and persistence failures.
- Confirm that the selected host supports persistent WebSocket connections; do not deploy Hocuspocus as a short-lived serverless function.

---

## Development roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 | Next.js foundation, Forest & Stone tokens, theme support | Complete |
| 1 | Responsive application shell and workspace demo | Complete (frontend demo) |
| 2 | Project directory, project details and Kanban task management | Next |
| 3 | Express API, PostgreSQL, Prisma and workspace persistence | Planned |
| 4 | Authentication, invitations and role-based access | Planned |
| 5 | TipTap, Yjs, Hocuspocus and binary document persistence | Planned |
| 6 | Comments, notifications and activity events | Planned |
| 7 | Version history, test coverage and reliability hardening | Planned |
| 8 | Dockerized deployment, documentation and public MVP release | Planned |

A phase is complete only when its acceptance tests pass; a finished-looking screen alone does not complete a backend milestone.

---

## Engineering principles

- Prefer a modular monolith over premature microservices.
- Keep business rules on the server.
- Treat PostgreSQL as the source of truth for persisted application data.
- Use Yjs for concurrent document state instead of implementing ad-hoc conflict resolution.
- Keep document synchronization separate from general application events.
- Validate inputs at system boundaries.
- Enforce authorization for every protected resource.
- Design empty, loading, error, offline and reconnecting states—not just success states.
- Add observability and tests as each service is introduced.
- Document architectural changes and keep this README aligned with the actual implementation.

---

## Contributing

SyncSpace is under active development. Before contributing:

1. Check the current implementation status and roadmap.
2. Create a focused branch for the change.
3. Keep changes scoped to one feature or fix.
4. Run the available lint, type-check and test scripts before opening a pull request.
5. Never commit credentials, `.env` files, build output or local database files.
6. Update documentation when an API, schema or architectural decision changes.

Suggested branch naming:

```text
feat/project-kanban
feat/yjs-collaboration
fix/workspace-permissions
docs/api-contract
```

---

## License

No license has been added yet. Until a license is selected and committed, the repository should not be assumed to grant permissions for reuse, redistribution or modification.

---

**SyncSpace — Work together. Stay in sync.**
