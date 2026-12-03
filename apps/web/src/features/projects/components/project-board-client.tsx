"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Columns3, Filter, Flag, MoreHorizontal, Plus, Search, UserRound } from "lucide-react";
import { useDemoWorkspaceData } from "../demo-storage";
import { DEMO_ASSIGNEES, TASK_PRIORITIES, TASK_STATUSES, getAssignee, type DemoTask, type TaskInput, type TaskStatus } from "../types";
import { TaskDialog } from "./task-dialog";

type Props = { workspaceSlug: string; projectId: string };

const priorityStyles: Record<DemoTask["priority"], string> = {
  LOW: "bg-surface-subtle text-text-muted",
  MEDIUM: "bg-info-bg text-info-fg",
  HIGH: "bg-warning-bg text-warning-fg",
  URGENT: "bg-danger-bg text-danger-fg",
};

function newId() {
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatDate(value: string | null) {
  if (!value) return null;
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ProjectBoardClient({ workspaceSlug, projectId }: Props) {
  const { data, setData, ready, storageStatus } = useDemoWorkspaceData();
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<DemoTask | null>(null);
  const project = data.projects.find((item) => item.id === projectId && item.workspaceSlug === workspaceSlug);

  const projectTasks = useMemo(() => data.tasks.filter((task) => task.projectId === projectId), [data.tasks, projectId]);
  const visibleTasks = useMemo(() => projectTasks.filter((task) => {
    const matchesQuery = `${task.title} ${task.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesPriority = priorityFilter === "ALL" || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === "ALL" || task.assigneeId === assigneeFilter;
    return matchesQuery && matchesPriority && matchesAssignee;
  }), [projectTasks, query, priorityFilter, assigneeFilter]);

  function openCreateTask(defaultStatus: TaskStatus = "TODO") {
    setEditingTask(null);
    setCreateDefaultStatus(defaultStatus);
    setDialogOpen(true);
  }

  const [createDefaultStatus, setCreateDefaultStatus] = useState<TaskStatus>("TODO");

  function saveTask(values: TaskInput) {
    const now = new Date().toISOString();
    if (editingTask) {
      setData((current) => ({ ...current, tasks: current.tasks.map((task) => task.id === editingTask.id ? { ...task, ...values, updatedAt: now } : task) }));
      return;
    }
    const position = Math.max(0, ...data.tasks.filter((task) => task.projectId === projectId && task.status === values.status).map((task) => task.position)) + 1;
    const task: DemoTask = { id: newId(), projectId, ...values, status: values.status || createDefaultStatus, position, createdAt: now, updatedAt: now };
    setData((current) => ({ ...current, tasks: [...current.tasks, task] }));
  }

  function deleteTask(taskId: string) {
    setData((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== taskId) }));
  }

  function moveTask(taskId: string, status: TaskStatus) {
    setData((current) => {
      const moving = current.tasks.find((task) => task.id === taskId && task.projectId === projectId);
      if (!moving || moving.status === status) return current;
      const position = Math.max(0, ...current.tasks.filter((task) => task.projectId === projectId && task.status === status).map((task) => task.position)) + 1;
      return { ...current, tasks: current.tasks.map((task) => task.id === taskId ? { ...task, status, position, updatedAt: new Date().toISOString() } : task) };
    });
  }

  function handleColumnDrop(event: React.DragEvent<HTMLDivElement>, status: TaskStatus) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain");
    if (taskId) moveTask(taskId, status);
  }

  if (!ready) return (
    <div className="min-w-0 space-y-5">
      <div className="h-24 animate-pulse rounded-card bg-surface" />
      <div className="-mx-3 overflow-x-auto px-3 pb-3 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1088px] grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((item) => <div key={item} className="h-96 animate-pulse rounded-card bg-surface" />)}
        </div>
      </div>
    </div>
  );

  if (!project) return <div className="rounded-card border border-border bg-surface px-6 py-16 text-center"><h1 className="text-lg font-semibold text-text-primary">Project not found</h1><p className="mt-2 text-sm text-text-secondary">This project may have been removed or does not belong to this workspace.</p><Link href={`/w/${workspaceSlug}/projects`} className="mt-5 inline-flex text-sm font-semibold text-primary hover:underline">Back to projects</Link></div>;

  const completed = projectTasks.filter((task) => task.status === "DONE").length;

  return (
    <div className="min-w-0">
      <Link href={`/w/${workspaceSlug}/projects/${projectId}`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"><ArrowLeft size={15} /> Project overview</Link>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0"><p className="mb-2 text-sm font-medium text-primary">Project board</p><h1 className="break-words text-2xl font-semibold tracking-tight text-text-primary sm:text-[28px]">{project.name}</h1><p className="mt-1.5 max-w-2xl text-sm text-text-secondary">{project.description}</p><p className="mt-3 text-xs text-text-muted">{projectTasks.length} tasks · {completed} completed</p></div>
        <button type="button" onClick={() => openCreateTask()} className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover sm:w-auto"><Plus size={16} /> New task</button>
      </div>

      <div className="mt-6 flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-control border border-border bg-surface px-3 text-text-muted focus-within:border-primary"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks…" className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"/></label>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <label className="flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-text-secondary"><Filter size={14}/><select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className="max-w-[125px] bg-transparent outline-none"><option value="ALL">All priorities</option>{TASK_PRIORITIES.map((priority) => <option key={priority.value} value={priority.value}>{priority.label}</option>)}</select></label>
          <label className="flex h-10 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-text-secondary"><UserRound size={14}/><select aria-label="Filter by assignee" value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="max-w-[145px] bg-transparent outline-none"><option value="ALL">All assignees</option>{DEMO_ASSIGNEES.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
          {(query || priorityFilter !== "ALL" || assigneeFilter !== "ALL") && <button type="button" onClick={() => { setQuery(""); setPriorityFilter("ALL"); setAssigneeFilter("ALL"); }} className="h-10 rounded-control px-2 text-xs font-medium text-text-muted hover:text-primary">Clear filters</button>}
        </div>
      </div>

      <p className="mt-3 text-[11px] text-text-muted sm:hidden">Swipe horizontally to view all four workflow columns.</p>
      <div className="-mx-3 mt-5 overflow-x-auto overscroll-x-contain px-3 pb-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1088px] grid-cols-4 gap-3">
        {TASK_STATUSES.map((status) => {
          const tasks = visibleTasks.filter((task) => task.status === status.value).sort((a, b) => a.position - b.position);
          return (
            <section key={status.value} onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleColumnDrop(event, status.value)} className="flex min-h-[390px] min-w-0 snap-start flex-col rounded-card border border-border bg-surface-subtle/65 p-2.5 sm:p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-3 pt-1">
                <div className="flex min-w-0 items-center gap-2"><span className={`size-2 rounded-full ${status.value === "TODO" ? "bg-text-muted" : status.value === "IN_PROGRESS" ? "bg-primary" : status.value === "IN_REVIEW" ? "bg-warning-fg" : "bg-success-fg"}`} /><h2 className="truncate text-sm font-semibold text-text-primary">{status.label}</h2><span className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-text-muted">{tasks.length}</span></div>
                <button type="button" aria-label={`Add task to ${status.label}`} onClick={() => openCreateTask(status.value)} className="flex size-7 shrink-0 items-center justify-center rounded-control text-text-muted hover:bg-surface hover:text-primary"><Plus size={16}/></button>
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {tasks.map((task) => <TaskCard key={task.id} task={task} onEdit={() => { setEditingTask(task); setDialogOpen(true); }} />)}
                {tasks.length === 0 && <div className="flex min-h-28 flex-1 items-center justify-center rounded-control border border-dashed border-border bg-surface/60 px-3 text-center text-xs text-text-muted">Drop a task here or add one</div>}
              </div>
              <button type="button" onClick={() => openCreateTask(status.value)} className="mt-2 inline-flex h-9 items-center justify-center gap-1.5 rounded-control text-xs font-medium text-text-muted transition hover:bg-surface hover:text-primary"><Plus size={14}/> Add task</button>
            </section>
          );
        })}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 rounded-control border border-border bg-surface px-3 py-2.5 text-xs leading-5 text-text-muted sm:flex-row sm:items-start">
        <Columns3 size={15} className="mt-0.5 shrink-0" />
        <p className="min-w-0 flex-1">Drag a task card into another column to change its status. On touch devices, open a task and change its status in the editor. Demo changes are stored locally in this browser.</p>
        <span aria-live="polite" className={storageStatus === "unavailable" ? "font-medium text-danger-fg" : "shrink-0 text-text-muted"}>
          {!ready ? "Loading…" : storageStatus === "saved" ? "Saved on this device" : "Saving unavailable"}
        </span>
      </div>
      <TaskDialog open={dialogOpen} task={editingTask} defaultStatus={createDefaultStatus} onClose={() => setDialogOpen(false)} onSave={saveTask} onDelete={deleteTask}/>
    </div>
  );
}

function TaskCard({ task, onEdit }: { task: DemoTask; onEdit: () => void }) {
  const assignee = getAssignee(task.assigneeId);
  const dueDate = formatDate(task.dueDate);
  return (
    <article draggable onDragStart={(event) => { event.dataTransfer.setData("text/plain", task.id); event.dataTransfer.effectAllowed = "move"; }} className="group min-w-0 cursor-grab overflow-hidden rounded-card border border-border bg-surface p-3.5 shadow-sm transition hover:border-border-strong hover:shadow-panel active:cursor-grabbing">
      <div className="flex items-start justify-between gap-2">
        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${priorityStyles[task.priority]}`}><Flag size={11}/>{task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}</span>
        <button type="button" aria-label={`Edit ${task.title}`} onClick={onEdit} className="flex size-7 items-center justify-center rounded-control text-text-muted opacity-100 transition hover:bg-surface-subtle hover:text-primary sm:opacity-0 sm:group-hover:opacity-100"><MoreHorizontal size={17}/></button>
      </div>
      <button type="button" onClick={onEdit} className="mt-2 block w-full text-left"><h3 className="break-words text-sm font-semibold leading-5 text-text-primary">{task.title}</h3>{task.description && <p className="mt-1 line-clamp-2 break-words text-xs leading-5 text-text-secondary">{task.description}</p>}</button>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {assignee ? <span title={assignee.name} className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${assignee.color}`}>{assignee.initials}</span> : <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-text-muted"><UserRound size={12}/></span>}
          <span className="truncate text-[10px] text-text-muted">{assignee?.name.split(" ")[0] ?? "Unassigned"}</span>
        </div>
        {dueDate && <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-text-muted"><CalendarDays size={11}/>{dueDate}</span>}
      </div>
    </article>
  );
}
