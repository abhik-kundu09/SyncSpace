import { randomBytes, randomUUID } from "node:crypto";
import { Router, type Response, type Router as ExpressRouter } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { getAuthSession, requireSession } from "../middleware/require-session.js";

const router = Router();
router.use((request, response, next) => {
  // /workspaces routes pass through the workspace router first. Reuse the session
  // already validated there instead of querying Better Auth a second time.
  if (response.locals.authSession) {
    next();
    return;
  }
  requireSession(request, response, next);
});

type Role = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

const projectStatusSchema = z.enum(["ACTIVE", "ARCHIVED"]);
const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]);
const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

function fail(response: Response, status: number, code: string, message: string) {
  return response.status(status).json({ error: { code, message } });
}

function slugBase(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "project";
}

function makeProjectSlug(value: string) {
  return `${slugBase(value)}-${randomBytes(3).toString("hex")}`;
}

function isValidDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

const dateOnlySchema = z.string().refine(isValidDateOnly, "Use a valid date in YYYY-MM-DD format.");

function toDate(value: string | null | undefined): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(`${value}T00:00:00.000Z`);
}

function serializeTask(task: {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueAt: Date | null;
  position: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
  assignee: { id: string; name: string; email: string; image: string | null } | null;
}) {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description ?? "",
    status: task.status,
    priority: task.priority,
    assigneeId: task.assigneeId,
    assignee: task.assignee,
    dueDate: task.dueAt ? task.dueAt.toISOString().slice(0, 10) : null,
    position: Number(task.position.toString()),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

async function getWorkspaceAccess(slug: string, userId: string) {
  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      createdAt: true,
      _count: { select: { memberships: true, projects: true } },
    },
  });
  if (!workspace) return null;

  const membership = await prisma.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId } },
    select: { role: true, joinedAt: true },
  });
  if (!membership) return null;

  return {
    workspace: {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      description: workspace.description,
      createdAt: workspace.createdAt,
      memberCount: workspace._count.memberships,
      projectCount: workspace._count.projects,
    },
    membership,
  };
}

async function getProjectAccess(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      workspaceId: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      archivedAt: true,
      workspace: { select: { slug: true, name: true } },
    },
  });
  if (!project) return null;

  const membership = await prisma.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId: project.workspaceId, userId } },
    select: { role: true },
  });
  if (!membership) return null;
  return { project, membership };
}

function canWrite(role: Role) {
  return role !== "VIEWER";
}

function canManageProject(role: Role) {
  return role === "OWNER" || role === "ADMIN";
}

async function validateAssignee(workspaceId: string, assigneeId: string | null | undefined) {
  if (assigneeId === undefined || assigneeId === null) return true;
  const membership = await prisma.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: assigneeId } },
    select: { userId: true },
  });
  return Boolean(membership);
}

async function projectMetrics(projectIds: string[]) {
  if (projectIds.length === 0) return new Map<string, { taskCount: number; completedTaskCount: number; progress: number }>();
  const [totalRows, completedRows] = await Promise.all([
    prisma.task.groupBy({ by: ["projectId"], where: { projectId: { in: projectIds } }, _count: { _all: true } }),
    prisma.task.groupBy({ by: ["projectId"], where: { projectId: { in: projectIds }, status: "DONE" }, _count: { _all: true } }),
  ]);
  const totalMap = new Map(totalRows.map((row) => [row.projectId, row._count._all]));
  const completedMap = new Map(completedRows.map((row) => [row.projectId, row._count._all]));
  return new Map(projectIds.map((id) => {
    const taskCount = totalMap.get(id) ?? 0;
    const completedTaskCount = completedMap.get(id) ?? 0;
    return [id, { taskCount, completedTaskCount, progress: taskCount ? Math.round((completedTaskCount / taskCount) * 100) : 0 }];
  }));
}

function serializeProject(project: {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string | null;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Date | null;
  workspace?: { slug: string; name: string };
}, metrics: { taskCount: number; completedTaskCount: number; progress: number }) {
  return {
    id: project.id,
    workspaceId: project.workspaceId,
    workspaceSlug: project.workspace?.slug,
    workspaceName: project.workspace?.name,
    name: project.name,
    slug: project.slug,
    description: project.description ?? "",
    status: project.status,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    archivedAt: project.archivedAt,
    ...metrics,
  };
}

