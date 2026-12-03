"use client";

import { useState, type FormEvent } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Check,
  FolderKanban,
  Plus,
  Users,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";

type Project = {
  id: string;
  name: string;
  description: string;
  progress: number;
  completed: number;
  total: number;
  people: string[];
};

const initialProjects: Project[] = [
  { id: "syncspace", name: "SyncSpace", description: "Real-time team collaboration", progress: 68, completed: 17, total: 25, people: ["AK", "SK", "JM"] },
  { id: "campus-connect", name: "Campus Connect", description: "A unified campus services platform", progress: 42, completed: 8, total: 19, people: ["AK", "RP"] },
  { id: "open-source", name: "Open Source Portal", description: "Contributor onboarding and issue tracking", progress: 84, completed: 21, total: 25, people: ["SK", "JM", "RP"] },
];

const activity = [
  { initials: "SK", actor: "Sarah", action: "completed", subject: "Design database schema", time: "12 min ago", tone: "bg-primary-subtle text-primary" },
  { initials: "JM", actor: "Jordan", action: "edited", subject: "System Architecture", time: "38 min ago", tone: "bg-info-bg text-info-fg" },
  { initials: "AK", actor: "You", action: "created", subject: "API integration tasks", time: "1 hour ago", tone: "bg-warning-bg text-warning-fg" },
];

function StatCard({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: LucideIcon }) {
  return (
    <article className="rounded-card border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary-subtle text-primary"><Icon size={17} /></span>
      </div>
      <p className="mt-4 text-[29px] font-semibold tracking-tight text-text-primary tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{note}</p>
    </article>
  );
}

function CreateProjectDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, description: string) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), description.trim());
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[#101816]/45 px-4 py-8 backdrop-blur-[2px]" onMouseDown={onClose}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="create-project-title" className="w-full max-w-md rounded-dialog border border-border bg-surface p-5 shadow-popover" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="create-project-title" className="text-lg font-semibold text-text-primary">Create a project</h2>
            <p className="mt-1 text-sm text-text-secondary">Give your team a shared place to plan the work.</p>
          </div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="flex size-8 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle"><X size={17} /></button>
        </div>
        <label className="mt-5 block text-xs font-medium text-text-secondary" htmlFor="project-name">Project name</label>
        <input id="project-name" autoFocus required maxLength={70} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Developer Portal" className="mt-2 h-11 w-full rounded-control border border-border bg-canvas px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-[var(--ss-focus-ring)]" />
        <label className="mt-4 block text-xs font-medium text-text-secondary" htmlFor="project-description">Description <span className="font-normal text-text-muted">(optional)</span></label>
        <textarea id="project-description" rows={3} maxLength={180} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is the team building?" className="mt-2 w-full resize-none rounded-control border border-border bg-canvas px-3 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-[var(--ss-focus-ring)]" />
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-10 rounded-control border border-border px-4 text-sm font-medium text-text-secondary hover:bg-surface-subtle">Cancel</button>
          <button type="submit" disabled={!name.trim()} className="inline-flex h-10 items-center gap-2 rounded-control bg-action px-4 text-sm font-medium text-action-foreground transition hover:bg-action-hover active:bg-action-active disabled:cursor-not-allowed disabled:opacity-50"><Plus size={16} /> Create project</button>
        </div>
        <p className="mt-4 text-[11px] text-text-muted">Demo interaction only. Project data is held in local page state until the API is connected.</p>
      </form>
    </div>
  );
}

