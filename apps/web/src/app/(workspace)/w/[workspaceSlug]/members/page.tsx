import { Suspense } from "react";
import { PageHeader } from "@/components/app-shell/page-header";
import { MembersPageClient } from "@/features/members/components/members-page-client";

type MembersPageProps = { params: Promise<{ workspaceSlug: string }> };

export default function MembersPage({ params }: MembersPageProps) {
  return (
    <Suspense fallback={<div className="min-h-48 animate-pulse rounded-card bg-surface-subtle" aria-label="Loading members" />}>
      <MembersContent params={params} />
    </Suspense>
  );
}

async function MembersContent({ params }: MembersPageProps) {
  const { workspaceSlug } = await params;
  return (
    <div className="min-w-0">
      <PageHeader eyebrow="Workspace" title="Team members" description="Manage the people who have access to this workspace." />
      <MembersPageClient workspaceSlug={workspaceSlug} />
    </div>
  );
}
