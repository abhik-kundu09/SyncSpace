import { Suspense } from "react";
import { PageHeader } from "@/components/app-shell/page-header";
import { DocumentsPageClient } from "@/features/documents/components/documents-page-client";

type PageProps = { params: Promise<{ workspaceSlug: string }> };

export default function DocumentsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<DocumentsPageFallback />}>
      <DocumentsPageContent params={params} />
    </Suspense>
  );
}

async function DocumentsPageContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  return (
    <div className="min-w-0">
      <PageHeader eyebrow="Workspace" title="Documents" description="Technical plans, architecture notes and shared engineering knowledge." />
      <DocumentsPageClient workspaceSlug={workspaceSlug} />
    </div>
  );
}

function DocumentsPageFallback() {
  return <div className="h-64 animate-pulse rounded-card border border-border bg-surface" aria-label="Loading workspace documents" />;
}