export default function WorkspaceOverviewPage() {
  const pathname = usePathname();
  const workspaceSlug = pathname.split("/").filter(Boolean)[1] ?? "smart-campus-ai";
  const [projects, setProjects] = useState(initialProjects);
  const [dialogOpen, setDialogOpen] = useState(false);

  function createProject(name: string, description: string) {
    const newProject: Project = { id: `project-${Date.now()}`, name, description: description || "New team project", progress: 0, completed: 0, total: 0, people: ["AK"] };
    setProjects((current) => [newProject, ...current]);
    setDialogOpen(false);
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Workspace overview"
        title="Good to have you back"
        description="Here's what's happening across your workspace."
        actions={<button type="button" onClick={() => setDialogOpen(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-medium text-action-foreground shadow-sm transition hover:bg-action-hover active:bg-action-active"><Plus size={16} /> New project</button>}
      />

      <section aria-label="Workspace statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active projects" value={String(projects.length).padStart(2, "0")} note="Across this workspace" icon={FolderKanban} />
        <StatCard label="Open tasks" value="18" note="6 due this week" icon={Check} />
        <StatCard label="Team members" value="08" note="3 online now" icon={Users} />
        <StatCard label="Recent updates" value="12" note="In the last 7 days" icon={Activity} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <section className="min-w-0 rounded-card border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-text-primary">Recent projects</h2>
              <p className="mt-1 text-xs text-text-muted">Your team&apos;s active work</p>
            </div>
            <Link href={`/w/${workspaceSlug}/projects`} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">View all <ArrowUpRight size={13} /></Link>
          </div>
          <div className="mt-6 space-y-6">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/w/${workspaceSlug}/projects/${project.id}`}
                aria-label={`Open ${project.name} project`}
                className="group block rounded-xl outline-none transition-colors hover:bg-surface-subtle/70 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <article className="space-y-3 rounded-xl p-3 -mx-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-text-primary transition-colors group-hover:text-primary">{project.name}</h3>
                      <p className="mt-1 text-xs text-text-muted">{project.description}</p>
                    </div>
                    <span aria-hidden="true" className="shrink-0 rounded-md p-1.5 text-text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${project.progress}%` }} /></div>
                    <span className="w-9 shrink-0 text-right text-xs tabular-nums text-text-secondary">{project.progress}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-text-muted">{project.completed} / {project.total} tasks</p>
                    <div className="flex shrink-0 -space-x-2">
                      {project.people.map((person, index) => <span key={`${project.id}-${person}`} title={person} className={`flex size-7 items-center justify-center rounded-full border-2 border-surface text-[9px] font-semibold ${index % 2 === 0 ? "bg-[#E2ECE6] text-[#28594D]" : "bg-[#E6EEF8] text-[#35658C]"}`}>{person}</span>)}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-text-primary">Recent activity</h2>
            <p className="mt-1 text-xs text-text-muted">Latest updates from your team</p>
          </div>
          <div className="mt-6 space-y-5">
            {activity.map((item) => (
              <div key={item.subject} className="flex gap-3">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${item.tone}`}>{item.initials}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-5 text-text-primary"><span className="font-semibold">{item.actor} {item.action}</span> <span className="text-text-secondary">{item.subject}</span></p>
                  <p className="mt-1 text-xs text-text-muted">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-7 rounded-control bg-surface-subtle p-3.5">
            <p className="text-xs font-semibold text-text-primary">Team presence</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex -space-x-2">
                {[
                  { initials: "AK", color: "#1E6B62" }, { initials: "SK", color: "#3568A8" }, { initials: "JM", color: "#A65331" }, { initials: "RP", color: "#A94360" },
                ].map((person) => <span key={person.initials} className="flex size-8 items-center justify-center rounded-full border-2 border-surface text-[9px] font-semibold text-white" style={{ backgroundColor: person.color }}>{person.initials}</span>)}
              </div>
              <span className="text-xs text-text-secondary">3 members online</span>
            </div>
          </div>
        </section>
      </div>

      <p className="border-t border-border pt-4 text-xs text-text-muted">SyncSpace Â· Sample workspace data Â· Backend integration not connected yet</p>
      {dialogOpen && <CreateProjectDialog onClose={() => setDialogOpen(false)} onCreate={createProject} />}
    </div>
  );
}

