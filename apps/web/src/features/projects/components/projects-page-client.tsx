"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, FolderKanban, Plus, Search, SlidersHorizontal, CheckCircle2, ListTodo, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { ProjectDialog } from "./project-dialog";
import { useDemoWorkspaceData } from "../demo-storage";
import { getProjectProgress } from "../demo-data";

type Props = { workspaceSlug: string };

function makeProjectId(name: string) {
  const base = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "project";
  return `${base}-${Date.now().toString(36)}`;
}

export function ProjectsPageClient({ workspaceSlug }: Props) {
  const { data, setData, ready, storageStatus } = useDemoWorkspaceData();
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const projects = useMemo(() => data.projects.filter((project) => {
    const matchesWorkspace = project.workspaceSlug === workspaceSlug;
    const matchesArchive = showArchived ? project.status === "ARCHIVED" : project.status === "ACTIVE";
    const matchesQuery = `${project.name} ${project.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesWorkspace && matchesArchive && matchesQuery;
  }), [data.projects, workspaceSlug, showArchived, query]);

  const workspaceProjects = data.projects.filter((project) => project.workspaceSlug === workspaceSlug);
  const workspaceTasks = data.tasks.filter((task) => workspaceProjects.some((project) => project.id === task.projectId));
  const completedTasks = workspaceTasks.filter((task) => task.status === "DONE").length;

  function createProject(values: { name: string; description: string }) {
    const project = {
      id: makeProjectId(values.name),
      workspaceSlug,
      name: values.name,
      description: values.description,
      status: "ACTIVE" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, projects: [project, ...current.projects] }));
  }

  function toggleArchive(projectId: string) {
    setData((current) => ({
      ...current,
      projects: current.projects.map((project) => project.id === projectId
        ? { ...project, status: project.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE", updatedAt: new Date().toISOString() }
        : project),
    }));
  }

  return (
    <div className="min-w-0">
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Plan work, keep ownership clear and move engineering projects forward."
        actions={<button type="button" onClick={() => setDialogOpen(true)} disabled={!ready}
          className="inline-flex h-10 items-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"><Plus size={16} /> New project</button>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={FolderKanban} label="Projects" value={String(workspaceProjects.filter((project) => project.status === "ACTIVE").length)} detail="Active in this workspace" />
        <SummaryCard icon={ListTodo} label="Open tasks" value={String(workspaceTasks.filter((task) => task.status !== "DONE").length)} detail="Across all projects" />
        <SummaryCard icon={CheckCircle2} label="Completed tasks" value={String(completedTasks)} detail="Across all projects" />
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-10 w-full max-w-md items-center gap-2 rounded-control border border-border bg-surface px-3 text-text-muted focus-within:border-primary">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects…" className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted" />
        </label>
        <button type="button" onClick={() => setShowArchived((value) => !value)} aria-pressed={showArchived} className={`inline-flex h-10 items-center justify-center gap-2 rounded-control border px-3 text-sm font-medium transition ${showArchived ? "border-primary bg-primary-subtle text-primary" : "border-border bg-surface text-text-secondary hover:bg-surface-subtle"}`}>
          <SlidersHorizontal size={15} /> {showArchived ? "Showing archived" : "Active projects"}
        </button>
      </div>

      {!ready ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-52 animate-pulse rounded-card border border-border bg-surface" />)}</div>
      ) : projects.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary"><FolderKanban size={22} /></span>
          <h2 className="mt-4 text-base font-semibold text-text-primary">{query ? "No matching projects" : showArchived ? "No archived projects" : "Your next project starts here"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">{query ? "Try a different search term." : showArchived ? "Archived projects will appear here." : "Create a project to organize tasks, documentation and team progress."}</p>
          {!query && !showArchived && <button type="button" onClick={() => setDialogOpen(true)} className="mt-5 inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"><Plus size={16} /> Create project</button>}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const tasks = data.tasks.filter((task) => task.projectId === project.id);
            const progress = getProjectProgress(tasks);
            return (
              <article key={project.id} className="group flex min-h-[238px] min-w-0 flex-col rounded-card border border-border bg-surface p-5 shadow-panel transition hover:-translate-y-0.5 hover:border-border-strong">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary"><FolderKanban size={18} /></span>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${project.status === "ACTIVE" ? "bg-success-bg text-success-fg" : "bg-surface-subtle text-text-secondary"}`}>{project.status === "ACTIVE" ? "Active" : "Archived"}</span>
                </div>
                <Link href={`/w/${workspaceSlug}/projects/${project.id}`} className="mt-4 block rounded-sm focus-visible:outline-none">
                  <h2 className="break-words text-base font-semibold text-text-primary group-hover:text-primary">{project.name}</h2>
                  <p className="mt-1 min-h-10 text-sm leading-5 text-text-secondary">{project.description || "No project description yet."}</p>
                </Link>
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} /></div>
                  <span className="text-xs tabular-nums text-text-secondary">{progress}%</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <span className="text-xs text-text-muted">{tasks.filter((task) => task.status === "DONE").length} / {tasks.length} tasks complete</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <button type="button" onClick={() => toggleArchive(project.id)} className="text-xs font-medium text-text-muted hover:text-text-primary">{project.status === "ACTIVE" ? "Archive" : "Restore"}</button>
                    <Link href={`/w/${workspaceSlug}/projects/${project.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Open <ArrowUpRight size={13} /></Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="text-text-muted">Demo data is stored locally in this browser. It is not shared between users yet.</p>
        <span aria-live="polite" className={storageStatus === "unavailable" ? "font-medium text-danger-fg" : "text-text-muted"}>
          {!ready ? "Loading local data…" : storageStatus === "saved" ? "Saved on this device" : "Local saving unavailable"}
        </span>
      </div>
      <ProjectDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreate={createProject} />
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail }: { icon: LucideIcon; label: string; value: string; detail: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary-subtle text-primary"><Icon size={16} /></span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{detail}</p>
    </div>
  );
}
