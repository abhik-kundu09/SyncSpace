"use client";

import { useCallback, useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowUpRight, Check, FolderKanban, ListTodo, Plus, Users } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { ProjectDialog } from "@/features/projects/components/project-dialog";
import { createWorkspaceProject, listWorkspaceMembers, listWorkspaceProjects, type ApiProject, type WorkspaceMember } from "@/features/projects/project-api";

function StatCard({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: LucideIcon }) {
  return (
    <article className="rounded-card border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3"><p className="text-sm text-text-secondary">{label}</p><span className="flex size-9 items-center justify-center rounded-xl bg-primary-subtle text-primary"><Icon size={17} /></span></div>
      <p className="mt-4 text-[29px] font-semibold tracking-tight text-text-primary tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{note}</p>
    </article>
  );
}

function memberInitials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default function WorkspaceOverviewPage() {
  const pathname = usePathname();
  const workspaceSlug = pathname.split("/").filter(Boolean)[1] ?? "";
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [canCreateProject, setCanCreateProject] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectResult, memberResult] = await Promise.all([
        listWorkspaceProjects(workspaceSlug, "ACTIVE"),
        listWorkspaceMembers(workspaceSlug),
      ]);
      setProjects(projectResult.projects);
      setCanCreateProject(projectResult.workspace.role !== "VIEWER");
      setMembers(memberResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Workspace information couldn't be loaded.");
    } finally {
      setLoading(false);
    }
  }, [workspaceSlug]);

  useEffect(() => { if (workspaceSlug) void load(); }, [load, workspaceSlug]);

  const openTasks = projects.reduce((sum, project) => sum + project.taskCount - project.completedTaskCount, 0);
  const completedTasks = projects.reduce((sum, project) => sum + project.completedTaskCount, 0);

  async function createProject(values: { name: string; description: string }) {
    await createWorkspaceProject(workspaceSlug, values);
    await load();
  }

  return (
    <div className="min-w-0 space-y-7">
      <PageHeader
        eyebrow="Workspace overview"
        title="Good to have you back"
        description="Here's what's happening across your workspace."
        actions={canCreateProject ? <button type="button" onClick={() => setDialogOpen(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground shadow-sm transition hover:bg-action-hover active:bg-action-active"><Plus size={16} /> New project</button> : undefined}
      />

      {error && <p role="alert" className="rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}

      <section aria-label="Workspace statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active projects" value={loading ? "—" : String(projects.length).padStart(2, "0")} note="Across this workspace" icon={FolderKanban} />
        <StatCard label="Open tasks" value={loading ? "—" : String(openTasks)} note="Across active projects" icon={ListTodo} />
        <StatCard label="Completed tasks" value={loading ? "—" : String(completedTasks)} note="Across active projects" icon={Check} />
        <StatCard label="Team members" value={loading ? "—" : String(members.length).padStart(2, "0")} note="With workspace access" icon={Users} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <section className="min-w-0 rounded-card border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-base font-semibold text-text-primary">Recent projects</h2><p className="mt-1 text-xs text-text-muted">Your team's active work</p></div>
            <Link href={`/w/${workspaceSlug}/projects`} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">View all <ArrowUpRight size={13} /></Link>
          </div>
          {loading ? (
            <div className="mt-6 space-y-4">{[1, 2, 3].map((item) => <div key={item} className="h-24 rounded-control bg-surface-subtle" />)}</div>
          ) : projects.length ? (
            <div className="mt-5 space-y-3">
              {projects.slice(0, 5).map((project) => (
                <Link key={project.id} href={`/w/${workspaceSlug}/projects/${project.id}`} className="group block rounded-control border border-transparent p-3 transition hover:border-border hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><h3 className="truncate text-sm font-semibold text-text-primary group-hover:text-primary">{project.name}</h3><p className="mt-1 line-clamp-1 text-xs text-text-muted">{project.description || "No project description yet."}</p></div>
                    <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-text-muted transition group-hover:text-primary" />
                  </div>
                  <div className="mt-3 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${project.progress}%` }} /></div><span className="w-9 text-right text-xs tabular-nums text-text-secondary">{project.progress}%</span></div>
                  <p className="mt-2 text-xs text-text-muted">{project.completedTaskCount} of {project.taskCount} tasks complete</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-control border border-dashed border-border px-5 py-10 text-center"><p className="text-sm font-medium text-text-primary">No active projects yet</p><p className="mt-1 text-xs text-text-muted">Create a project to give your team a shared place to plan work.</p>{canCreateProject && <button type="button" onClick={() => setDialogOpen(true)} className="mt-4 inline-flex h-9 items-center gap-2 rounded-control bg-action px-3 text-xs font-semibold text-action-foreground hover:bg-action-hover"><Plus size={14}/> Create project</button>}</div>
          )}
        </section>

        <section className="rounded-card border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div><h2 className="text-base font-semibold text-text-primary">Team members</h2><p className="mt-1 text-xs text-text-muted">People with access to this workspace</p></div>
          {loading ? <div className="mt-6 h-28 rounded-control bg-surface-subtle" /> : members.length ? (
            <div className="mt-5 space-y-3">
              {members.slice(0, 6).map((member) => (
                <div key={member.user.id} className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-[11px] font-semibold text-primary">{memberInitials(member.user.name)}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-text-primary">{member.user.name}</p><p className="truncate text-xs text-text-muted">{member.user.email}</p></div>
                  <span className="shrink-0 rounded-full bg-surface-subtle px-2 py-1 text-[10px] font-medium text-text-secondary">{member.role.toLowerCase()}</span>
                </div>
              ))}
              {members.length > 6 && <p className="text-xs text-text-muted">And {members.length - 6} more members</p>}
            </div>
          ) : <p className="mt-6 text-sm text-text-muted">No members found.</p>}
          <Link href={`/w/${workspaceSlug}/members`} className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Manage members <ArrowUpRight size={13}/></Link>
          <div className="mt-7 rounded-control bg-surface-subtle p-3.5"><div className="flex items-center gap-2"><Activity size={15} className="text-text-muted"/><p className="text-xs font-semibold text-text-primary">Activity</p></div><p className="mt-2 text-xs leading-5 text-text-secondary">Workspace activity will appear here as your team creates and updates projects and tasks.</p></div>
        </section>
      </div>

      <ProjectDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreate={createProject} />
    </div>
  );
}
