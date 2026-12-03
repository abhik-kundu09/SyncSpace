"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FilePlus2, FileText } from "lucide-react";
import { useDemoWorkspaceData } from "@/features/projects/demo-storage";
import { PageHeader } from "@/components/app-shell/page-header";
import { useWorkspaceDocuments } from "../documents-store";

export function ProjectDocumentsPageClient({ workspaceSlug, projectId }: { workspaceSlug: string; projectId: string }) {
  const router = useRouter();
  const { data, ready: projectsReady } = useDemoWorkspaceData();
  const { documents, ready: documentsReady, createDocument } = useWorkspaceDocuments();
  const project = data.projects.find((item) => item.id === projectId && item.workspaceSlug === workspaceSlug);
  const projectDocuments = documents
    .filter((item) => item.workspaceSlug === workspaceSlug && item.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function handleCreateDocument() {
    try {
      const document = createDocument({
        workspaceSlug,
        projectId,
        title: "Untitled document",
      });
      router.push(`/w/${workspaceSlug}/projects/${projectId}/documents/${document.id}`);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not create the document.");
    }
  }

  if (!projectsReady || !documentsReady) {
    return <div className="h-64 animate-pulse rounded-card border border-border bg-surface" aria-label="Loading project documents" />;
  }

  if (!project) {
    return (
      <section className="rounded-card border border-border bg-surface px-6 py-14 text-center">
        <h1 className="text-lg font-semibold text-text-primary">Project not found</h1>
        <p className="mt-2 text-sm text-text-secondary">This project may have been archived or removed from the workspace.</p>
        <Link href={`/w/${workspaceSlug}/projects`} className="mt-5 inline-flex text-sm font-semibold text-primary hover:underline">Back to projects</Link>
      </section>
    );
  }

  return (
    <div className="min-w-0">
      <Link href={`/w/${workspaceSlug}/projects/${projectId}`} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary">
        <ArrowLeft size={15} /> {project.name}
      </Link>
      <PageHeader
        eyebrow="Project documents"
        title="Documents"
        description="Keep technical plans, architecture notes and decisions alongside the project."
        actions={(
          <button
            type="button"
            onClick={handleCreateDocument}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active sm:w-auto"
          >
            <FilePlus2 size={16} /> New document
          </button>
        )}
      />

      {projectDocuments.length > 0 ? (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projectDocuments.map((document) => (
            <Link
              key={document.id}
              href={`/w/${workspaceSlug}/projects/${projectId}/documents/${document.id}`}
              className="group flex min-w-0 items-start gap-3 rounded-card border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary"><FileText size={18} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-text-primary">{document.title}</span>
                <span className="mt-1 block text-xs text-text-muted">Created {new Date(document.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </span>
              <ArrowUpRight size={15} className="mt-1 shrink-0 text-text-muted transition group-hover:text-primary" />
            </Link>
          ))}
        </div>
      ) : (
        <section className="rounded-card border border-dashed border-border-strong bg-surface px-5 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary"><FileText size={21} /></span>
          <h2 className="mt-4 text-base font-semibold text-text-primary">Start documenting this project</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-text-secondary">Create a shared document for requirements, architecture, API notes or engineering decisions.</p>
          <button type="button" onClick={handleCreateDocument} className="mt-5 inline-flex h-10 items-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active">
            <FilePlus2 size={16} /> Create first document
          </button>
        </section>
      )}
    </div>
  );
}
