import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/app-shell/app-shell";

function WorkspaceFallback() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-canvas p-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="h-7 w-52 animate-pulse rounded-md bg-surface-muted" />
        <div className="mt-6 h-24 rounded-card border border-border bg-surface" />
      </div>
    </div>
  );
}

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<WorkspaceFallback />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
