import { Activity, ArrowUpRight, Check, FileText, FolderKanban, Layers3, Plus, Users } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";

const stats = [
  { label: "Active projects", value: "04", Icon: FolderKanban, note: "Across this workspace" },
  { label: "Open tasks", value: "18", Icon: Check, note: "6 due this week" },
  { label: "Team members", value: "08", Icon: Users, note: "3 online now" },
  { label: "Recent updates", value: "12", Icon: Activity, note: "In the last 7 days" },
];

const projects = [
  { name: "SyncSpace", description: "Real-time team collaboration", progress: 68, tasks: "17 / 25 tasks", people: ["AK", "SK", "JM"] },
  { name: "Campus Connect", description: "A unified campus services platform", progress: 42, tasks: "8 / 19 tasks", people: ["AK", "RP"] },
  { name: "Open Source Portal", description: "Contributor onboarding and issue tracking", progress: 84, tasks: "21 / 25 tasks", people: ["SK", "JM", "RP"] },
];

const activity = [
  { initials: "SK", text: "Sarah completed", detail: "Design database schema", time: "12 min ago", color: "bg-primary-subtle text-primary" },
  { initials: "JM", text: "Jordan edited", detail: "System Architecture", time: "38 min ago", color: "bg-info-bg text-info-fg" },
  { initials: "AK", text: "You created", detail: "API integration tasks", time: "1 hour ago", color: "bg-warning-bg text-warning-fg" },
];

const cursorColors = [
  "var(--ss-cursor-1)",
  "var(--ss-cursor-2)",
  "var(--ss-cursor-3)",
  "var(--ss-cursor-4)",
  "var(--ss-cursor-5)",
  "var(--ss-cursor-6)",
  "var(--ss-cursor-7)",
  "var(--ss-cursor-8)",
];

export default function DesignPreviewPage() {
  return (
    <main className="min-h-screen bg-canvas text-text-primary">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <Layers3 size={19} strokeWidth={1.9} />
            </div>
            <div>
              <p className="text-[15px] font-semibold tracking-tight">SyncSpace</p>
              <p className="text-[11px] text-text-muted">Forest &amp; Stone · Design preview</p>
            </div>
          </div>
          <ThemeSwitcher />
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-7">
            <div className="rounded-card border border-border bg-surface p-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary-subtle text-primary text-xs font-semibold">SC</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">Smart Campus AI</p>
                  <p className="text-xs text-text-muted">Engineering workspace</p>
                </div>
                <span className="text-text-muted">⌄</span>
              </div>
            </div>

            <nav className="space-y-1" aria-label="Workspace navigation">
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">Workspace</p>
              <a className="flex items-center gap-3 rounded-control bg-primary-subtle px-3 py-2.5 text-sm font-medium text-primary" href="#overview"><Activity size={16} /> Overview</a>
              <a className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm text-text-secondary hover:bg-surface-subtle" href="#projects"><FolderKanban size={16} /> Projects</a>
              <a className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm text-text-secondary hover:bg-surface-subtle" href="#documents"><FileText size={16} /> Documents</a>
              <a className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm text-text-secondary hover:bg-surface-subtle" href="#activity"><Activity size={16} /> Activity</a>
              <a className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm text-text-secondary hover:bg-surface-subtle" href="#members"><Users size={16} /> Members</a>
            </nav>

            <div className="rounded-card border border-border bg-surface p-3">
              <p className="text-xs font-semibold">Design principle</p>
              <p className="mt-1 text-xs leading-5 text-text-muted">Calm surfaces, clear hierarchy and color used with purpose.</p>
            </div>
          </div>
        </aside>

        <section id="overview" className="min-w-0 space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm text-text-secondary">Workspace overview</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Good to have you back</h1>
              <p className="mt-2 text-sm text-text-secondary">Here&apos;s what&apos;s happening across your workspace.</p>
            </div>
            <button className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-control bg-action px-4 text-sm font-medium text-action-foreground shadow-sm hover:bg-action-hover active:bg-action-active">
              <Plus size={16} /> New project
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, Icon, note }) => (
              <article key={label} className="rounded-card border border-border bg-surface p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-text-secondary">{label}</p>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary-subtle text-primary"><Icon size={16} /></div>
                </div>
                <p className="mt-4 text-[28px] font-semibold tracking-tight">{value}</p>
                <p className="mt-1 text-xs text-text-muted">{note}</p>
              </article>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
            <section id="projects" className="min-w-0 rounded-card border border-border bg-surface p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Recent projects</h2>
                  <p className="mt-1 text-xs text-text-muted">Your team&apos;s active work</p>
                </div>
                <a href="#projects" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">View all <ArrowUpRight size={13} /></a>
              </div>
              <div className="mt-5 space-y-5">
                {projects.map((project) => (
                  <article key={project.name} className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">{project.name}</h3>
                        <p className="mt-1 text-xs text-text-muted">{project.description}</p>
                      </div>
                      <button aria-label={`Open ${project.name}`} className="rounded-md p-1.5 text-text-muted hover:bg-surface-subtle hover:text-text-primary"><ArrowUpRight size={15} /></button>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} />
                      </div>
                      <span className="w-9 text-right text-xs tabular-nums text-text-secondary">{project.progress}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-text-muted">{project.tasks}</p>
                      <div className="flex -space-x-2">
                        {project.people.map((person) => (
                          <span key={person} className="flex size-7 items-center justify-center rounded-full border-2 border-surface bg-surface-subtle text-[9px] font-semibold text-text-secondary" title={person}>{person}</span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section id="activity" className="rounded-card border border-border bg-surface p-5 shadow-sm">
              <div>
                <h2 className="text-base font-semibold">Recent activity</h2>
                <p className="mt-1 text-xs text-text-muted">Latest updates from your team</p>
              </div>
              <div className="mt-5 space-y-5">
                {activity.map((item) => (
                  <div key={item.detail} className="flex gap-3">
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${item.color}`}>{item.initials}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-5"><span className="font-medium">{item.text}</span> <span className="text-text-secondary">{item.detail}</span></p>
                      <p className="mt-1 text-xs text-text-muted">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-lg bg-surface-subtle p-3">
                <p className="text-xs font-medium">Team presence</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {cursorColors.slice(0, 4).map((color, index) => <span key={color} className="flex size-7 items-center justify-center rounded-full border-2 border-surface text-[9px] font-semibold text-white" style={{ backgroundColor: color }}>{["AK", "SK", "JM", "RP"][index]}</span>)}
                  </div>
                  <span className="text-xs text-text-secondary">3 members online</span>
                </div>
              </div>
            </section>
          </div>

          <section id="documents" className="rounded-card border border-border bg-surface p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold">Collaboration palette</h2>
                <p className="mt-1 text-xs text-text-muted">Theme-aware cursor colors reserved for document collaborators.</p>
              </div>
              <span className="text-xs text-text-muted">8 assigned colors</span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-8">
              {cursorColors.map((color, index) => (
                <div key={color} className="space-y-2">
                  <div className="h-9 rounded-lg border border-border" style={{ backgroundColor: color }} />
                  <p className="text-center text-[10px] text-text-muted">User {String(index + 1).padStart(2, "0")}</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-2 border-t border-border pt-4 text-xs text-text-muted sm:flex-row">
            <span>SyncSpace · Forest &amp; Stone design foundation</span>
            <span>Preview data only — no backend connected</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
