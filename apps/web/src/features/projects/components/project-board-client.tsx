"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import { ArrowLeft, CalendarDays, Columns3, Filter, Flag, MoreHorizontal, Plus, Search, UserRound } from "lucide-react";
import { TASK_PRIORITIES, TASK_STATUSES, type TaskInput, type TaskStatus } from "../types";
import { createProjectTask, deleteProjectTask, getProject, listProjectTasks, listWorkspaceMembers, updateProjectTask, type ApiProject, type ApiTask, type WorkspaceMember } from "../project-api";
import { TaskDialog } from "./task-dialog";

type Props = { workspaceSlug: string; projectId: string };

const priorityStyles: Record<ApiTask["priority"], string> = {
  LOW: "bg-surface-subtle text-text-muted",
  MEDIUM: "bg-info-bg text-info-fg",
  HIGH: "bg-warning-bg text-warning-fg",
  URGENT: "bg-danger-bg text-danger-fg",
};

function formatDate(value: string | null) {
  if (!value) return null;
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function ProjectBoardClient({ workspaceSlug, projectId }: Props) {
  const [project, setProject] = useState<ApiProject | null>(null);
  const [tasks, setTasks] = useState<ApiTask[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ApiTask | null>(null);
  const [createDefaultStatus, setCreateDefaultStatus] = useState<TaskStatus>("TODO");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectResult, taskResult, memberResult] = await Promise.all([
        getProject(projectId),
        listProjectTasks(projectId),
        listWorkspaceMembers(workspaceSlug),
      ]);
      if (projectResult.workspaceSlug !== workspaceSlug) throw new Error("This project doesn't belong to the selected workspace.");
      setProject(projectResult);
      setTasks(taskResult);
      setMembers(memberResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The task board couldn't be loaded.");
      setProject(null);
    } finally {
      setLoading(false);
    }
  }, [projectId, workspaceSlug]);

  useEffect(() => { void load(); }, [load]);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesQuery = `${task.title} ${task.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesPriority = priorityFilter === "ALL" || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === "ALL" || task.assigneeId === assigneeFilter;
    return matchesQuery && matchesPriority && matchesAssignee;
  }), [tasks, query, priorityFilter, assigneeFilter]);

  function openCreateTask(defaultStatus: TaskStatus = "TODO") {
    setEditingTask(null);
    setCreateDefaultStatus(defaultStatus);
    setDialogOpen(true);
  }

  async function saveTask(values: TaskInput) {
    setBusy(true);
    setError(null);
    try {
      if (editingTask) await updateProjectTask(editingTask.id, values);
      else await createProjectTask(projectId, { ...values, status: values.status || createDefaultStatus });
      await load();
    } catch (caught) {
      throw caught instanceof Error ? caught : new Error("The task couldn't be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function removeTask(taskId: string) {
    setBusy(true);
    setError(null);
    try {
      await deleteProjectTask(taskId);
      await load();
    } catch (caught) {
      throw caught instanceof Error ? caught : new Error("The task couldn't be deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function moveTask(taskId: string, status: TaskStatus) {
    const moving = tasks.find((task) => task.id === taskId);
    if (!moving || moving.status === status || busy) return;
    setBusy(true);
    setError(null);
    try {
      const destinationTasks = tasks.filter((task) => task.status === status);
      const position = Math.max(0, ...destinationTasks.map((task) => task.position)) + 1;
      await updateProjectTask(taskId, { status, position });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The task couldn't be moved.");
    } finally {
      setBusy(false);
    }
  }

  function handleColumnDrop(event: DragEvent<HTMLElement>, status: TaskStatus) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain");
    if (taskId) void moveTask(taskId, status);
  }

  if (loading) return <div className="space-y-5"><div className="h-24 rounded-card bg-surface" /><div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-96 rounded-card bg-surface" />)}</div></div>;

  if (!project) return (
    <div className="rounded-card border border-border bg-surface px-6 py-16 text-center">
      <h1 className="text-lg font-semibold text-text-primary">Project unavailable</h1>
      <p className="mt-2 text-sm text-text-secondary">{error || "This project may have been removed or you may not have access to it."}</p>
      <div className="mt-5 flex justify-center gap-3"><button type="button" onClick={() => void load()} className="text-sm font-semibold text-primary hover:underline">Try again</button><Link href={`/w/${workspaceSlug}/projects`} className="text-sm font-semibold text-primary hover:underline">Back to projects</Link></div>
    </div>
  );

  const completed = tasks.filter((task) => task.status === "DONE").length;
  const isArchived = project.status === "ARCHIVED";
  const canWrite = project.currentUserRole !== "VIEWER";

  return (
    <div className="min-w-0">
      <Link href={`/w/${workspaceSlug}/projects/${projectId}`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"><ArrowLeft size={15} /> Project overview</Link>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0"><p className="mb-2 text-sm font-medium text-primary">Project board</p><div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-[28px]">{project.name}</h1>{isArchived && <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-medium text-text-secondary">Archived</span>}</div><p className="mt-1.5 max-w-2xl text-sm text-text-secondary">{project.description}</p><p className="mt-3 text-xs text-text-muted">{tasks.length} tasks · {completed} completed</p></div>
        {canWrite && <button type="button" disabled={isArchived || busy} onClick={() => openCreateTask()} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"><Plus size={16} /> New task</button>}
      </div>

      {error && <p role="alert" className="mt-4 rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}
      {isArchived && <p className="mt-4 rounded-control border border-warning-bg bg-warning-bg px-3 py-2.5 text-sm text-warning-fg">This project is archived. Restore it to make changes to its tasks.</p>}

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-control border border-border bg-surface px-3 text-text-muted focus-within:border-primary"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks…" className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted" /></label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-text-secondary"><Filter size={14}/><select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className="max-w-[125px] bg-transparent outline-none"><option value="ALL">All priorities</option>{TASK_PRIORITIES.map((priority) => <option key={priority.value} value={priority.value}>{priority.label}</option>)}</select></label>
          <label className="flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-text-secondary"><UserRound size={14}/><select aria-label="Filter by assignee" value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="max-w-[145px] bg-transparent outline-none"><option value="ALL">All assignees</option>{members.map((member) => <option key={member.user.id} value={member.user.id}>{member.user.name}</option>)}</select></label>
          {(query || priorityFilter !== "ALL" || assigneeFilter !== "ALL") && <button type="button" onClick={() => { setQuery(""); setPriorityFilter("ALL"); setAssigneeFilter("ALL"); }} className="h-10 rounded-control px-2 text-xs font-medium text-text-muted hover:text-primary">Clear filters</button>}
        </div>
      </div>

      <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-4">
        {TASK_STATUSES.map((status) => {
          const columnTasks = visibleTasks.filter((task) => task.status === status.value).sort((a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt));
          return (
            <section key={status.value} onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleColumnDrop(event, status.value)} className="flex min-h-[390px] min-w-0 flex-col rounded-card border border-border bg-surface-subtle/65 p-2.5 sm:p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-3 pt-1">
                <div className="flex min-w-0 items-center gap-2"><span className={`size-2 rounded-full ${status.value === "TODO" ? "bg-text-muted" : status.value === "IN_PROGRESS" ? "bg-primary" : status.value === "IN_REVIEW" ? "bg-warning-fg" : "bg-success-fg"}`} /><h2 className="truncate text-sm font-semibold text-text-primary">{status.label}</h2><span className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-text-muted">{columnTasks.length}</span></div>
                {canWrite && <button type="button" disabled={isArchived || busy} aria-label={`Add task to ${status.label}`} onClick={() => openCreateTask(status.value)} className="flex size-7 shrink-0 items-center justify-center rounded-control text-text-muted hover:bg-surface hover:text-primary disabled:opacity-50"><Plus size={16}/></button>}
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {columnTasks.map((task) => <TaskCard key={task.id} task={task} canEdit={canWrite && !isArchived} onEdit={() => { setEditingTask(task); setDialogOpen(true); }} />)}
                {columnTasks.length === 0 && <div className="flex min-h-28 flex-1 items-center justify-center rounded-control border border-dashed border-border bg-surface/60 px-3 text-center text-xs text-text-muted">Drop a task here or add one</div>}
              </div>
              {canWrite && <button type="button" disabled={isArchived || busy} onClick={() => openCreateTask(status.value)} className="mt-2 inline-flex h-9 items-center justify-center gap-1.5 rounded-control text-xs font-medium text-text-muted transition hover:bg-surface hover:text-primary disabled:opacity-50"><Plus size={14}/> Add task</button>}
            </section>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-control border border-border bg-surface px-3 py-2.5 text-xs leading-5 text-text-muted"><Columns3 size={15} className="mt-0.5 shrink-0"/><p>Drag a task card into another column to change its status. On touch devices, open a task and change its status in the editor. Changes are saved to the workspace.</p></div>
      {canWrite && <TaskDialog
        open={dialogOpen}
        task={editingTask}
        defaultStatus={createDefaultStatus}
        assignees={members}
        onClose={() => setDialogOpen(false)}
        onSave={saveTask}
        onDelete={removeTask}
      />}
    </div>
  );
}

function TaskCard({ task, onEdit, canEdit }: { task: ApiTask; onEdit: () => void; canEdit: boolean }) {
  const dueDate = formatDate(task.dueDate);
  const assigneeName = task.assignee?.name ?? null;
  return (
    <article draggable={canEdit} onDragStart={(event) => { if (!canEdit) return; event.dataTransfer.setData("text/plain", task.id); event.dataTransfer.effectAllowed = "move"; }} className={`group rounded-card ${canEdit ? "cursor-grab active:cursor-grabbing" : "cursor-default"} border border-border bg-surface p-3.5 shadow-sm transition hover:border-border-strong hover:shadow-panel`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${priorityStyles[task.priority]}`}><Flag size={11}/>{task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}</span>
        {canEdit && <button type="button" aria-label={`Edit ${task.title}`} onClick={onEdit} className="flex size-7 items-center justify-center rounded-control text-text-muted opacity-100 transition hover:bg-surface-subtle hover:text-primary sm:opacity-0 sm:group-hover:opacity-100"><MoreHorizontal size={17}/></button>}
      </div>
      <button type="button" onClick={canEdit ? onEdit : undefined} className={`mt-2 block w-full text-left ${canEdit ? "cursor-pointer" : "cursor-default"}`}><h3 className="text-sm font-semibold leading-5 text-text-primary">{task.title}</h3>{task.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-text-secondary">{task.description}</p>}</button>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {assigneeName ? <span title={assigneeName} className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-[9px] font-semibold text-primary">{initials(assigneeName)}</span> : <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-text-muted"><UserRound size={12}/></span>}
          <span className="truncate text-[10px] text-text-muted">{assigneeName?.split(" ")[0] ?? "Unassigned"}</span>
        </div>
        {dueDate && <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-text-muted"><CalendarDays size={11}/>{dueDate}</span>}
      </div>
    </article>
  );
}
