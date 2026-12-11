"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Trash2, X } from "lucide-react";
import { TASK_PRIORITIES, TASK_STATUSES, type TaskInput, type TaskStatus } from "../types";
import type { ApiTask, WorkspaceMember } from "../project-api";

type TaskDialogProps = {
  open: boolean;
  task: ApiTask | null;
  defaultStatus?: TaskStatus;
  assignees: WorkspaceMember[];
  onClose: () => void;
  onSave: (values: TaskInput) => Promise<void>;
  onDelete?: (taskId: string) => Promise<void>;
};

const emptyValues: TaskInput = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  assigneeId: null,
  dueDate: null,
};

export function TaskDialog({ open, task, defaultStatus = "TODO", assignees, onClose, onSave, onDelete }: TaskDialogProps) {
  const [values, setValues] = useState<TaskInput>(emptyValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setValues(task ? {
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
    } : { ...emptyValues, status: defaultStatus });
    setError(null);
    setSaving(false);
  }, [open, task, defaultStatus]);

  useEffect(() => {
    if (!open || saving) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, saving]);

  if (!open) return null;

  function update<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({ ...values, title, description: values.description.trim(), dueDate: values.dueDate || null });
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The task couldn't be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!task || !onDelete || saving) return;
    const confirmed = window.confirm(`Delete “${task.title}”? This action cannot be undone.`);
    if (!confirmed) return;
    setSaving(true);
    setError(null);
    try {
      await onDelete(task.id);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The task couldn't be deleted. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#101816]/45 px-4 py-8 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="task-dialog-title" className="my-auto w-full max-w-xl rounded-dialog border border-border bg-surface p-5 shadow-popover sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="task-dialog-title" className="text-lg font-semibold text-text-primary">{task ? "Edit task" : "Create a task"}</h2>
            <p className="mt-1 text-sm text-text-secondary">Keep the next piece of work clear and actionable.</p>
          </div>
          <button type="button" aria-label="Close dialog" disabled={saving} onClick={onClose} className="flex size-8 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle disabled:opacity-50"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Task title <span className="text-danger-fg">*</span></span>
            <input autoFocus required maxLength={180} value={values.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Implement workspace invitations" className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Description</span>
            <textarea rows={3} maxLength={5000} value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="Add context, acceptance criteria or implementation notes…" className="w-full resize-y rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary" />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-primary">Status</span>
              <select value={values.status} onChange={(event) => update("status", event.target.value as TaskInput["status"])} className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-primary">
                {TASK_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-primary">Priority</span>
              <select value={values.priority} onChange={(event) => update("priority", event.target.value as TaskInput["priority"])} className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-primary">
                {TASK_PRIORITIES.map((priority) => <option key={priority.value} value={priority.value}>{priority.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-primary">Assignee</span>
              <select value={values.assigneeId ?? ""} onChange={(event) => update("assigneeId", event.target.value || null)} className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-primary">
                <option value="">Unassigned</option>
                {assignees.map((member) => <option key={member.user.id} value={member.user.id}>{member.user.name}</option>)}
              </select>
              <span className="mt-1 block text-[11px] text-text-muted">Only members of this workspace can be assigned.</span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-primary">Due date</span>
              <input type="date" value={values.dueDate ?? ""} onChange={(event) => update("dueDate", event.target.value || null)} className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-primary" />
            </label>
          </div>

          {error && <p role="alert" className="rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div>{task && onDelete && <button type="button" disabled={saving} onClick={() => void handleDelete()} className="inline-flex items-center gap-2 rounded-control px-2 py-2 text-sm font-medium text-danger-fg hover:bg-danger-bg disabled:opacity-50"><Trash2 size={15} /> Delete task</button>}</div>
            <div className="flex gap-2">
              <button type="button" disabled={saving} onClick={onClose} className="rounded-control border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-subtle disabled:opacity-50">Cancel</button>
              <button type="submit" disabled={!values.title.trim() || saving} className="inline-flex items-center gap-2 rounded-control bg-action px-4 py-2 text-sm font-semibold text-action-foreground hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50">
                {saving && <LoaderCircle size={14} className="animate-spin" />}
                {saving ? "Saving…" : task ? "Save changes" : "Create task"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
