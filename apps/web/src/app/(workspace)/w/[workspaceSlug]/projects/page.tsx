import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";

const projects = [
  { name: "SyncSpace", description: "Real-time team collaboration", progress: 68, tasks: "17 / 25 tasks", status: "Active" },
  { name: "Campus Connect", description: "A unified campus services platform", progress: 42, tasks: "8 / 19 tasks", status: "Active" },
  { name: "Open Source Portal", description: "Contributor onboarding and issue tracking", progress: 84, tasks: "21 / 25 tasks", status: "Active" },
];

export default function ProjectsPage() {
  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Projects" description="A shared view of the work your engineering team is moving forward." />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <article key={project.name} className="rounded-card border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary"><FolderKanban size={18} /></span>
              <span className="rounded-full bg-success-bg px-2.5 py-1 text-[11px] font-medium text-success-fg">{project.status}</span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-text-primary">{project.name}</h2>
            <p className="mt-1 min-h-10 text-sm leading-5 text-text-secondary">{project.description}</p>
            <div className="mt-5 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} /></div>
              <span className="text-xs tabular-nums text-text-secondary">{project.progress}%</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
              <span className="text-xs text-text-muted">{project.tasks}</span>
              <Link href="../" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">Overview <ArrowUpRight size={13} /></Link>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 text-xs text-text-muted">Sample project directory. Project records will be loaded from the API in a later milestone.</p>
    </div>
  );
}