const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
}).strict();

const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  status: projectStatusSchema.optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "Provide at least one field to update.");

const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  status: taskStatusSchema.default("TODO"),
  priority: taskPrioritySchema.default("MEDIUM"),
  assigneeId: z.string().min(1).max(80).nullable().optional(),
  dueDate: dateOnlySchema.nullable().optional(),
}).strict();

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  description: z.string().trim().max(5000).optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assigneeId: z.string().min(1).max(80).nullable().optional(),
  dueDate: dateOnlySchema.nullable().optional(),
  position: z.number().finite().min(0).max(1_000_000).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "Provide at least one field to update.");

const importSchema = z.object({
  projects: z.array(z.object({
    id: z.string().min(1).max(80),
    name: z.string().trim().min(2).max(120),
    description: z.string().max(1000).optional().default(""),
    status: projectStatusSchema,
    createdAt: z.string().datetime().optional(),
    updatedAt: z.string().datetime().optional(),
  }).strict()).max(100),
  tasks: z.array(z.object({
    id: z.string().min(1).max(100),
    projectId: z.string().min(1).max(80),
    title: z.string().trim().min(1).max(180),
    description: z.string().max(5000).optional().default(""),
    status: taskStatusSchema,
    priority: taskPrioritySchema,
    assigneeId: z.string().max(80).nullable().optional(),
    dueDate: dateOnlySchema.nullable().optional(),
    position: z.number().finite().min(0).max(1_000_000),
    createdAt: z.string().datetime().optional(),
    updatedAt: z.string().datetime().optional(),
  }).strict()).max(2500),
}).strict().superRefine((data, context) => {
  const projectIds = new Set<string>();
  for (const [index, project] of data.projects.entries()) {
    if (projectIds.has(project.id)) {
      context.addIssue({ code: "custom", path: ["projects", index, "id"], message: "Project IDs must be unique." });
    }
    projectIds.add(project.id);
  }

  const taskIds = new Set<string>();
  for (const [index, task] of data.tasks.entries()) {
    if (taskIds.has(task.id)) {
      context.addIssue({ code: "custom", path: ["tasks", index, "id"], message: "Task IDs must be unique." });
    }
    taskIds.add(task.id);
    if (!projectIds.has(task.projectId)) {
      context.addIssue({ code: "custom", path: ["tasks", index, "projectId"], message: "Every task must belong to an imported project." });
    }
  }
});

router.get("/workspaces/by-slug/:slug/projects", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getWorkspaceAccess(request.params.slug, session.user.id);
  if (!access) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const statusValue = typeof request.query.status === "string" ? request.query.status : "ACTIVE";
  let projectStatus: "ACTIVE" | "ARCHIVED" | undefined;
  if (statusValue !== "ALL") {
    const parsedStatus = projectStatusSchema.safeParse(statusValue);
    if (!parsedStatus.success) return fail(response, 400, "INVALID_PROJECT_STATUS", "Choose ACTIVE, ARCHIVED or ALL.");
    projectStatus = parsedStatus.data;
  }

  const projects = await prisma.project.findMany({
    where: { workspaceId: access.workspace.id, ...(projectStatus ? { status: projectStatus } : {}) },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      workspaceId: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      archivedAt: true,
    },
  });
  const metrics = await projectMetrics(projects.map((project) => project.id));
  const migration = await prisma.workspaceDataMigration.findUnique({
    where: { workspaceId_sourceKey: { workspaceId: access.workspace.id, sourceKey: "browser-local-v1" } },
    select: { importedAt: true, projectsImported: true, tasksImported: true, unassignedTasks: true },
  });

  return response.status(200).json({
    data: {
      workspace: { ...access.workspace, role: access.membership.role },
      projects: projects.map((project) => ({ ...serializeProject(project, metrics.get(project.id) ?? { taskCount: 0, completedTaskCount: 0, progress: 0 }), workspaceSlug: access.workspace.slug, workspaceName: access.workspace.name })),
      migration: migration ? { imported: true, ...migration } : { imported: false },
    },
  });
});

