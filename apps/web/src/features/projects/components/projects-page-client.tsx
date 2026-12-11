"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Archive, CheckCircle2, FolderKanban, ListTodo, Plus, Search, SlidersHorizontal, UploadCloud, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { ProjectDialog } from "./project-dialog";
import {
  createWorkspaceProject,
  importLocalWorkspaceData,
  listWorkspaceProjects,
  readLegacyWorkspaceData,
  updateProject,
  type ApiProject,
  type LegacyWorkspaceData,
  type WorkspaceProjectsResponse,
} from "../project-api";

 type Props = { workspaceSlug: string };

export function ProjectsPageClient({ workspaceSlug }: Props) {
  const [workspaceData, setWorkspaceData] = useState<WorkspaceProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [legacyData, setLegacyData] = useState<LegacyWorkspaceData | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const result = await listWorkspaceProjects(workspaceSlug, "ALL");
      setWorkspaceData(result);
      const legacy = readLegacyWorkspaceData(workspaceSlug);
      setLegacyData(legacy);
      if (result.migration.imported) setLegacyData(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Projects couldn't be loaded.");
    } finally {
      setLoading(false);
    }
  }, [workspaceSlug]);

  useEffect(() => { void load(); }, [load]);

  const allProjects = workspaceData?.projects ?? [];
  const canCreateProject = workspaceData?.workspace.role === "OWNER"
    || workspaceData?.workspace.role === "ADMIN"
    || workspaceData?.workspace.role === "MEMBER";
  const canImportLocalData = workspaceData?.workspace.role === "OWNER"
    || workspaceData?.workspace.role === "ADMIN";
  const projects = useMemo(() => allProjects.filter((project) => {
    const matchesArchive = showArchived ? project.status === "ARCHIVED" : project.status === "ACTIVE";
    const matchesQuery = `${project.name} ${project.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesArchive && matchesQuery;
  }), [allProjects, showArchived, query]);

  const activeProjects = allProjects.filter((project) => project.status === "ACTIVE");
  const openTasks = activeProjects.reduce((total, project) => total + project.taskCount - project.completedTaskCount, 0);
  const completedTasks = activeProjects.reduce((total, project) => total + project.completedTaskCount, 0);

  async function createProject(values: { name: string; description: string }) {
    await createWorkspaceProject(workspaceSlug, values);
    await load();
  }

  async function toggleArchive(project: ApiProject) {
    setBusyProjectId(project.id);
    setError(null);
    try {
      await updateProject(project.id, { status: project.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE" });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The project couldn't be updated.");
    } finally {
      setBusyProjectId(null);
    }
  }

  async function importBrowserData() {
    if (!legacyData || importBusy) return;
    setImportBusy(true);
    setImportError(null);
    setImportMessage(null);
    try {
      const result = await importLocalWorkspaceData(workspaceSlug, legacyData);
      setImportMessage(result.alreadyImported
        ? "This browser's project data has already been imported."
        : `Imported ${result.projectsImported} projects and ${result.tasksImported} tasks. ${result.unassignedTasks} legacy assignments need to be reassigned to workspace members.`);
      setLegacyData(null);
      await load();
    } catch (caught) {
      setImportError(caught instanceof Error ? caught.message : "The local project data couldn't be imported.");
    } finally {
      setImportBusy(false);
    }
  }

  return (
    <div className="min-w-0">
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Plan work, keep ownership clear and move engineering projects forward."
        actions={canCreateProject ? <button type="button" onClick={() => setDialogOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground shadow-sm transition hover:bg-action-hover active:bg-action-active"><Plus size={16} /> New project</button> : undefined}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <SummaryCard icon={FolderKanban} label="Active projects" value={String(activeProjects.length)} detail="In this workspace" />
        <SummaryCard icon={ListTodo} label="Open tasks" value={String(openTasks)} detail="Across active projects" />
        <SummaryCard icon={CheckCircle2} label="Completed tasks" value={String(completedTasks)} detail="Across active projects" />
      </div>

      {legacyData && !workspaceData?.migration.imported && (
        <section className="mb-5 flex flex-col gap-3 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary"><UploadCloud size={17} /></span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-text-primary">Import projects from this browser</h2>
              <p className="mt-1 text-xs leading-5 text-text-secondary">We found {legacyData.projects.length} projects and {legacyData.tasks.length} tasks saved in this browser. Import them into {workspaceData?.workspace.name ?? "this workspace"} so your team can share them.</p>
            </div>
          </div>
          {canImportLocalData ? (
            <button type="button" onClick={() => void importBrowserData()} disabled={importBusy} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover disabled:opacity-50">
              {importBusy ? "Importing…" : "Import local data"}
            </button>
          ) : (
            <p className="text-xs text-text-muted">Ask a workspace owner or admin to import this browser data.</p>
          )}
        </section>
      )}
      {importMessage && <p role="status" className="mb-4 rounded-control border border-success-bg bg-success-bg px-3 py-2.5 text-sm text-success-fg">{importMessage}</p>}
      {importError && <p role="alert" className="mb-4 rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{importError}</p>}
      {error && <p role="alert" className="mb-4 rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-10 w-full max-w-md items-center gap-2 rounded-control border border-border bg-surface px-3 text-text-muted focus-within:border-primary">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects…" className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted" />
        </label>
        <button type="button" onClick={() => setShowArchived((value) => !value)} aria-pressed={showArchived} className={`inline-flex h-10 items-center justify-center gap-2 rounded-control border px-3 text-sm font-medium transition ${showArchived ? "border-primary bg-primary-subtle text-primary" : "border-border bg-surface text-text-secondary hover:bg-surface-subtle"}`}>
          <SlidersHorizontal size={15} /> {showArchived ? "Showing archived" : "Active projects"}
        </button>
      </div>

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-52 rounded-card border border-border bg-surface" />)}</div>
      ) : projects.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary"><FolderKanban size={22} /></span>
          <h2 className="mt-4 text-base font-semibold text-text-primary">{query ? "No matching projects" : showArchived ? "No archived projects" : "Your next project starts here"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">{query ? "Try a different search term." : showArchived ? "Archived projects will appear here." : "Create a project to organize tasks, documentation and team progress."}</p>
          {!query && !showArchived && canCreateProject && <button type="button" onClick={() => setDialogOpen(true)} className="mt-5 inline-flex items-center gap-2 rounded-control bg-action px-4 py-2.5 text-sm font-semibold text-action-foreground hover:bg-action-hover"><Plus size={16} /> Create project</button>}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article key={project.id} className="group flex min-h-[238px] min-w-0 flex-col rounded-card border border-border bg-surface p-5 shadow-panel transition hover:-translate-y-0.5 hover:border-border-strong">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary"><FolderKanban size={18} /></span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${project.status === "ACTIVE" ? "bg-success-bg text-success-fg" : "bg-surface-subtle text-text-secondary"}`}>{project.status === "ACTIVE" ? "Active" : "Archived"}</span>
              </div>
              <Link href={`/w/${workspaceSlug}/projects/${project.id}`} className="mt-4 block rounded-sm focus-visible:outline-none">
                <h2 className="text-base font-semibold text-text-primary group-hover:text-primary">{project.name}</h2>
                <p className="mt-1 min-h-10 text-sm leading-5 text-text-secondary">{project.description || "No project description yet."}</p>
              </Link>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${project.progress}%` }} /></div>
                <span className="text-xs tabular-nums text-text-secondary">{project.progress}%</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <span className="text-xs text-text-muted">{project.completedTaskCount} / {project.taskCount} tasks complete</span>
                {(workspaceData?.workspace.role === "OWNER" || workspaceData?.workspace.role === "ADMIN") && <button type="button" disabled={busyProjectId === project.id} onClick={() => void toggleArchive(project)} className="text-xs font-medium text-text-muted hover:text-text-primary disabled:opacity-50">
                  {busyProjectId === project.id ? "Saving…" : project.status === "ACTIVE" ? "Archive" : "Restore"}
                </button>}
              </div>
            </article>
          ))}
        </div>
      )}

      <ProjectDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreate={createProject} />
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail }: { icon: LucideIcon; label: string; value: string; detail: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between"><span className="text-sm text-text-secondary">{label}</span><span className="flex size-8 items-center justify-center rounded-lg bg-primary-subtle text-primary"><Icon size={16} /></span></div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{detail}</p>
    </div>
  );
}
