import { Suspense } from "react";
import { DocumentEditorPageClient } from "@/features/documents/components/document-editor-page-client";

type PageProps = { params: Promise<{ workspaceSlug: string; projectId: string; documentId: string }> };

export default function CollaborativeDocumentPage({ params }: PageProps) {
  return (
    <Suspense fallback={<DocumentEditorFallback />}>
      <CollaborativeDocumentContent params={params} />
    </Suspense>
  );
}

async function CollaborativeDocumentContent({ params }: PageProps) {
  const { workspaceSlug, projectId, documentId } = await params;
  return (
    <DocumentEditorPageClient
      key={`${workspaceSlug}:${projectId}:${documentId}`}
      workspaceSlug={workspaceSlug}
      projectId={projectId}
      documentId={documentId}
    />
  );
}

function DocumentEditorFallback() {
  return <div className="h-[520px] animate-pulse rounded-card border border-border bg-surface" aria-label="Loading collaborative document" />;
}
