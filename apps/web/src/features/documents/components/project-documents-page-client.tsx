"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FilePlus2, FileText } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { getProject, type ApiProject } from "@/features/projects/project-api";
import { useWorkspaceDocuments } from "../documents-store";

export function ProjectDocumentsPageClient({ workspaceSlug, projectId }: { workspaceSlug: string; projectId: string }) {
  const router = useRouter();
  const { documents, ready: documentsReady, createDocument } = useWorkspaceDocuments();
  const [project, setProject] = useState<ApiProject | null>(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useCallback(async () => {
    setProjectLoading(true);
    setError(null);
    try {
      const result = await getProject(projectId);
      if (result.workspaceSlug !== workspaceSlug) throw new Error("This project doesn't belong to the selected workspace.");
      setProject(result);
    } catch (caught) {
      setProject(null);
      setError(caught instanceof Error ? caught.message : "The project couldn't be loaded.");
    } finally {
      setProjectLoading(false);
    }
  }, [projectId, workspaceSlug]);

  useEffect(() => { void loadProject(); }, [loadProject]);

  const projectDocuments = useMemo(() => documents
    .filter((item) => item.workspaceSlug === workspaceSlug && item.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [documents, projectId, workspaceSlug]);

  function handleCreateDocument() {
    if (!project) return;
    try {
      const document = createDocument({ workspaceSlug, projectId, title: "Untitled document" });
      router.push(`/w/${workspaceSlug}/projects/${projectId}/documents/${document.id}`);
    } catch (caught) {
      window.alert(caught instanceof Error ? caught.message : "Could not create the document.");
    }
  }

  if (projectLoading || !documentsReady) return <div className="h-64 rounded-card border border-border bg-surface" aria-label="Loading project documents" />;
  if (!project) return (
    <section className="rounded-card border border-border bg-surface px-6 py-14 text-center">
      <h1 className="text-lg font-semibold text-text-primary">Project unavailable</h1>
      <p className="mt-2 text-sm text-text-secondary">{error || "This project may have been archived or removed from the workspace."}</p>
      <div className="mt-5 flex justify-center gap-3"><button type="button" onClick={() => void loadProject()} className="text-sm font-semibold text-primary hover:underline">Try again</button><Link href={`/w/${workspaceSlug}/projects`} className="text-sm font-semibold text-primary hover:underline">Back to projects</Link></div>
    </section>
  );

  return (
    <div className="min-w-0">
      <Link href={`/w/${workspaceSlug}/projects/${projectId}`} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"><ArrowLeft size={15} /> {project.name}</Link>
      <PageHeader eyebrow="Project documents" title="Documents" description="Keep technical plans, architecture notes and decisions alongside the project." actions={(
        <button type="button" onClick={handleCreateDocument} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active sm:w-auto"><FilePlus2 size={16} /> New document</button>
      )} />

      {projectDocuments.length > 0 ? (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projectDocuments.map((document) => (
            <Link key={document.id} href={`/w/${workspaceSlug}/projects/${projectId}/documents/${document.id}`} className="group flex min-w-0 items-start gap-3 rounded-card border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary"><FileText size={18} /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-text-primary">{document.title}</span><span className="mt-1 block text-xs text-text-muted">Created {new Date(document.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span></span>
              <ArrowUpRight size={15} className="mt-1 shrink-0 text-text-muted transition group-hover:text-primary" />
            </Link>
          ))}
        </div>
      ) : (
        <section className="rounded-card border border-dashed border-border-strong bg-surface px-5 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary"><FileText size={21} /></span>
          <h2 className="mt-4 text-base font-semibold text-text-primary">Start documenting this project</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-text-secondary">Create a shared document for requirements, architecture, API notes or engineering decisions.</p>
          <button type="button" onClick={handleCreateDocument} className="mt-5 inline-flex h-10 items-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"><FilePlus2 size={16} /> Create first document</button>
        </section>
      )}
      <p className="mt-5 text-xs text-text-muted">Document metadata is still being migrated to the shared database. Document content continues to synchronize through Yjs.</p>
    </div>
  );
}