router.post("/workspaces/by-slug/:slug/projects", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getWorkspaceAccess(request.params.slug, session.user.id);
  if (!access) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");
  if (!canWrite(access.membership.role as Role)) return fail(response, 403, "READ_ONLY_ROLE", "Viewers cannot create projects.");

  const parsed = createProjectSchema.safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "VALIDATION_ERROR", "Enter a project name between 2 and 120 characters.");

  const project = await prisma.project.create({
    data: {
      workspaceId: access.workspace.id,
      name: parsed.data.name,
      slug: makeProjectSlug(parsed.data.name),
      description: parsed.data.description || null,
      createdById: session.user.id,
    },
    select: {
      id: true, workspaceId: true, name: true, slug: true, description: true,
      status: true, createdAt: true, updatedAt: true, archivedAt: true,
    },
  });
  return response.status(201).json({
    data: { project: serializeProject({ ...project, workspace: { slug: access.workspace.slug, name: access.workspace.name } }, { taskCount: 0, completedTaskCount: 0, progress: 0 }) },
  });
});

router.get("/workspaces/by-slug/:slug/local-import-status", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getWorkspaceAccess(request.params.slug, session.user.id);
  if (!access) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");
  const migration = await prisma.workspaceDataMigration.findUnique({
    where: { workspaceId_sourceKey: { workspaceId: access.workspace.id, sourceKey: "browser-local-v1" } },
    select: { importedAt: true, projectsImported: true, tasksImported: true, unassignedTasks: true },
  });
  return response.status(200).json({ data: { imported: Boolean(migration), migration } });
});

