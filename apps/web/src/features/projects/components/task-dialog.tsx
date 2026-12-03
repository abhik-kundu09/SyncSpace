"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import { DEMO_ASSIGNEES, TASK_PRIORITIES, TASK_STATUSES, type DemoTask, type TaskInput, type TaskStatus } from "../types";

type TaskDialogProps = {
  open: boolean;
  task: DemoTask | null;
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSave: (values: TaskInput) => void;
  onDelete?: (taskId: string) => void;
};

const emptyValues: TaskInput = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  assigneeId: null,
  dueDate: null,
};

export function TaskDialog({ open, task, defaultStatus = "TODO", onClose, onSave, onDelete }: TaskDialogProps) {
  const [values, setValues] = useState<TaskInput>(emptyValues);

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
  }, [open, task, defaultStatus]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function update<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = values.title.trim();
    if (!title) return;
    onSave({ ...values, title, description: values.description.trim(), dueDate: values.dueDate || null });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#101816]/45 px-3 py-4 backdrop-blur-[2px] sm:items-center sm:px-4 sm:py-8" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="task-dialog-title" className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-dialog border border-border bg-surface p-4 shadow-popover sm:max-h-[calc(100dvh-4rem)] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="task-dialog-title" className="text-lg font-semibold text-text-primary">{task ? "Edit task" : "Create a task"}</h2>
            <p className="mt-1 text-sm text-text-secondary">Add the details your team needs to get started.</p>
          </div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="flex size-8 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Task title <span className="text-danger-fg">*</span></span>
            <input autoFocus required maxLength={120} value={values.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Implement workspace invitations" className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Description</span>
            <textarea rows={3} maxLength={1200} value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="Add context, acceptance criteria or implementation notes…" className="w-full resize-y rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary" />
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
                {DEMO_ASSIGNEES.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-primary">Due date</span>
              <input type="date" value={values.dueDate ?? ""} onChange={(event) => update("dueDate", event.target.value || null)} className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-primary" />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>{task && onDelete && <button type="button" onClick={() => { onDelete(task.id); onClose(); }} className="inline-flex items-center gap-2 rounded-control px-2 py-2 text-sm font-medium text-danger-fg hover:bg-danger-bg"><Trash2 size={15} /> Delete task</button>}</div>
            <div className="flex w-full gap-2 sm:w-auto">
              <button type="button" onClick={onClose} className="flex-1 rounded-control border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-subtle sm:flex-none">Cancel</button>
              <button type="submit" disabled={!values.title.trim()} className="flex-1 rounded-control bg-action px-4 py-2 text-sm font-semibold text-action-foreground hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none">{task ? "Save changes" : "Create task"}</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
