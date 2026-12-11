"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock3, Columns3, ListTodo, type LucideIcon } from "lucide-react";
import { TASK_STATUSES } from "../types";
import { getProject, listProjectTasks, type ApiProject, type ApiTask } from "../project-api";

type Props = { workspaceSlug: string; projectId: string };

export function ProjectOverviewClient({ workspaceSlug, projectId }: Props) {
  const [project, setProject] = useState<ApiProject | null>(null);
  const [tasks, setTasks] = useState<ApiTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectResult, taskResult] = await Promise.all([getProject(projectId), listProjectTasks(projectId)]);
      if (projectResult.workspaceSlug !== workspaceSlug) throw new Error("This project doesn't belong to the selected workspace.");
      setProject(projectResult);
      setTasks(taskResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Project details couldn't be loaded.");
      setProject(null);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [projectId, workspaceSlug]);

  useEffect(() => { void load(); }, [load]);

  const progress = useMemo(() => tasks.length ? Math.round((tasks.filter((task) => task.status === "DONE").length / tasks.length) * 100) : 0, [tasks]);
  const counts = TASK_STATUSES.map((status) => ({ ...status, count: tasks.filter((task) => task.status === status.value).length }));
  const upcoming = [...tasks].filter((task) => task.status !== "DONE" && task.dueDate).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? "")).slice(0, 4);
  const recent = [...tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  if (loading) return <div className="h-72 rounded-card border border-border bg-surface" aria-label="Loading project" />;
  if (error || !project) {
    return (
      <div className="rounded-card border border-border bg-surface px-6 py-16 text-center">
        <h1 className="text-lg font-semibold text-text-primary">Project unavailable</h1>
        <p className="mt-2 text-sm text-text-secondary">{error || "This project may have been removed or you may not have access to it."}</p>
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" onClick={() => void load()} className="text-sm font-semibold text-primary hover:underline">Try again</button>
          <Link href={`/w/${workspaceSlug}/projects`} className="text-sm font-semibold text-primary hover:underline">Back to projects</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <Link href={`/w/${workspaceSlug}/projects`} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"><ArrowLeft size={15} /> All projects</Link>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-medium text-primary">Project overview</p>
          <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-[28px]">{project.name}</h1><span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${project.status === "ACTIVE" ? "bg-success-bg text-success-fg" : "bg-surface-subtle text-text-secondary"}`}>{project.status === "ACTIVE" ? "Active" : "Archived"}</span></div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{project.description || "No project description yet."}</p>
        </div>
        <Link href={`/w/${workspaceSlug}/projects/${projectId}/board`} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"><Columns3 size={16} /> Open task board <ArrowUpRight size={15} /></Link>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={ListTodo} label="Total tasks" value={String(tasks.length)} />
        <Metric icon={Clock3} label="In progress" value={String(tasks.filter((task) => task.status === "IN_PROGRESS").length)} />
        <Metric icon={CheckCircle2} label="Completed" value={String(tasks.filter((task) => task.status === "DONE").length)} />
        <Metric icon={Columns3} label="Completion" value={`${progress}%`} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-card border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-text-primary">Task distribution</h2><span className="text-xs text-text-muted">{tasks.length} total</span></div>
          <div className="mt-5 space-y-4">
            {counts.map((item) => <div key={item.value}><div className="mb-1.5 flex items-center justify-between text-sm"><span className="text-text-secondary">{item.label}</span><span className="font-medium tabular-nums text-text-primary">{item.count}</span></div><div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className={`h-full rounded-full ${item.value === "DONE" ? "bg-success-fg" : item.value === "IN_REVIEW" ? "bg-warning-fg" : "bg-primary"}`} style={{ width: `${tasks.length ? item.count / tasks.length * 100 : 0}%` }} /></div></div>)}
          </div>
          <div className="mt-6 border-t border-border pt-4"><div className="flex items-center justify-between"><span className="text-sm font-medium text-text-primary">Overall completion</span><span className="text-sm font-semibold text-primary">{progress}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} /></div></div>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-text-primary">Upcoming deadlines</h2><Link href={`/w/${workspaceSlug}/projects/${projectId}/board`} className="text-xs font-semibold text-primary hover:underline">View board</Link></div>
          {upcoming.length ? <div className="mt-3 divide-y divide-border">{upcoming.map((task) => <div key={task.id} className="flex items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-text-primary">{task.title}</p><p className="mt-1 text-xs text-text-muted">{task.assignee?.name ?? "Unassigned"}</p></div><time className="shrink-0 text-xs tabular-nums text-text-secondary">{new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time></div>)}</div> : <p className="py-8 text-center text-sm text-text-muted">No upcoming deadlines.</p>}
        </section>
      </div>

      <section className="mt-6 rounded-card border border-border bg-surface p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-text-primary">Recently updated tasks</h2><Link href={`/w/${workspaceSlug}/projects/${projectId}/board`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Open task board <ArrowUpRight size={13} /></Link></div>
        {recent.length ? <div className="mt-3 divide-y divide-border">{recent.map((task) => { const status = TASK_STATUSES.find((item) => item.value === task.status); return <div key={task.id} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-text-primary">{task.title}</p><p className="mt-1 text-xs text-text-muted">{task.assignee?.name ?? "Unassigned"}</p></div><span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-medium text-text-secondary">{status?.label}</span></div>; })}</div> : <p className="py-8 text-center text-sm text-text-muted">No tasks in this project yet.</p>}
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return <div className="rounded-card border border-border bg-surface p-4 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm text-text-secondary">{label}</span><span className="flex size-8 items-center justify-center rounded-lg bg-primary-subtle text-primary"><Icon size={16} /></span></div><p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">{value}</p></div>;
}