router.post("/workspaces/by-slug/:slug/import-local-data", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getWorkspaceAccess(request.params.slug, session.user.id);
  if (!access) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");
  if (!canManageProject(access.membership.role as Role)) {
    return fail(response, 403, "INSUFFICIENT_ROLE", "Only workspace owners and admins can import browser data.");
  }

  const parsed = importSchema.safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "INVALID_IMPORT_DATA", "The local project data is invalid or exceeds the import limits.");
  if (parsed.data.projects.length === 0) return fail(response, 400, "NO_IMPORT_DATA", "There are no local projects to import.");

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const existingMigration = await transaction.workspaceDataMigration.findUnique({
        where: { workspaceId_sourceKey: { workspaceId: access.workspace.id, sourceKey: "browser-local-v1" } },
      });
      if (existingMigration) {
        return {
          alreadyImported: true,
          projectsImported: existingMigration.projectsImported,
          tasksImported: existingMigration.tasksImported,
          unassignedTasks: existingMigration.unassignedTasks,
        };
      }

      const migrationMarker = await transaction.workspaceDataMigration.create({
        data: { workspaceId: access.workspace.id, sourceKey: "browser-local-v1", importedById: session.user.id },
      });

      const projectIdMap = new Map<string, string>();
      const projectsToCreate: Array<{
        id: string;
        workspaceId: string;
        name: string;
        slug: string;
        description: string | null;
        status: "ACTIVE" | "ARCHIVED";
        archivedAt: Date | null;
        createdById: string;
        createdAt?: Date;
        updatedAt?: Date;
      }> = [];

      for (const legacyProject of parsed.data.projects) {
        const existing = await transaction.project.findUnique({
          where: { id: legacyProject.id },
          select: { id: true, workspaceId: true },
        });
        if (existing && existing.workspaceId === access.workspace.id) {
          projectIdMap.set(legacyProject.id, existing.id);
          continue;
        }

        // Preserve legacy project IDs whenever possible because existing browser-local
        // document metadata and Yjs room names reference those IDs.
        const projectId = existing ? randomUUID() : legacyProject.id;
        projectIdMap.set(legacyProject.id, projectId);
        projectsToCreate.push({
          id: projectId,
          workspaceId: access.workspace.id,
          name: legacyProject.name,
          slug: makeProjectSlug(legacyProject.name),
          description: legacyProject.description || null,
          status: legacyProject.status,
          archivedAt: legacyProject.status === "ARCHIVED"
            ? new Date(legacyProject.updatedAt ?? legacyProject.createdAt ?? Date.now())
            : null,
          createdById: session.user.id,
          ...(legacyProject.createdAt ? { createdAt: new Date(legacyProject.createdAt) } : {}),
          ...(legacyProject.updatedAt ? { updatedAt: new Date(legacyProject.updatedAt) } : {}),
        });
      }

      if (projectsToCreate.length > 0) {
        await transaction.project.createMany({ data: projectsToCreate });
      }

      const legacyAssigneeIds = [...new Set(parsed.data.tasks.flatMap((task) => task.assigneeId ? [task.assigneeId] : []))];
      const memberRows = legacyAssigneeIds.length
        ? await transaction.workspaceMembership.findMany({
            where: { workspaceId: access.workspace.id, userId: { in: legacyAssigneeIds } },
            select: { userId: true },
          })
        : [];
      const validAssigneeIds = new Set(memberRows.map((member) => member.userId));

      const candidateTaskIds = [...new Set(parsed.data.tasks.map((task) => task.id))];
      const existingTaskRows = candidateTaskIds.length
        ? await transaction.task.findMany({
            where: { id: { in: candidateTaskIds } },
            select: { id: true, projectId: true },
          })
        : [];
      const existingTasks = new Map(existingTaskRows.map((task) => [task.id, task.projectId]));

      let unassignedTasks = 0;
      const tasksToCreate: Array<{
        id: string;
        projectId: string;
        title: string;
        description: string | null;
        status: TaskStatus;
        priority: TaskPriority;
        assigneeId: string | null;
        createdById: string;
        position: number;
        dueAt?: Date | null;
        createdAt?: Date;
        updatedAt?: Date;
      }> = [];

      for (const legacyTask of parsed.data.tasks) {
        const projectId = projectIdMap.get(legacyTask.projectId);
        if (!projectId) continue;
        const existingProjectIdForTask = existingTasks.get(legacyTask.id);
        if (existingProjectIdForTask === projectId) continue;

        const assigneeId = legacyTask.assigneeId && validAssigneeIds.has(legacyTask.assigneeId)
          ? legacyTask.assigneeId
          : null;
        if (legacyTask.assigneeId && !assigneeId) unassignedTasks += 1;

        const dueAt = toDate(legacyTask.dueDate);
        tasksToCreate.push({
          // Keep the old task ID if free; generate a new UUID if it belongs elsewhere.
          id: existingProjectIdForTask ? randomUUID() : legacyTask.id,
          projectId,
          title: legacyTask.title,
          description: legacyTask.description || null,
          status: legacyTask.status,
          priority: legacyTask.priority,
          assigneeId,
          createdById: session.user.id,
          ...(dueAt !== undefined ? { dueAt } : {}),
          position: legacyTask.position,
          ...(legacyTask.createdAt ? { createdAt: new Date(legacyTask.createdAt) } : {}),
          ...(legacyTask.updatedAt ? { updatedAt: new Date(legacyTask.updatedAt) } : {}),
        });
      }

      if (tasksToCreate.length > 0) {
        await transaction.task.createMany({ data: tasksToCreate });
      }

      await transaction.workspaceDataMigration.update({
        where: { id: migrationMarker.id },
        data: {
          projectsImported: projectsToCreate.length,
          tasksImported: tasksToCreate.length,
          unassignedTasks,
        },
      });

      return {
        alreadyImported: false,
        projectsImported: projectsToCreate.length,
        tasksImported: tasksToCreate.length,
        unassignedTasks,
      };
    }, { maxWait: 10_000, timeout: 30_000 });

    return response.status(200).json({ data: result });
  } catch (error) {
    // A unique constraint on (workspaceId, sourceKey) makes concurrent imports idempotent.
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      const completed = await prisma.workspaceDataMigration.findUnique({
        where: { workspaceId_sourceKey: { workspaceId: access.workspace.id, sourceKey: "browser-local-v1" } },
        select: { projectsImported: true, tasksImported: true, unassignedTasks: true },
      });
      if (completed) return response.status(200).json({ data: { alreadyImported: true, ...completed } });
    }
    throw error;
  }
});

