"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  LoaderCircle,
  MailPlus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  UserRound,
  X,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/auth-client";

type Role = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
type Member = {
  role: Role;
  joinedAt: string;
  user: { id: string; name: string; email: string; image: string | null };
};
type MembersPayload = {
  data?: {
    workspace: { id: string; name: string; slug: string; description: string | null };
    currentUserRole: Role;
    members: Member[];
  };
  error?: { message?: string };
};
type InvitePayload = {
  data?: { invitation: { id: string; email: string | null; role: Role; expiresAt: string }; inviteUrl: string };
  error?: { message?: string };
};

const roleLabels: Record<Role, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
  VIEWER: "Viewer",
};

const roleStyles: Record<Role, string> = {
  OWNER: "bg-primary-subtle text-primary",
  ADMIN: "bg-surface-muted text-text-primary",
  MEMBER: "bg-surface-subtle text-text-secondary",
  VIEWER: "bg-surface-subtle text-text-muted",
};

function initials(value: string) {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "SS";
}

function formatJoinedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

async function readJson<T>(response: Response): Promise<T> {
  return await response.json() as T;
}

export function MembersPageClient({ workspaceSlug }: { workspaceSlug: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState(workspaceSlug);
  const [currentRole, setCurrentRole] = useState<Role>("VIEWER");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [loading, setLoading] = useState(true);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "MEMBER" | "VIEWER">("MEMBER");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const loadMembers = useCallback(async (signal?: AbortSignal) => {
    setError(null);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/workspaces/by-slug/${encodeURIComponent(workspaceSlug)}/members`,
        { credentials: "include", cache: "no-store", signal },
      );
      const payload = await readJson<MembersPayload>(response);
      if (!response.ok || !payload.data) {
        throw new Error(payload.error?.message || "We couldn't load this workspace's members.");
      }
      setMembers(payload.data.members);
      setWorkspaceId(payload.data.workspace.id);
      setWorkspaceName(payload.data.workspace.name);
      setCurrentRole(payload.data.currentUserRole);
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "Unable to load workspace members.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [workspaceSlug]);

  useEffect(() => {
    const controller = new AbortController();
    void loadMembers(controller.signal);
    return () => controller.abort();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return members.filter((member) => {
      const matchesText = !normalized || `${member.user.name} ${member.user.email}`.toLowerCase().includes(normalized);
      const matchesRole = roleFilter === "ALL" || member.role === roleFilter;
      return matchesText && matchesRole;
    });
  }, [members, query, roleFilter]);

  const adminCount = members.filter((member) => member.role === "OWNER" || member.role === "ADMIN").length;
  const canInvite = currentRole === "OWNER" || currentRole === "ADMIN";
  const inviteRoles = currentRole === "OWNER" ? ["ADMIN", "MEMBER", "VIEWER"] as const : ["MEMBER", "VIEWER"] as const;

  function canManage(member: Member) {
    if (member.role === "OWNER") return false;
    if (currentRole === "OWNER") return true;
    return currentRole === "ADMIN" && (member.role === "MEMBER" || member.role === "VIEWER");
  }

  async function changeRole(member: Member, nextRole: string) {
    if (!workspaceId || !canManage(member) || !["ADMIN", "MEMBER", "VIEWER"].includes(nextRole)) return;
    const previousRole = member.role;
    setBusyMemberId(member.user.id);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workspaces/${workspaceId}/members/${member.user.id}/role`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const payload = await readJson<{ error?: { message?: string } }>(response);
      if (!response.ok) throw new Error(payload.error?.message || "The member role couldn't be updated.");
      setMembers((current) => current.map((item) => item.user.id === member.user.id ? { ...item, role: nextRole as Role } : item));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The member role couldn't be updated.");
      setMembers((current) => current.map((item) => item.user.id === member.user.id ? { ...item, role: previousRole } : item));
    } finally {
      setBusyMemberId(null);
    }
  }

  async function removeMember(member: Member) {
    if (!workspaceId || !canManage(member)) return;
    const confirmed = window.confirm(`Remove ${member.user.name} from ${workspaceName}? They will lose access to this workspace.`);
    if (!confirmed) return;
    setBusyMemberId(member.user.id);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workspaces/${workspaceId}/members/${member.user.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const payload = await readJson<{ error?: { message?: string } }>(response);
        throw new Error(payload.error?.message || "The member couldn't be removed.");
      }
      setMembers((current) => current.filter((item) => item.user.id !== member.user.id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The member couldn't be removed.");
    } finally {
      setBusyMemberId(null);
    }
  }

  async function createInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workspaceId) return;
    setInviteBusy(true);
    setInviteError(null);
    setInviteUrl(null);
    setCopied(false);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workspaces/${workspaceId}/invitations`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      const payload = await readJson<InvitePayload>(response);
      if (!response.ok || !payload.data?.inviteUrl) {
        throw new Error(payload.error?.message || "We couldn't create the invitation.");
      }
      setInviteUrl(payload.data.inviteUrl);
    } catch (caught) {
      setInviteError(caught instanceof Error ? caught.message : "We couldn't create the invitation.");
    } finally {
      setInviteBusy(false);
    }
  }

  async function copyInvite() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
    } catch {
      setInviteError("Clipboard access is unavailable. Select and copy the invitation link manually.");
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SummaryCard icon={Users} label="Team members" value={String(members.length)} detail="People with access to this workspace" />
        <SummaryCard icon={ShieldCheck} label="Owners & admins" value={String(adminCount)} detail="People who can help manage the workspace" />
      </section>

      <section className="overflow-hidden rounded-card border border-border bg-surface">
        <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-text-primary">People</h2>
            <p className="mt-1 text-sm text-text-muted">Members and their workspace permissions.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block min-w-0 sm:w-56">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people" aria-label="Search workspace members" className="h-10 w-full rounded-control border border-border bg-surface px-3 pl-9 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/15" />
            </label>
            <select aria-label="Filter members by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as "ALL" | Role)} className="h-10 rounded-control border border-border bg-surface px-3 text-sm text-text-secondary outline-none focus:border-primary">
              <option value="ALL">All roles</option>
              <option value="OWNER">Owner</option>
              <option value="ADMIN">Admin</option>
              <option value="MEMBER">Member</option>
              <option value="VIEWER">Viewer</option>
            </select>
            {canInvite && <button type="button" onClick={() => { setInviteOpen(true); setInviteError(null); setInviteUrl(null); }} className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-action px-3 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active"><MailPlus size={16} /> Invite member</button>}
          </div>
        </div>

        {error && <div role="alert" className="mx-4 mt-4 rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg sm:mx-5">{error}</div>}

        <div className="hidden grid-cols-[minmax(180px,1.5fr)_minmax(110px,0.8fr)_minmax(135px,0.8fr)_minmax(100px,0.6fr)] gap-4 bg-surface-subtle/70 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted md:grid">
          <span>Member</span><span>Role</span><span>Joined</span><span className="text-right">Access</span>
        </div>

        {loading ? (
          <div className="space-y-3 p-5" aria-label="Loading members">
            {[0, 1, 2].map((item) => <div key={item} className="h-14 animate-pulse rounded-control bg-surface-subtle" />)}
          </div>
        ) : error && members.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-text-primary">Members couldn't be loaded</p>
            <button type="button" onClick={() => { setLoading(true); void loadMembers(); }} className="mt-3 text-sm font-semibold text-primary hover:underline">Try again</button>
          </div>
        ) : filteredMembers.length ? (
          <div className="divide-y divide-border">
            {filteredMembers.map((member) => {
              const manageable = canManage(member);
              const allowedRoles = currentRole === "OWNER" ? ["ADMIN", "MEMBER", "VIEWER"] : ["MEMBER", "VIEWER"];
              return (
                <article key={member.user.id} className="grid min-w-0 grid-cols-1 gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(180px,1.5fr)_minmax(110px,0.8fr)_minmax(135px,0.8fr)_minmax(100px,0.6fr)] md:items-center md:gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-xs font-semibold text-primary">
                      {initials(member.user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text-primary">{member.user.name}</p>
                      <p className="truncate text-xs text-text-muted">{member.user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 md:block">
                    <span className="text-xs text-text-muted md:hidden">Role</span>
                    {manageable ? (
                      <select value={member.role} disabled={busyMemberId === member.user.id} onChange={(event) => void changeRole(member, event.target.value)} aria-label={`Change role for ${member.user.name}`} className="h-8 max-w-36 rounded-control border border-border bg-surface px-2 text-xs font-medium text-text-secondary outline-none focus:border-primary disabled:opacity-60">
                        {allowedRoles.map((role) => <option key={role} value={role}>{roleLabels[role as Role]}</option>)}
                      </select>
                    ) : <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${roleStyles[member.role]}`}>{roleLabels[member.role]}</span>}
                  </div>
                  <div className="flex items-center justify-between gap-3 md:block">
                    <span className="text-xs text-text-muted md:hidden">Joined</span>
                    <span className="text-xs text-text-secondary">{formatJoinedAt(member.joinedAt)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 md:justify-end">
                    <span className="text-xs text-text-muted md:hidden">Access</span>
                    {manageable ? (
                      <button type="button" disabled={busyMemberId === member.user.id} onClick={() => void removeMember(member)} aria-label={`Remove ${member.user.name}`} className="inline-flex h-8 items-center gap-1.5 rounded-control px-2 text-xs font-medium text-danger-fg transition hover:bg-danger-bg disabled:opacity-50">
                        {busyMemberId === member.user.id ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />} Remove
                      </button>
                    ) : <span className="text-xs text-text-muted">{member.role === "OWNER" ? "Workspace owner" : "Member access"}</span>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary"><UserRound size={18} /></span>
            <h3 className="mt-3 text-sm font-semibold text-text-primary">No members found</h3>
            <p className="mt-1 text-sm text-text-muted">Try another name or change the role filter.</p>
            <button type="button" onClick={() => { setQuery(""); setRoleFilter("ALL"); }} className="mt-3 rounded-control px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-subtle">Clear filters</button>
          </div>
        )}

        <div className="flex flex-col gap-1 border-t border-border bg-surface-subtle/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-text-muted">Showing {filteredMembers.length} of {members.length} members</p>
          <p className="text-xs text-text-muted">{workspaceName}</p>
        </div>
      </section>

      {inviteOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#101816]/45 px-4 py-6" onMouseDown={() => !inviteBusy && setInviteOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="invite-title" className="max-h-[min(90vh,680px)] w-full max-w-md overflow-y-auto rounded-dialog border border-border bg-surface p-5 shadow-popover sm:p-6" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="invite-title" className="text-lg font-semibold text-text-primary">Invite to {workspaceName}</h2>
                <p className="mt-1 text-sm text-text-muted">Create a secure, single-use invitation link.</p>
              </div>
              <button type="button" aria-label="Close invitation dialog" onClick={() => setInviteOpen(false)} className="flex size-8 shrink-0 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle"><X size={17} /></button>
            </div>

            {!inviteUrl ? (
              <form onSubmit={createInvitation} className="mt-5 space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">Email address <span className="font-normal text-text-muted">(optional)</span></span>
                  <input type="email" maxLength={320} value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="teammate@example.com" className="h-11 w-full rounded-control border border-border bg-canvas px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-[var(--ss-focus-ring)]" />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">Workspace role</span>
                  <select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as typeof inviteRole)} className="h-11 w-full rounded-control border border-border bg-canvas px-3 text-sm text-text-primary outline-none focus:border-primary">
                    {inviteRoles.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
                  </select>
                </label>
                <p className="text-xs leading-5 text-text-muted">Invitations expire after seven days and can only be accepted once. If you enter an email, the link can only be accepted by an account using that address.</p>
                {inviteError && <p role="alert" className="rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{inviteError}</p>}
                <button type="submit" disabled={inviteBusy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active disabled:opacity-60">
                  {inviteBusy ? <LoaderCircle size={16} className="animate-spin" /> : <MailPlus size={16} />}
                  {inviteBusy ? "Creating link…" : "Create invitation link"}
                </button>
              </form>
            ) : (
              <div className="mt-5 space-y-3">
                <div className="rounded-control border border-success-bg bg-success-bg p-3 text-sm text-success-fg">Invitation link created. Share it with the intended teammate.</div>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">Invitation link</span>
                  <input readOnly value={inviteUrl} onFocus={(event) => event.currentTarget.select()} className="h-11 w-full rounded-control border border-border bg-canvas px-3 text-xs text-text-primary outline-none" />
                </label>
                <button type="button" onClick={() => void copyInvite()} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy invitation link"}</button>
                {inviteError && <p role="alert" className="text-xs text-danger-fg">{inviteError}</p>}
                <button type="button" onClick={() => { setInviteEmail(""); setInviteRole("MEMBER"); setInviteUrl(null); setInviteError(null); setCopied(false); }} className="w-full rounded-control px-3 py-2 text-sm font-medium text-text-secondary hover:bg-surface-subtle">Create another invitation</button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail }: { icon: typeof Users; label: string; value: string; detail: string }) {
  return (
    <article className="rounded-card border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-text-secondary">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary"><Icon size={17} /></span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{detail}</p>
    </article>
  );
}
