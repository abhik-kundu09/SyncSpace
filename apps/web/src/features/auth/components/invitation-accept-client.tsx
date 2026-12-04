"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, LoaderCircle, Users } from "lucide-react";
import { authClient, API_BASE_URL } from "@/lib/auth-client";

type AcceptResponse = { data?: { workspace?: { name: string; slug: string } }; error?: { message?: string } };

export function InvitationAcceptClient({ token }: { token: string }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/invitations/accept`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const payload = (await response.json()) as AcceptResponse;
      if (!response.ok || !payload.data?.workspace) {
        setError(payload.error?.message || "This invitation could not be accepted.");
        return;
      }
      router.replace(`/w/${payload.data.workspace.slug}`);
      router.refresh();
    } catch {
      setError("SyncSpace couldn't reach the API. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-text-primary">
      <section className="w-full max-w-md rounded-card border border-border bg-surface p-7 text-center shadow-panel">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary-subtle text-primary"><Users size={22} /></span>
        <h1 className="mt-4 text-xl font-semibold">Workspace invitation</h1>
        <p className="mt-2 text-sm leading-6 text-text-secondary">Accept this invitation to join the workspace and collaborate with the team.</p>
        {error && <p role="alert" className="mt-4 rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-left text-sm text-danger-fg">{error}</p>}
        {isPending ? (
          <div className="mt-6 flex justify-center"><LoaderCircle size={20} className="animate-spin text-primary" /></div>
        ) : session ? (
          <button type="button" onClick={accept} disabled={busy} className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active disabled:opacity-60">
            {busy ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}
            {busy ? "Joining workspace…" : "Accept invitation"}
          </button>
        ) : (
          <div className="mt-6 grid gap-2">
            <Link href={`/login?redirect=${encodeURIComponent(`/invite/${token}`)}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover">Sign in to accept <ArrowRight size={16} /></Link>
            <Link href={`/register?redirect=${encodeURIComponent(`/invite/${token}`)}`} className="text-sm font-medium text-primary hover:underline">Create an account</Link>
          </div>
        )}
      </section>
    </main>
  );
}