router.get("/projects/:projectId", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getProjectAccess(request.params.projectId, session.user.id);
  if (!access) return fail(response, 404, "PROJECT_NOT_FOUND", "Project not found.");

  const [taskCount, completedTaskCount] = await Promise.all([
    prisma.task.count({ where: { projectId: access.project.id } }),
    prisma.task.count({ where: { projectId: access.project.id, status: "DONE" } }),
  ]);
  const metrics = { taskCount, completedTaskCount, progress: taskCount ? Math.round((completedTaskCount / taskCount) * 100) : 0 };
  return response.status(200).json({
    data: { project: serializeProject(access.project, metrics), currentUserRole: access.membership.role },
  });
});

router.patch("/projects/:projectId", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getProjectAccess(request.params.projectId, session.user.id);
  if (!access) return fail(response, 404, "PROJECT_NOT_FOUND", "Project not found.");
  if (!canWrite(access.membership.role as Role)) return fail(response, 403, "READ_ONLY_ROLE", "Viewers cannot update projects.");

  const parsed = updateProjectSchema.safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "VALIDATION_ERROR", "Check the project details and try again.");
  if (parsed.data.status && !canManageProject(access.membership.role as Role)) {
    return fail(response, 403, "INSUFFICIENT_ROLE", "Only workspace owners and admins can archive or restore projects.");
  }

  const updated = await prisma.project.update({
    where: { id: access.project.id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description || null } : {}),
      ...(parsed.data.status !== undefined ? {
        status: parsed.data.status,
        archivedAt: parsed.data.status === "ARCHIVED" ? new Date() : null,
      } : {}),
    },
    select: {
      id: true, workspaceId: true, name: true, slug: true, description: true,
      status: true, createdAt: true, updatedAt: true, archivedAt: true,
      workspace: { select: { slug: true, name: true } },
    },
  });
  const [taskCount, completedTaskCount] = await Promise.all([
    prisma.task.count({ where: { projectId: updated.id } }),
    prisma.task.count({ where: { projectId: updated.id, status: "DONE" } }),
  ]);
  return response.status(200).json({
    data: { project: serializeProject(updated, { taskCount, completedTaskCount, progress: taskCount ? Math.round((completedTaskCount / taskCount) * 100) : 0 }) },
  });
});

router.get("/projects/:projectId/tasks", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getProjectAccess(request.params.projectId, session.user.id);
  if (!access) return fail(response, 404, "PROJECT_NOT_FOUND", "Project not found.");
  const tasks = await prisma.task.findMany({
    where: { projectId: access.project.id },
    orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "asc" }],
    include: { assignee: { select: { id: true, name: true, email: true, image: true } } },
  });
  return response.status(200).json({ data: { tasks: tasks.map(serializeTask) } });
});

