"use client";

import { useMemo, useState } from "react";
import { Search, Users, Circle, ChevronDown, BriefcaseBusiness, CheckCircle2 } from "lucide-react";

type MemberRole = "Owner" | "Admin" | "Member" | "Viewer";
type MemberStatus = "Online" | "Offline";
type Member = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: MemberRole;
  status: MemberStatus;
  contribution: string;
  lastActive: string;
  color: string;
  textColor: string;
};

// Illustrative roster for the frontend milestone. This will be replaced by the workspace members API.
const DEMO_MEMBERS: Member[] = [
  { id: "m1", name: "Alex Kumar", email: "alex@example.com", initials: "AK", role: "Owner", status: "Online", contribution: "Workspace owner", lastActive: "Active now", color: "#DDE9E3", textColor: "#28594D" },
  { id: "m2", name: "Sarah Chen", email: "sarah@example.com", initials: "SC", role: "Admin", status: "Online", contribution: "Design database schema", lastActive: "Active now", color: "#DCE8F4", textColor: "#315B82" },
  { id: "m3", name: "Jordan Miller", email: "jordan@example.com", initials: "JM", role: "Member", status: "Online", contribution: "API integration", lastActive: "Active now", color: "#F2E3D8", textColor: "#895334" },
  { id: "m4", name: "Riya Patel", email: "riya@example.com", initials: "RP", role: "Member", status: "Offline", contribution: "Frontend development", lastActive: "35 minutes ago", color: "#EADFEA", textColor: "#765179" },
  { id: "m5", name: "Noah Williams", email: "noah@example.com", initials: "NW", role: "Member", status: "Offline", contribution: "Testing and QA", lastActive: "2 hours ago", color: "#E7E9D8", textColor: "#5C6635" },
  { id: "m6", name: "Maya Singh", email: "maya@example.com", initials: "MS", role: "Member", status: "Offline", contribution: "Technical documentation", lastActive: "Yesterday", color: "#F0E3E0", textColor: "#8A5148" },
  { id: "m7", name: "Ethan Brooks", email: "ethan@example.com", initials: "EB", role: "Viewer", status: "Offline", contribution: "Project reviewer", lastActive: "Yesterday", color: "#DDE8E9", textColor: "#38656A" },
  { id: "m8", name: "Ava Thompson", email: "ava@example.com", initials: "AT", role: "Member", status: "Offline", contribution: "UI implementation", lastActive: "2 days ago", color: "#E9E2D5", textColor: "#75603F" },
];

const roleStyles: Record<MemberRole, string> = {
  Owner: "bg-primary-subtle text-primary",
  Admin: "bg-surface-muted text-text-primary",
  Member: "bg-surface-subtle text-text-secondary",
  Viewer: "bg-surface-subtle text-text-muted",
};

export function MembersPageClient({ workspaceSlug }: { workspaceSlug: string }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All roles");
  const [status, setStatus] = useState("All members");

  const members = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return DEMO_MEMBERS.filter((member) => {
      const matchesQuery = !normalizedQuery ||
        `${member.name} ${member.email} ${member.contribution}`.toLowerCase().includes(normalizedQuery);
      const matchesRole = role === "All roles" || member.role === role;
      const matchesStatus = status === "All members" || member.status === status;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [query, role, status]);

  const onlineCount = DEMO_MEMBERS.filter((member) => member.status === "Online").length;
  const adminCount = DEMO_MEMBERS.filter((member) => member.role === "Owner" || member.role === "Admin").length;

  return (
    <div className="min-w-0 space-y-6">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard icon={Users} label="Team members" value={DEMO_MEMBERS.length.toString()} detail="People in this workspace" />
        <SummaryCard icon={Circle} label="Online now" value={onlineCount.toString()} detail="Currently active" />
        <SummaryCard icon={BriefcaseBusiness} label="Workspace admins" value={adminCount.toString()} detail="Owners and administrators" />
      </section>

      <section className="overflow-hidden rounded-card border border-border bg-surface">
        <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-text-primary">People</h2>
            <p className="mt-1 text-sm text-text-muted">Members and their workspace roles.</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(180px,1fr)_150px_150px] lg:w-auto lg:min-w-[560px]">
            <label className="relative block min-w-0">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search people"
                aria-label="Search workspace members"
                className="h-10 w-full min-w-0 rounded-control border border-border bg-surface px-3 pl-9 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </label>
            <FilterSelect value={role} onChange={setRole} label="Filter by role" options={["All roles", "Owner", "Admin", "Member", "Viewer"]} />
            <FilterSelect value={status} onChange={setStatus} label="Filter by presence" options={["All members", "Online", "Offline"]} />
          </div>
        </div>

        <div className="hidden grid-cols-[minmax(200px,1.4fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_minmax(150px,1fr)] gap-4 bg-surface-subtle/70 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted md:grid">
          <span>Member</span><span>Role</span><span>Presence</span><span>Recent contribution</span>
        </div>

        {members.length > 0 ? (
          <div className="divide-y divide-border">
            {members.map((member) => (
              <article key={member.id} className="grid min-w-0 grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-surface-subtle/50 sm:px-5 md:grid-cols-[minmax(200px,1.4fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_minmax(150px,1fr)] md:items-center md:gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: member.color, color: member.textColor }}>{member.initials}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">{member.name}</p>
                    <p className="truncate text-xs text-text-muted">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 md:block">
                  <span className="text-xs text-text-muted md:hidden">Role</span>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${roleStyles[member.role]}`}>{member.role}</span>
                </div>
                <div className="flex items-center justify-between gap-3 md:block">
                  <span className="text-xs text-text-muted md:hidden">Presence</span>
                  <span className="inline-flex items-center gap-2 text-xs text-text-secondary">
                    <span className={`size-2 rounded-full ${member.status === "Online" ? "bg-[#3C9A70]" : "bg-text-muted/40"}`} />
                    {member.status === "Online" ? "Online" : member.lastActive}
                  </span>
                </div>
                <div className="flex min-w-0 items-center justify-between gap-3 md:block">
                  <span className="text-xs text-text-muted md:hidden">Contribution</span>
                  <span className="truncate text-xs text-text-secondary md:block">{member.contribution}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-primary-subtle text-primary"><Search size={18} /></span>
            <h3 className="mt-3 text-sm font-semibold text-text-primary">No members found</h3>
            <p className="mt-1 text-sm text-text-muted">Try another name or change the filters.</p>
            <button type="button" onClick={() => { setQuery(""); setRole("All roles"); setStatus("All members"); }} className="mt-4 rounded-control px-3 py-2 text-sm font-medium text-primary hover:bg-primary-subtle">Clear filters</button>
          </div>
        )}

        <div className="flex flex-col gap-1 border-t border-border bg-surface-subtle/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-text-muted">Showing {members.length} of {DEMO_MEMBERS.length} members</p>
          <p className="text-xs text-text-muted">Workspace: {workspaceSlug.replaceAll("-", " ")}</p>
        </div>
      </section>

      <p className="flex items-start gap-2 text-xs leading-5 text-text-muted">
        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
        Member directory preview. Live membership, invitations and role changes will be connected to the workspace API in the backend milestone.
      </p>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail }: { icon: typeof Users; label: string; value: string; detail: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-text-secondary">{label}</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary"><Icon size={17} /></span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{detail}</p>
    </div>
  );
}

function FilterSelect({ value, onChange, label, options }: { value: string; onChange: (value: string) => void; label: string; options: string[] }) {
  return (
    <div className="relative min-w-0">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-control border border-border bg-surface px-3 pr-9 text-sm text-text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
      >
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
    </div>
  );
}
