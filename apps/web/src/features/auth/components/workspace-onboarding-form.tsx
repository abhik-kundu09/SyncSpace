"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Layers3, LoaderCircle } from "lucide-react";
import { API_BASE_URL } from "@/lib/auth-client";

type CreateResponse = { data?: { workspace?: { id: string; name: string; slug: string } }; error?: { message?: string } };

export function WorkspaceOnboardingForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workspaces`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });
      const payload = (await response.json()) as CreateResponse;
      if (!response.ok || !payload.data?.workspace) {
        setError(payload.error?.message || "We couldn't create your workspace. Please try again.");
        return;
      }
      router.replace(`/w/${payload.data.workspace.slug}`);
      router.refresh();
    } catch {
      setError("SyncSpace couldn't reach the API. Make sure the backend is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-text-primary">
      <section className="w-full max-w-lg rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8">
        <div className="mb-7 flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white"><Layers3 size={21} /></span>
          <span className="text-lg font-semibold tracking-tight">SyncSpace</span>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">One more step</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Create your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-text-secondary">Give your engineering team a shared place for projects, tasks and documents. You'll become its owner.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-text-secondary">Workspace name</span>
            <input autoFocus required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Campus Connect Team" className={inputClass} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-text-secondary">Description <span className="font-normal text-text-muted">(optional)</span></span>
            <textarea rows={3} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is your team working on?" className="w-full resize-none rounded-control border border-border bg-canvas px-3 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-[var(--ss-focus-ring)]" />
          </label>
          {error && <p role="alert" className="rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}
          <button type="submit" disabled={busy || name.trim().length < 2} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <LoaderCircle size={17} className="animate-spin" /> : null}
            {busy ? "Creating workspace…" : "Create workspace"}
            {!busy && <ArrowRight size={16} />}
          </button>
        </form>
      </section>
    </main>
  );
}

const inputClass = "h-11 w-full rounded-control border border-border bg-canvas px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-[var(--ss-focus-ring)]";
