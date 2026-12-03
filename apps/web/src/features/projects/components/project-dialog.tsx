"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";

type ProjectDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreate: (values: { name: string; description: string }) => void;
};

export function ProjectDialog({ open, onClose, onCreate }: ProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onCreate({ name: trimmedName, description: description.trim() });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#101816]/45 px-3 py-4 backdrop-blur-[2px] sm:items-center sm:px-4 sm:py-8" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="create-project-title" className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-dialog border border-border bg-surface p-4 shadow-popover sm:max-h-[calc(100dvh-4rem)] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="create-project-title" className="text-lg font-semibold text-text-primary">Create a project</h2>
            <p className="mt-1 text-sm text-text-secondary">Add a name and a short description for this project.</p>
          </div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="flex size-8 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Project name <span className="text-danger-fg">*</span></span>
            <input autoFocus required maxLength={70} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Developer Portal" className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Description</span>
            <textarea rows={3} maxLength={240} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is your team building?" className="w-full resize-none rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary" />
          </label>
          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="w-full rounded-control border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-subtle sm:w-auto">Cancel</button>
            <button type="submit" disabled={!name.trim()} className="w-full rounded-control bg-action px-4 py-2 text-sm font-semibold text-action-foreground transition hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">Create project</button>
          </div>
        </form>
      </section>
    </div>
  );
}
