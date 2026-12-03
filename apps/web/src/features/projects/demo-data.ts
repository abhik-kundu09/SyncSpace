import type { DemoWorkspaceData, TaskStatus } from "./types";

const now = "2026-12-02T10:00:00.000Z";

export const INITIAL_DEMO_DATA: DemoWorkspaceData = {
  projects: [
    {
      id: "syncspace",
      workspaceSlug: "smart-campus-ai",
      name: "SyncSpace",
      description: "A real-time collaborative workspace for engineering teams.",
      status: "ACTIVE",
      createdAt: "2026-11-28T09:00:00.000Z",
      updatedAt: now,
    },
    {
      id: "campus-connect",
      workspaceSlug: "smart-campus-ai",
      name: "Campus Connect",
      description: "A unified campus services and student engagement platform.",
      status: "ACTIVE",
      createdAt: "2026-11-24T09:00:00.000Z",
      updatedAt: "2026-12-01T13:00:00.000Z",
    },
    {
      id: "open-source-portal",
      workspaceSlug: "smart-campus-ai",
      name: "Open Source Portal",
      description: "A contributor-friendly hub for issues, projects and onboarding.",
      status: "ACTIVE",
      createdAt: "2026-11-20T09:00:00.000Z",
      updatedAt: "2026-11-30T13:00:00.000Z",
    },
  ],
  tasks: [
    { id: "task-001", projectId: "syncspace", title: "Finalize database schema", description: "Define workspace, project, task and membership relationships before implementing Prisma models.", status: "TODO", priority: "HIGH", assigneeId: "alex", dueDate: "2026-12-08", position: 1, createdAt: now, updatedAt: now },
    { id: "task-002", projectId: "syncspace", title: "Create API contracts", description: "Document request and response shapes for project and task endpoints.", status: "TODO", priority: "MEDIUM", assigneeId: "sarah", dueDate: "2026-12-10", position: 2, createdAt: now, updatedAt: now },
    { id: "task-003", projectId: "syncspace", title: "Build workspace shell", description: "Implement responsive navigation, workspace switching and the shared application layout.", status: "IN_PROGRESS", priority: "HIGH", assigneeId: "alex", dueDate: "2026-12-05", position: 1, createdAt: now, updatedAt: now },
    { id: "task-004", projectId: "syncspace", title: "Review design tokens", description: "Check Forest & Stone colors, semantic states and theme parity.", status: "IN_REVIEW", priority: "LOW", assigneeId: "maya", dueDate: "2026-12-04", position: 1, createdAt: now, updatedAt: now },
    { id: "task-005", projectId: "syncspace", title: "Set up Next.js foundation", description: "Initialize the frontend app, install Tailwind v4 and configure theme switching.", status: "DONE", priority: "MEDIUM", assigneeId: "jordan", dueDate: null, position: 1, createdAt: now, updatedAt: now },
    { id: "task-006", projectId: "campus-connect", title: "Map student onboarding flow", description: "Document the initial registration and onboarding experience.", status: "IN_PROGRESS", priority: "MEDIUM", assigneeId: "sarah", dueDate: "2026-12-12", position: 1, createdAt: now, updatedAt: now },
    { id: "task-007", projectId: "campus-connect", title: "Collect service requirements", description: "Gather requirements from student-facing campus services.", status: "TODO", priority: "LOW", assigneeId: "maya", dueDate: null, position: 1, createdAt: now, updatedAt: now },
    { id: "task-008", projectId: "open-source-portal", title: "Draft contributor guide", description: "Write setup instructions and contribution guidelines.", status: "DONE", priority: "MEDIUM", assigneeId: "jordan", dueDate: null, position: 1, createdAt: now, updatedAt: now },
  ],
};

export function getProjectProgress(tasks: { status: TaskStatus }[]) {
  if (tasks.length === 0) return 0;
  return Math.round((tasks.filter((task) => task.status === "DONE").length / tasks.length) * 100);
}
