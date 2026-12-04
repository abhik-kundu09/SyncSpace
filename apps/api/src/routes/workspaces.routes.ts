import { createHash, randomBytes } from "node:crypto";
import { Router, type Router as ExpressRouter } from "express";
import { z } from "zod";
import { env } from "../lib/env.js";
import { prisma } from "../lib/prisma.js";
import { getAuthSession, requireSession } from "../middleware/require-session.js";

const router = Router();
router.use(requireSession);

type Role = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
const inviteRoleSchema = z.enum(["ADMIN", "MEMBER", "VIEWER"]);
const roleSchema = z.enum(["ADMIN", "MEMBER", "VIEWER"]);

function fail(response: import("express").Response, status: number, code: string, message: string) {
  return response.status(status).json({ error: { code, message } });
}

function slugify(name: string) {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "workspace";
  return `${base}-${randomBytes(3).toString("hex")}`;
}

async function getMembership(workspaceId: string, userId: string) {
  return prisma.workspaceMembership.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { workspaceId: true, userId: true, role: true },
  });
}

function canInvite(actorRole: Role, requestedRole: Role) {
  if (actorRole === "OWNER") return requestedRole !== "OWNER";
  if (actorRole === "ADMIN") return requestedRole === "MEMBER" || requestedRole === "VIEWER";
  return false;
}

router.get("/workspaces", async (_request, response) => {
  const session = getAuthSession(response);
  const memberships = await prisma.workspaceMembership.findMany({
    where: { userId: session.user.id },
    orderBy: { joinedAt: "asc" },
    select: {
      role: true,
      joinedAt: true,
      workspace: {
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          createdAt: true,
          _count: { select: { memberships: true, projects: true } },
        },
      },
    },
  });

  return response.status(200).json({
    data: {
      workspaces: memberships.map(({ workspace, role, joinedAt }) => ({
        ...workspace,
        role,
        joinedAt,
        memberCount: workspace._count.memberships,
        projectCount: workspace._count.projects,
      })),
    },
  });
});

router.post("/workspaces", async (request, response) => {
  const session = getAuthSession(response);
  const parsed = z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(500).optional().or(z.literal("")),
  }).safeParse(request.body);

  if (!parsed.success) {
    return fail(response, 400, "VALIDATION_ERROR", "Enter a workspace name between 2 and 100 characters.");
  }

  const workspace = await prisma.$transaction(async (transaction) => {
    const created = await transaction.workspace.create({
      data: {
        name: parsed.data.name,
        slug: slugify(parsed.data.name),
        description: parsed.data.description || null,
        ownerId: session.user.id,
      },
      select: { id: true, name: true, slug: true, description: true, createdAt: true },
    });

    await transaction.workspaceMembership.create({
      data: {
        workspaceId: created.id,
        userId: session.user.id,
        role: "OWNER",
      },
    });

    return created;
  });

  return response.status(201).json({ data: { workspace: { ...workspace, role: "OWNER" } } });
});

router.get("/workspaces/by-slug/:slug/members", async (request, response) => {
  const session = getAuthSession(response);
  const workspace = await prisma.workspace.findUnique({
    where: { slug: request.params.slug },
    select: { id: true, name: true, slug: true, description: true },
  });
  if (!workspace) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const currentMembership = await getMembership(workspace.id, session.user.id);
  if (!currentMembership) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const members = await prisma.workspaceMembership.findMany({
    where: { workspaceId: workspace.id },
    orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    select: {
      role: true,
      joinedAt: true,
      user: { select: { id: true, name: true, email: true, image: true } },
    },
  });

  return response.status(200).json({
    data: { workspace, currentUserRole: currentMembership.role, members },
  });
});

router.get("/workspaces/:workspaceId/members", async (request, response) => {
  const session = getAuthSession(response);
  const workspaceId = request.params.workspaceId;
  const membership = await getMembership(workspaceId, session.user.id);
  if (!membership) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const members = await prisma.workspaceMembership.findMany({
    where: { workspaceId },
    orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    select: {
      role: true,
      joinedAt: true,
      user: { select: { id: true, name: true, email: true, image: true } },
    },
  });

  return response.status(200).json({ data: { members } });
});

router.post("/workspaces/:workspaceId/invitations", async (request, response) => {
  const session = getAuthSession(response);
  const workspaceId = request.params.workspaceId;
  const actorMembership = await getMembership(workspaceId, session.user.id);
  if (!actorMembership) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const parsed = z.object({
    email: z.string().trim().email().max(320).optional().or(z.literal("")),
    role: inviteRoleSchema.default("MEMBER"),
  }).safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "VALIDATION_ERROR", "Check the invitation email and role.");

  if (!canInvite(actorMembership.role as Role, parsed.data.role)) {
    return fail(response, 403, "INSUFFICIENT_ROLE", "Your workspace role cannot invite someone with that role.");
  }

  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const invitation = await prisma.workspaceInvitation.create({
    data: {
      workspaceId,
      email: parsed.data.email ? parsed.data.email.toLowerCase() : null,
      role: parsed.data.role,
      tokenHash,
      expiresAt,
      invitedById: session.user.id,
    },
    select: { id: true, email: true, role: true, expiresAt: true, createdAt: true },
  });

  const webOrigin = env.webOrigins[0] || "http://127.0.0.1:3000";
  const inviteUrl = new URL(`/invite/${rawToken}`, webOrigin).toString();
  return response.status(201).json({ data: { invitation, inviteUrl } });
});

