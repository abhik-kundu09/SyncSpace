"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Layers3, LoaderCircle, RefreshCw } from "lucide-react";
import { API_BASE_URL } from "@/lib/auth-client";

type WorkspaceListResponse = {
  data?: { workspaces?: Array<{ slug: string }> };
};

export default function HomePage() {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function resolveEntryRoute() {
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/workspaces`, {
          credentials: "include",
          cache: "no-store",
        });

        if (!active) return;

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          setError("SyncSpace couldn't load your workspace. Please check the API server and try again.");
          return;
        }

        const payload = (await response.json()) as WorkspaceListResponse;
        if (!active) return;

        const firstWorkspace = payload.data?.workspaces?.[0];
        router.replace(firstWorkspace ? `/w/${firstWorkspace.slug}` : "/onboarding");
        router.refresh();
      } catch {
        if (active) {
          setError("SyncSpace couldn't reach the API. Make sure the backend is running, then try again.");
        }
      }
    }

    void resolveEntryRoute();
    return () => {
      active = false;
    };
  }, [attempt, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 text-text-primary">
      <section className="w-full max-w-sm text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-white">
          <Layers3 size={24} />
        </span>
        <h1 className="mt-4 text-xl font-semibold tracking-tight">SyncSpace</h1>
        {error ? (
          <>
            <p role="alert" className="mt-3 text-sm leading-6 text-text-secondary">{error}</p>
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active"
            >
              <RefreshCw size={15} /> Try again
            </button>
            <p className="mt-4 text-sm text-text-secondary">
              <a href="/login" className="font-semibold text-primary hover:underline">Go to sign in</a>
            </p>
          </>
        ) : (
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-text-secondary">
            <LoaderCircle size={15} className="animate-spin" /> Opening your workspace…
          </p>
        )}
      </section>
    </main>
  );
}
