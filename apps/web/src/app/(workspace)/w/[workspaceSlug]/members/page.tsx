import { Suspense } from "react";
import { MembersPageClient } from "@/features/members/components/members-page-client";
import { PageHeader } from "@/components/app-shell/page-header";

type MembersPageProps = {
  params: Promise<{ workspaceSlug: string }>;
};

/**
 * Keep dynamic route params inside a Suspense boundary so Next.js 16
 * Cache Components can render an instant shell for this route.
 */
export default function MembersPage({ params }: MembersPageProps) {
  return (
    <Suspense fallback={<MembersPageFallback />}>
      <MembersPageContent params={params} />
    </Suspense>
  );
}

async function MembersPageContent({ params }: MembersPageProps) {
  const { workspaceSlug } = await params;

  return (
    <div className="min-w-0">
      <PageHeader
        eyebrow="Workspace"
        title="Team members"
        description="See who is part of this workspace and what they contribute."
      />
      <MembersPageClient workspaceSlug={workspaceSlug} />
    </div>
  );
}

function MembersPageFallback() {
  return (
    <div
      className="min-w-0 space-y-6"
      aria-busy="true"
      aria-label="Loading workspace members"
    >
      <div className="space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
        <div className="h-7 w-48 animate-pulse rounded bg-surface-muted" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-surface-muted" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-card border border-border bg-surface"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-card border border-border bg-surface" />
    </div>
  );
}
