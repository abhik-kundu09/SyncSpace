"use client";

import Link from "next/link";
import { ArrowUpRight, FileText, FolderKanban, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useDemoWorkspaceData } from "@/features/projects/demo-storage";
import { useWorkspaceDocuments } from "../documents-store";

export function DocumentsPageClient({ workspaceSlug }: { workspaceSlug: string }) {
  const { documents, ready: documentsReady } = useWorkspaceDocuments();
  const { data, ready: projectsReady } = useDemoWorkspaceData();
  const [query, setQuery] = useState("");

  const workspaceProjects = data.projects.filter((project) => project.workspaceSlug === workspaceSlug);
  const workspaceDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return documents
      .filter((document) => document.workspaceSlug === workspaceSlug)
      .filter((document) => !normalizedQuery || document.title.toLowerCase().includes(normalizedQuery))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [documents, query, workspaceSlug]);

  if (!documentsReady || !projectsReady) {
    return <div className="h-64 animate-pulse rounded-card border border-border bg-surface" aria-label="Loading documents" />;
  }

  return (
    <div className="min-w-0 space-y-5">
      <label className="flex h-11 max-w-xl items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm text-text-muted focus-within:border-primary focus-within:ring-4 focus-within:ring-[var(--ss-focus-ring)]">
        <Search size={16} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search workspace documents"
          className="min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-muted"
          aria-label="Search workspace documents"
        />
      </label>

      {workspaceDocuments.length > 0 ? (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {workspaceDocuments.map((document) => {
            const project = workspaceProjects.find((item) => item.id === document.projectId);
            return (
              <Link
                key={document.id}
                href={`/w/${workspaceSlug}/projects/${document.projectId}/documents/${document.id}`}
                className="group flex min-w-0 items-start gap-3 rounded-card border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                  <FileText size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-text-primary">{document.title}</span>
                  <span className="mt-1 block truncate text-xs text-text-muted">{project?.name ?? "Project"}</span>
                  <span className="mt-3 block text-[11px] text-text-muted">
                    Created {new Date(document.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </span>
                <ArrowUpRight size={15} className="mt-1 shrink-0 text-text-muted transition group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      ) : (
        <section className="rounded-card border border-dashed border-border-strong bg-surface p-6 sm:p-9">
          <div className="mx-auto max-w-xl text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary">
              <FileText size={21} />
            </span>
            <h2 className="mt-4 text-base font-semibold text-text-primary">
              {query ? "No matching documents" : "No documents yet"}
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-text-secondary">
              {query
                ? "Try a different search, or open a project to browse its documents."
                : "Choose a project to create its first shared engineering document."}
            </p>
            {!query && workspaceProjects.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {workspaceProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/w/${workspaceSlug}/projects/${project.id}/documents`}
                    className="inline-flex h-9 items-center gap-2 rounded-control border border-border bg-surface px-3 text-sm font-medium text-text-secondary transition hover:bg-surface-subtle hover:text-text-primary"
                  >
                    <FolderKanban size={15} /> {project.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <p className="text-xs leading-5 text-text-muted">
        Document content is synchronized by the local collaboration service. Document titles and this library are stored in this browser during the frontend MVP.
      </p>
    </div>
  );
}
