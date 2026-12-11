"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";

type ProjectDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreate: (values: { name: string; description: string }) => Promise<void>;
};

export function ProjectDialog({ open, onClose, onCreate }: ProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setDescription("");
    setError(null);
    setSaving(false);
  }, [open]);

  useEffect(() => {
    if (!open || saving) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, saving]);

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    if (!normalizedName || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onCreate({ name: normalizedName, description: description.trim() });
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The project couldn't be created. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#101816]/45 px-4 py-8 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="create-project-title" className="my-auto w-full max-w-lg rounded-dialog border border-border bg-surface p-5 shadow-popover sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="create-project-title" className="text-lg font-semibold text-text-primary">Create a project</h2>
            <p className="mt-1 text-sm text-text-secondary">Give your team a place to organize its work.</p>
          </div>
          <button type="button" aria-label="Close dialog" disabled={saving} onClick={onClose} className="flex size-8 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle disabled:opacity-50"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Project name <span className="text-danger-fg">*</span></span>
            <input autoFocus required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Developer Portal" className="h-10 w-full rounded-control border border-border bg-canvas px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-text-primary">Description</span>
            <textarea rows={3} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is your team building?" className="w-full resize-none rounded-control border border-border bg-canvas px-3 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary" />
          </label>
          {error && <p role="alert" className="rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button type="button" disabled={saving} onClick={onClose} className="h-10 rounded-control border border-border px-4 text-sm font-medium text-text-secondary hover:bg-surface-subtle disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={!name.trim() || saving} className="inline-flex h-10 items-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active disabled:cursor-not-allowed disabled:opacity-50">
              {saving && <LoaderCircle size={15} className="animate-spin" />}
              {saving ? "Creating…" : "Create project"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