router.post("/invitations/accept", async (request, response) => {
  const session = getAuthSession(response);
  const parsed = z.object({ token: z.string().min(32).max(200) }).safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "INVALID_INVITATION", "The invitation link is invalid.");

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const invitation = await prisma.workspaceInvitation.findUnique({
    where: { tokenHash },
    include: { workspace: { select: { id: true, name: true, slug: true } } },
  });

  if (!invitation) return fail(response, 404, "INVITATION_NOT_FOUND", "This invitation link is invalid or has already been used.");
  if (invitation.status !== "PENDING" || invitation.expiresAt <= new Date()) {
    if (invitation.status === "PENDING") {
      await prisma.workspaceInvitation.update({ where: { id: invitation.id }, data: { status: "EXPIRED" } });
    }
    return fail(response, 410, "INVITATION_EXPIRED", "This invitation has expired or is no longer active.");
  }
  if (invitation.email && invitation.email.toLowerCase() !== session.user.email.toLowerCase()) {
    return fail(response, 403, "INVITATION_EMAIL_MISMATCH", "Sign in with the email address this invitation was sent to.");
  }

  const accepted = await prisma.$transaction(async (transaction) => {
    const claimed = await transaction.workspaceInvitation.updateMany({
      where: { id: invitation.id, status: "PENDING", expiresAt: { gt: new Date() } },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    });
    if (claimed.count !== 1) return false;

    await transaction.workspaceMembership.upsert({
      where: { workspaceId_userId: { workspaceId: invitation.workspaceId, userId: session.user.id } },
      create: { workspaceId: invitation.workspaceId, userId: session.user.id, role: invitation.role },
      update: {},
    });
    return true;
  });

  if (!accepted) return fail(response, 409, "INVITATION_ALREADY_USED", "This invitation has already been accepted.");
  return response.status(200).json({ data: { workspace: invitation.workspace } });
});

router.patch("/workspaces/:workspaceId/members/:userId/role", async (request, response) => {
  const session = getAuthSession(response);
  const { workspaceId, userId } = request.params;
  const actor = await getMembership(workspaceId, session.user.id);
  if (!actor) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const parsed = z.object({ role: roleSchema }).safeParse(request.body);
  if (!parsed.success) return fail(response, 400, "VALIDATION_ERROR", "Choose a valid workspace role.");

  const target = await getMembership(workspaceId, userId);
  if (!target) return fail(response, 404, "MEMBER_NOT_FOUND", "That member is not in this workspace.");
  if (target.role === "OWNER") return fail(response, 403, "OWNER_ROLE_PROTECTED", "Workspace ownership cannot be changed through this action.");

  const actorRole = actor.role as Role;
  const canChange = actorRole === "OWNER"
    || (actorRole === "ADMIN" && (target.role === "MEMBER" || target.role === "VIEWER") && (parsed.data.role === "MEMBER" || parsed.data.role === "VIEWER"));
  if (!canChange || (actorRole === "ADMIN" && parsed.data.role === "ADMIN")) {
    return fail(response, 403, "INSUFFICIENT_ROLE", "You do not have permission to assign that role.");
  }

  const updated = await prisma.workspaceMembership.update({
    where: { workspaceId_userId: { workspaceId, userId } },
    data: { role: parsed.data.role },
    select: { workspaceId: true, userId: true, role: true },
  });
  return response.status(200).json({ data: { membership: updated } });
});

router.delete("/workspaces/:workspaceId/members/:userId", async (request, response) => {
  const session = getAuthSession(response);
  const { workspaceId, userId } = request.params;
  const actor = await getMembership(workspaceId, session.user.id);
  if (!actor) return fail(response, 404, "WORKSPACE_NOT_FOUND", "Workspace not found.");

  const target = await getMembership(workspaceId, userId);
  if (!target) return fail(response, 404, "MEMBER_NOT_FOUND", "That member is not in this workspace.");
  if (target.role === "OWNER") return fail(response, 403, "OWNER_ROLE_PROTECTED", "The workspace owner cannot be removed.");

  const actorRole = actor.role as Role;
  const isSelfRemoval = userId === session.user.id;
  const canRemove = isSelfRemoval || actorRole === "OWNER" || (actorRole === "ADMIN" && (target.role === "MEMBER" || target.role === "VIEWER"));
  if (!canRemove) return fail(response, 403, "INSUFFICIENT_ROLE", "You do not have permission to remove this member.");

  await prisma.workspaceMembership.delete({ where: { workspaceId_userId: { workspaceId, userId } } });
  return response.status(204).send();
});


export const workspacesRouter: ExpressRouter = router;
