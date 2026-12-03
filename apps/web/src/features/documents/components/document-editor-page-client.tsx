"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Columns3, FileText } from "lucide-react";
import { useDemoWorkspaceData } from "@/features/projects/demo-storage";
import { CollaborativeDocumentRoom, buildCollaborationDocumentName } from "./collaborative-document-room";
import { useWorkspaceDocuments, type WorkspaceDocument } from "../documents-store";

export function DocumentEditorPageClient({ workspaceSlug, projectId, documentId }: { workspaceSlug: string; projectId: string; documentId: string }) {
  const { data, ready: projectsReady } = useDemoWorkspaceData();
  const { documents, ready: documentsReady, storageAvailable, ensureDocument, renameDocument } = useWorkspaceDocuments();
  const [fallbackDocument, setFallbackDocument] = useState<WorkspaceDocument | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const project = data.projects.find((item) => item.id === projectId && item.workspaceSlug === workspaceSlug);

  useEffect(() => {
    if (!projectsReady || !documentsReady || initialized) return;
    setInitialized(true);
    if (!project) return;

    const existing = documents.find(
      (item) => item.id === documentId && item.workspaceSlug === workspaceSlug && item.projectId === projectId,
    );

    if (existing) {
      setFallbackDocument(existing);
      return;
    }

    const fallback: WorkspaceDocument = {
      id: documentId,
      workspaceSlug,
      projectId,
      title: "Shared document",
      createdBy: "Collaborator",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      setFallbackDocument(ensureDocument(fallback));
    } catch (error) {
      console.warn("Document metadata is not available in this browser; opening the shared document with a temporary title.", error);
      setFallbackDocument(fallback);
    }
  }, [documents, documentsReady, documentId, ensureDocument, initialized, project, projectId, projectsReady, workspaceSlug]);

  const document = documents.find(
    (item) => item.id === documentId && item.workspaceSlug === workspaceSlug && item.projectId === projectId,
  ) ?? fallbackDocument;

  useEffect(() => {
    setTitleDraft(document?.title ?? "");
  }, [document?.id, document?.title]);

  function saveTitle() {
    const normalizedTitle = titleDraft.trim();
    if (!normalizedTitle || normalizedTitle === document?.title) {
      setTitleDraft(document?.title ?? "");
      return;
    }
    const saved = renameDocument(documentId, normalizedTitle);
    if (!saved) setTitleDraft(document?.title ?? "");
  }

  if (!projectsReady || !documentsReady || !initialized) {
    return <div className="h-[520px] animate-pulse rounded-card border border-border bg-surface" aria-label="Loading document" />;
  }

  if (!project) {
    return (
      <section className="rounded-card border border-border bg-surface px-6 py-14 text-center">
        <h1 className="text-lg font-semibold text-text-primary">Project not found</h1>
        <p className="mt-2 text-sm text-text-secondary">The document belongs to a project that is not available in this workspace.</p>
        <Link href={`/w/${workspaceSlug}/projects`} className="mt-5 inline-flex text-sm font-semibold text-primary hover:underline">Back to projects</Link>
      </section>
    );
  }

  if (!document) return null;

  const documentName = buildCollaborationDocumentName(workspaceSlug, projectId, documentId);

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/w/${workspaceSlug}/projects/${projectId}/documents`} className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary">
          <ArrowLeft size={15} /> {project.name} documents
        </Link>
        <Link href={`/w/${workspaceSlug}/projects/${projectId}/board`} className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-xs font-medium text-text-secondary transition hover:bg-surface-subtle hover:text-text-primary">
          <Columns3 size={14} /> Task board
        </Link>
      </div>

      <section className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2 text-[11px] font-medium text-text-muted">
              <FileText size={13} /> {project.name} / Shared document
            </div>
            <input
              aria-label="Document title"
              value={titleDraft}
              onChange={(event) => setTitleDraft(event.target.value)}
              onBlur={saveTitle}
              onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
              maxLength={100}
              className="h-9 w-full min-w-0 rounded-control border border-transparent bg-transparent px-2 text-lg font-semibold tracking-tight text-text-primary outline-none transition placeholder:text-text-muted hover:border-border focus:border-border-strong focus:bg-canvas sm:text-xl"
              placeholder="Untitled document"
            />
            <p className="mt-1 px-2 text-[11px] text-text-muted">Title changes are stored in this browser during the frontend MVP.</p>
          </div>
        </div>

        {!storageAvailable && (
          <p className="border-b border-warning-bg bg-warning-bg/40 px-4 py-2 text-xs text-warning-fg">
            This browser could not save the document title. The shared document connection can still be used.
          </p>
        )}

        <div className="p-2 sm:p-4">
          <CollaborativeDocumentRoom documentName={documentName} />
        </div>
      </section>
    </div>
  );
}
