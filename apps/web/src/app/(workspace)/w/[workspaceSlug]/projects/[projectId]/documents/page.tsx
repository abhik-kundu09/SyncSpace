import { Suspense } from "react";
import { ProjectDocumentsPageClient } from "@/features/documents/components/project-documents-page-client";

type PageProps = { params: Promise<{ workspaceSlug: string; projectId: string }> };

export default function ProjectDocumentsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProjectDocumentsFallback />}>
      <ProjectDocumentsContent params={params} />
    </Suspense>
  );
}

async function ProjectDocumentsContent({ params }: PageProps) {
  const { workspaceSlug, projectId } = await params;
  return <ProjectDocumentsPageClient workspaceSlug={workspaceSlug} projectId={projectId} />;
}

function ProjectDocumentsFallback() {
  return <div className="h-64 animate-pulse rounded-card border border-border bg-surface" aria-label="Loading project documents" />;
}