router.post("/projects/:projectId/tasks", async (request, response) => {
  const session = getAuthSession(response);
  const access = await getProjectAccess(request.params.projectId, session.user.id);
  if (!access) return fail(response, 404, "PROJECT_NOT_FOUND", "Project not found.");
  if (!canWrite(access.membership.role as Role)) return fail(response, 403, "READ_ONLY_ROLE", "Viewers cannot create tasks.");
  if (access.project.status === "ARCHIVED") return fail(response, 409, "PROJECT_ARCHIVED", "Restore this project before adding tasks.");

  const parsed = createTaskSchema.safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "VALIDATION_ERROR", "Check the task details and try again.");
  if (!(await validateAssignee(access.project.workspaceId, parsed.data.assigneeId))) {
    return fail(response, 400, "INVALID_ASSIGNEE", "The assignee must be a member of this workspace.");
  }

  const lastTask = await prisma.task.findFirst({
    where: { projectId: access.project.id, status: parsed.data.status },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const dueAt = toDate(parsed.data.dueDate);
  const task = await prisma.task.create({
    data: {
      // Use checked relation inputs consistently instead of mixing foreign-key scalars
      // with relation fields. This is compatible with Prisma's XOR create input.
      project: { connect: { id: access.project.id } },
      title: parsed.data.title,
      description: parsed.data.description || null,
      status: parsed.data.status,
      priority: parsed.data.priority,
      ...(parsed.data.assigneeId ? { assignee: { connect: { id: parsed.data.assigneeId } } } : {}),
      createdBy: { connect: { id: session.user.id } },
      ...(dueAt !== undefined ? { dueAt } : {}),
      position: lastTask ? Number(lastTask.position.toString()) + 1 : 1,
    },
    select: {
      id: true, projectId: true, title: true, description: true, status: true,
      priority: true, assigneeId: true, createdById: true, dueAt: true,
      position: true, createdAt: true, updatedAt: true,
    },
  });
  const assignee = task.assigneeId
    ? await prisma.user.findUnique({
        where: { id: task.assigneeId },
        select: { id: true, name: true, email: true, image: true },
      })
    : null;
  return response.status(201).json({ data: { task: serializeTask({ ...task, assignee }) } });
});

router.patch("/tasks/:taskId", async (request, response) => {
  const session = getAuthSession(response);
  const existing = await prisma.task.findUnique({
    where: { id: request.params.taskId },
    select: { id: true, projectId: true, project: { select: { workspaceId: true, status: true } } },
  });
  if (!existing) return fail(response, 404, "TASK_NOT_FOUND", "Task not found.");

  const membership = await prisma.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId: existing.project.workspaceId, userId: session.user.id } },
    select: { role: true },
  });
  if (!membership) return fail(response, 404, "TASK_NOT_FOUND", "Task not found.");
  if (!canWrite(membership.role as Role)) return fail(response, 403, "READ_ONLY_ROLE", "Viewers cannot update tasks.");
  if (existing.project.status === "ARCHIVED") return fail(response, 409, "PROJECT_ARCHIVED", "Restore this project before updating tasks.");

  const parsed = updateTaskSchema.safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "VALIDATION_ERROR", "Check the task details and try again.");
  if (Object.prototype.hasOwnProperty.call(parsed.data, "assigneeId") && !(await validateAssignee(existing.project.workspaceId, parsed.data.assigneeId))) {
    return fail(response, 400, "INVALID_ASSIGNEE", "The assignee must be a member of this workspace.");
  }

  const dueAt = toDate(parsed.data.dueDate);
  const hasAssigneeUpdate = Object.prototype.hasOwnProperty.call(parsed.data, "assigneeId");
  const task = await prisma.task.update({
    where: { id: existing.id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description || null } : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.priority !== undefined ? { priority: parsed.data.priority } : {}),
      ...(hasAssigneeUpdate
        ? parsed.data.assigneeId
          ? { assignee: { connect: { id: parsed.data.assigneeId } } }
          : { assignee: { disconnect: true } }
        : {}),
      ...(dueAt !== undefined ? { dueAt } : {}),
      ...(parsed.data.position !== undefined ? { position: parsed.data.position } : {}),
    },
    select: {
      id: true, projectId: true, title: true, description: true, status: true,
      priority: true, assigneeId: true, createdById: true, dueAt: true,
      position: true, createdAt: true, updatedAt: true,
    },
  });
  const assignee = task.assigneeId
    ? await prisma.user.findUnique({
        where: { id: task.assigneeId },
        select: { id: true, name: true, email: true, image: true },
      })
    : null;
  return response.status(200).json({ data: { task: serializeTask({ ...task, assignee }) } });
});

router.delete("/tasks/:taskId", async (request, response) => {
  const session = getAuthSession(response);
  const existing = await prisma.task.findUnique({
    where: { id: request.params.taskId },
    select: { id: true, project: { select: { workspaceId: true, status: true } } },
  });
  if (!existing) return fail(response, 404, "TASK_NOT_FOUND", "Task not found.");

  const membership = await prisma.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId: existing.project.workspaceId, userId: session.user.id } },
    select: { role: true },
  });
  if (!membership) return fail(response, 404, "TASK_NOT_FOUND", "Task not found.");
  if (!canWrite(membership.role as Role)) return fail(response, 403, "READ_ONLY_ROLE", "Viewers cannot delete tasks.");
  if (existing.project.status === "ARCHIVED") return fail(response, 409, "PROJECT_ARCHIVED", "Restore this project before deleting tasks.");

  await prisma.task.delete({ where: { id: existing.id } });
  return response.status(204).send();
});

export const projectsRouter: ExpressRouter = router;
