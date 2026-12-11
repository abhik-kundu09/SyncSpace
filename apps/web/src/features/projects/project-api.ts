import { API_BASE_URL } from "@/lib/auth-client";
import type { TaskPriority, TaskStatus, TaskInput } from "./types";

export type WorkspaceRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
export type ProjectStatus = "ACTIVE" | "ARCHIVED";

export type ApiProject = {
  id: string;
  workspaceId: string;
  workspaceSlug: string;
  workspaceName?: string;
  name: string;
  slug: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  taskCount: number;
  completedTaskCount: number;
  progress: number;
  currentUserRole?: WorkspaceRole;
};

export type ApiTaskAssignee = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

export type ApiTask = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  assignee: ApiTaskAssignee | null;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type WorkspaceMember = {
  role: WorkspaceRole;
  joinedAt: string;
  user: ApiTaskAssignee;
};

export type WorkspaceProjectsResponse = {
  workspace: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    role: WorkspaceRole;
    memberCount: number;
    projectCount: number;
    createdAt: string;
  };
  projects: ApiProject[];
  migration: {
    imported: boolean;
    importedAt?: string;
    projectsImported?: number;
    tasksImported?: number;
    unassignedTasks?: number;
  };
};

export type LegacyProject = {
  id: string;
  workspaceSlug: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type LegacyTask = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type LegacyWorkspaceData = { projects: LegacyProject[]; tasks: LegacyTask[] };

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type ApiEnvelope<T> = { data?: T; error?: { code?: string; message?: string } };

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
      ...init,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("SyncSpace couldn't reach the API. Make sure the backend is running.", 0, "NETWORK_ERROR");
  }

  if (response.status === 204) return undefined as T;

  let payload: ApiEnvelope<T>;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError("The server returned an unreadable response.", response.status, "INVALID_RESPONSE");
  }

  if (!response.ok || payload.data === undefined) {
    throw new ApiError(
      payload.error?.message || `The request failed (${response.status}).`,
      response.status,
      payload.error?.code,
    );
  }
  return payload.data;
}

export function listWorkspaceProjects(workspaceSlug: string, status: "ACTIVE" | "ARCHIVED" | "ALL" = "ALL") {
  return apiRequest<WorkspaceProjectsResponse>(
    `/workspaces/by-slug/${encodeURIComponent(workspaceSlug)}/projects?status=${status}`,
  );
}

export async function createWorkspaceProject(workspaceSlug: string, input: { name: string; description: string }) {
  const result = await apiRequest<{ project: ApiProject }>(`/workspaces/by-slug/${encodeURIComponent(workspaceSlug)}/projects`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.project;
}

export async function getProject(projectId: string) {
  const result = await apiRequest<{ project: ApiProject; currentUserRole: WorkspaceRole }>(`/projects/${encodeURIComponent(projectId)}`);
  return { ...result.project, currentUserRole: result.currentUserRole };
}

export async function updateProject(projectId: string, input: { name?: string; description?: string; status?: ProjectStatus }) {
  const result = await apiRequest<{ project: ApiProject }>(`/projects/${encodeURIComponent(projectId)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return result.project;
}

export async function listProjectTasks(projectId: string) {
  const result = await apiRequest<{ tasks: ApiTask[] }>(`/projects/${encodeURIComponent(projectId)}/tasks`);
  return result.tasks;
}

export async function createProjectTask(projectId: string, input: TaskInput) {
  const result = await apiRequest<{ task: ApiTask }>(`/projects/${encodeURIComponent(projectId)}/tasks`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.task;
}

export async function updateProjectTask(taskId: string, input: Partial<TaskInput> & { position?: number }) {
  const result = await apiRequest<{ task: ApiTask }>(`/tasks/${encodeURIComponent(taskId)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return result.task;
}

export function deleteProjectTask(taskId: string) {
  return apiRequest<void>(`/tasks/${encodeURIComponent(taskId)}`, { method: "DELETE" });
}

export async function listWorkspaceMembers(workspaceSlug: string) {
  const result = await apiRequest<{
    members: WorkspaceMember[];
    workspace: { id: string; name: string; slug: string };
    currentUserRole: WorkspaceRole;
  }>(`/workspaces/by-slug/${encodeURIComponent(workspaceSlug)}/members`);
  return result.members;
}

export async function getLocalImportStatus(workspaceSlug: string) {
  return apiRequest<{ imported: boolean; migration: null | { importedAt: string; projectsImported: number; tasksImported: number; unassignedTasks: number } }>(
    `/workspaces/by-slug/${encodeURIComponent(workspaceSlug)}/local-import-status`,
  );
}

export async function importLocalWorkspaceData(workspaceSlug: string, data: LegacyWorkspaceData) {
  // workspaceSlug is used to select the legacy browser data, not accepted by the strict API payload.
  // The destination workspace is determined exclusively by the authenticated API route.
  const payload = {
    projects: data.projects.map(({ workspaceSlug: _legacySlug, ...project }) => project),
    tasks: data.tasks,
  };
  return apiRequest<{ alreadyImported: boolean; projectsImported: number; tasksImported: number; unassignedTasks: number }>(
    `/workspaces/by-slug/${encodeURIComponent(workspaceSlug)}/import-local-data`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}

const LEGACY_STORAGE_KEY = "syncspace:projects-demo:v1";

export function readLegacyWorkspaceData(workspaceSlug: string): LegacyWorkspaceData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LegacyWorkspaceData>;
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) return null;

    const validProjects = parsed.projects.filter((item): item is LegacyProject => Boolean(
      item && typeof item.id === "string" && typeof item.workspaceSlug === "string" &&
      typeof item.name === "string" && (item.status === "ACTIVE" || item.status === "ARCHIVED"),
    ));

    // The old seeded workspace used the fixed slug "smart-campus-ai". Phase 4B
    // creates collision-resistant workspace slugs, so allow a one-time import into
    // the currently open workspace when the browser contains exactly one legacy source.
    const exactMatches = validProjects.filter((item) => item.workspaceSlug === workspaceSlug);
    const legacySourceSlugs = [...new Set(validProjects.map((item) => item.workspaceSlug))];
    const projects = exactMatches.length > 0
      ? exactMatches
      : legacySourceSlugs.length === 1
        ? validProjects
        : [];
    if (projects.length === 0) return null;

    const projectIds = new Set(projects.map((project) => project.id));
    const tasks = parsed.tasks.filter((item): item is LegacyTask => Boolean(
      item && typeof item.id === "string" && typeof item.projectId === "string" && projectIds.has(item.projectId) &&
      typeof item.title === "string" && ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"].includes(item.status) &&
      ["LOW", "MEDIUM", "HIGH", "URGENT"].includes(item.priority) &&
      typeof item.position === "number" && Number.isFinite(item.position),
    ));

    return { projects, tasks };
  } catch {
    return null;
  }
}
