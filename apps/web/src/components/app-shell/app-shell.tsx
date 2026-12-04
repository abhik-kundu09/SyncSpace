"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Check,
  ChevronDown,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  Search,
  Settings,
  Users,
  X,
  Moon,
  Sun,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { useTheme } from "next-themes";
import { API_BASE_URL, authClient } from "@/lib/auth-client";

type AppShellProps = { children: ReactNode };
type NavItem = { label: string; href: string; icon: LucideIcon };

type WorkspaceItem = { name: string; slug: string; initials: string; detail: string };

type WorkspaceListPayload = {
  data?: { workspaces?: Array<{ name: string; slug: string; role: string; memberCount: number }> };
};

function initialsFor(value: string) {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "SS";
}

function getWorkspaceSlug(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  return segments[0] === "w" && segments[1] ? segments[1] : "smart-campus-ai";
}

function WorkspaceSwitcher({ slug, onNavigate }: { slug: string; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const current = workspaces.find((workspace) => workspace.slug === slug) ?? {
    name: slug.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
    slug,
    initials: initialsFor(slug),
    detail: "Workspace",
  };

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/v1/workspaces`, { credentials: "include", cache: "no-store" })
      .then(async (response) => response.ok ? await response.json() as WorkspaceListPayload : null)
      .then((payload) => {
        if (!active || !payload?.data?.workspaces) return;
        setWorkspaces(payload.data.workspaces.map((workspace) => ({
          name: workspace.name,
          slug: workspace.slug,
          initials: initialsFor(workspace.name),
          detail: `${workspace.memberCount} ${workspace.memberCount === 1 ? "member" : "members"}`,
        })));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex w-full items-center gap-3 rounded-card border border-border bg-surface p-3 text-left shadow-sm transition hover:bg-surface-subtle"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-xs font-semibold text-primary">
          {current.initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-text-primary">{current.name}</span>
          <span className="mt-0.5 block truncate text-xs text-text-muted">{current.detail}</span>
        </span>
        <ChevronDown size={16} className={`shrink-0 text-text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <button aria-label="Close workspace menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute left-0 top-[calc(100%+8px)] z-40 w-full min-w-[250px] rounded-card border border-border bg-surface p-2 shadow-popover">
            <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">Your workspaces</p>
            {workspaces.map((workspace) => (
              <Link
                key={workspace.slug}
                role="menuitem"
                href={`/w/${workspace.slug}`}
                onClick={() => { setOpen(false); onNavigate?.(); }}
                className={`flex items-center gap-3 rounded-control px-2 py-2.5 transition hover:bg-surface-subtle ${workspace.slug === current.slug ? "bg-primary-subtle" : ""}`}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-[10px] font-semibold text-text-secondary">{workspace.initials}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-text-primary">{workspace.name}</span>
                  <span className="block truncate text-xs text-text-muted">{workspace.detail}</span>
                </span>
                {workspace.slug === current.slug && <Check size={15} className="text-primary" />}
              </Link>
            ))}
            <div className="my-2 border-t border-border" />
            <Link href="/onboarding" role="menuitem" onClick={() => { setOpen(false); onNavigate?.(); }} className="flex items-center gap-2 rounded-control px-2 py-2 text-xs font-medium text-primary hover:bg-primary-subtle">
              Create a workspace
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function SidebarContent({ slug, onNavigate }: { slug: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const displayName = session?.user.name || "SyncSpace member";
  const initials = initialsFor(displayName);
  const base = `/w/${slug}`;
  const items: NavItem[] = [
    { label: "Overview", href: base, icon: LayoutDashboard },
    { label: "Projects", href: `${base}/projects`, icon: FolderKanban },
    { label: "Documents", href: `${base}/documents`, icon: FileText },
    { label: "Activity", href: `${base}/activity`, icon: Activity },
    { label: "Members", href: `${base}/members`, icon: Users },
  ];

  return (
    <div className="flex h-full flex-col gap-7">
      <WorkspaceSwitcher slug={slug} onNavigate={onNavigate} />

      <nav aria-label="Workspace navigation" className="space-y-1">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-text-muted">Workspace</p>
        {items.map(({ label, href, icon: Icon }) => {
          const active = href === base ? pathname === base : pathname.startsWith(href);
          return (
            <Link
              key={label}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-control px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-primary-subtle font-semibold text-primary"
                  : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
              }`}
            >
              <Icon size={17} strokeWidth={active ? 2.1 : 1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-1">
        <Link href={`${base}/settings`} onClick={onNavigate} className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm text-text-secondary transition hover:bg-surface-subtle hover:text-text-primary">
          <Settings size={17} /> Settings
        </Link>
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex items-center gap-3 rounded-card bg-surface-subtle/70 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#DDE9E3] text-xs font-semibold text-[#28594D]">{initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-text-primary">{displayName}</span>
              <span className="block truncate text-xs text-text-muted">{session?.user.email || "Signed in"}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const nextTheme = isDark ? "light" : "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={mounted ? `Switch to ${nextTheme} theme` : "Change color theme"}
      title={mounted ? `Switch to ${nextTheme} theme` : "Change color theme"}
      onClick={() => setTheme(nextTheme)}
      className="flex size-8 shrink-0 items-center justify-center rounded-control text-text-secondary transition hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:size-9 sm:hidden"
    >
      {mounted ? <Icon size={18} strokeWidth={1.8} /> : <span aria-hidden="true" className="size-[18px]" />}
    </button>
  );
}

function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-8 shrink-0 items-center justify-center rounded-control text-text-secondary transition hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:size-9"
      >
        <Bell size={18} />
        {!read && <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary ring-2 ring-surface" />}
      </button>

      {open && portalTarget && createPortal(
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-[60] cursor-default bg-black/10"
            onClick={() => setOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
            className="fixed left-3 right-3 top-16 z-[61] mx-auto max-h-[min(72dvh,560px)] w-auto max-w-[420px] overflow-y-auto overscroll-contain rounded-card border border-border bg-surface p-3 shadow-popover sm:left-auto sm:right-6 sm:top-20 sm:mx-0 sm:w-[360px] sm:p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-text-primary">Notifications</h2>
                <p className="mt-0.5 text-xs text-text-muted">Your latest workspace updates</p>
              </div>
              <button
                type="button"
                onClick={() => setRead(true)}
                className="shrink-0 rounded-md px-1 py-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                Mark all read
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              <div className={`flex min-w-0 gap-3 rounded-control p-2.5 ${read ? "" : "bg-primary-subtle/70"}`}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E6EEF8] text-[10px] font-semibold text-[#35658C]">SK</span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm leading-5 text-text-primary"><span className="font-semibold">Sarah</span> mentioned you in <span className="font-medium">System Architecture</span>.</p>
                  <p className="mt-1 text-xs text-text-muted">12 minutes ago</p>
                </div>
              </div>
              <div className="flex min-w-0 gap-3 rounded-control p-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F5EBDD] text-[10px] font-semibold text-[#8A5A16]">JM</span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm leading-5 text-text-primary"><span className="font-semibold">Jordan</span> moved <span className="font-medium">API integration</span> to review.</p>
                  <p className="mt-1 text-xs text-text-muted">38 minutes ago</p>
                </div>
              </div>
            </div>
          </section>
        </>,
        portalTarget
      )}
    </>
  );
}

function ProfileMenu({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const displayName = session?.user.name || "SyncSpace member";
  const email = session?.user.email || "";
  const initials = initialsFor(displayName);

  async function handleSignOut() {
    await authClient.signOut();
    setOpen(false);
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="relative">
      <button type="button" aria-label="Open profile menu" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex shrink-0 items-center gap-1 rounded-full p-0.5 transition hover:bg-surface-subtle sm:gap-2 sm:p-1 sm:pr-2">
        <span className="flex size-8 items-center justify-center rounded-full bg-[#DDE9E3] text-[11px] font-semibold text-[#28594D]">{initials}</span>
        <ChevronDown size={14} className="hidden text-text-muted sm:block" />
      </button>
      {open && (
        <>
          <button aria-label="Close profile menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+10px)] z-40 w-60 rounded-card border border-border bg-surface p-2 shadow-popover">
            <div className="px-2 py-2">
              <p className="truncate text-sm font-semibold text-text-primary">{displayName}</p>
              <p className="truncate text-xs text-text-muted">{email}</p>
            </div>
            <div className="my-1 border-t border-border" />
            <Link href={`/w/${slug}/settings`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-control px-2 py-2 text-sm text-text-secondary hover:bg-surface-subtle hover:text-text-primary">
              <Settings size={15} /> Workspace settings
            </Link>
            <button type="button" onClick={handleSignOut} className="flex w-full items-center gap-2 rounded-control px-2 py-2 text-left text-sm text-danger-fg hover:bg-danger-bg">
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function SearchPalette({ slug, open, onClose }: { slug: string; open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const options = [
    { label: "Workspace overview", detail: "Go to overview", href: `/w/${slug}`, icon: LayoutDashboard },
    { label: "Projects", detail: "Browse team projects", href: `/w/${slug}/projects`, icon: FolderKanban },
    { label: "Documents", detail: "Find project documents", href: `/w/${slug}/documents`, icon: FileText },
    { label: "Activity", detail: "Review recent updates", href: `/w/${slug}/activity`, icon: Activity },
    { label: "Members", detail: "View workspace members", href: `/w/${slug}/members`, icon: Users },
  ];
  const filtered = options.filter((option) => `${option.label} ${option.detail}`.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-[#101816]/45 px-4 pt-[15vh] backdrop-blur-[2px]" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Search SyncSpace" className="w-full max-w-xl overflow-hidden rounded-dialog border border-border bg-surface shadow-popover" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search size={18} className="text-text-muted" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages and workspace…" className="h-14 min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted" />
          <button type="button" onClick={onClose} className="rounded-md border border-border px-2 py-1 text-[10px] text-text-muted">ESC</button>
        </div>
        <div className="p-2">
          <p className="px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">Quick navigation</p>
          {filtered.length ? filtered.map(({ label, detail, href, icon: Icon }) => (
            <Link key={href} href={href} onClick={onClose} className="flex items-center gap-3 rounded-control px-3 py-2.5 hover:bg-surface-subtle">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary-subtle text-primary"><Icon size={16} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-text-primary">{label}</span>
                <span className="block text-xs text-text-muted">{detail}</span>
              </span>
            </Link>
          )) : <p className="px-3 py-6 text-center text-sm text-text-muted">No matching pages.</p>}
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const slug = getWorkspaceSlug(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-canvas text-text-primary">
      <header className="sticky top-0 z-40 flex h-14 min-w-0 items-center justify-between gap-1.5 border-b border-border bg-surface px-2.5 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="flex size-8 shrink-0 items-center justify-center rounded-control text-text-secondary transition hover:bg-surface-subtle sm:size-9 lg:hidden">
            <Menu size={19} />
          </button>
          <Link href={`/w/${slug}`} className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white sm:size-9"><Layers3 size={19} strokeWidth={1.9} /></span>
            <span className="shrink-0">
              <span className="block whitespace-nowrap text-[15px] font-semibold tracking-tight text-text-primary">SyncSpace</span>
              <span className="hidden text-[11px] text-text-muted lg:block">Work together. Stay in sync.</span>
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search workspace" className="hidden h-9 w-48 items-center gap-2 rounded-control border border-border bg-surface-subtle/70 px-3 text-left text-xs text-text-muted transition hover:bg-surface-subtle md:flex lg:w-60">
            <Search size={15} /> <span className="min-w-0 flex-1 truncate">Search workspace</span><kbd className="shrink-0 rounded border border-border bg-surface px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>
          </button>
          <NotificationMenu />
          <MobileThemeToggle />
          <div className="hidden h-6 border-l border-border sm:block" />
          <div className="hidden sm:block"><ThemeSwitcher /></div>
          <ProfileMenu slug={slug} />
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full min-w-0 max-w-[1680px] sm:min-h-[calc(100vh-4rem)]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[248px] shrink-0 border-r border-border bg-surface px-5 py-6 lg:block">
          <SidebarContent slug={slug} />
        </aside>
        <main className="min-w-0 flex-1 overflow-x-clip px-3 py-5 sm:px-6 sm:py-8 lg:px-9">
          <div className="mx-auto w-full min-w-0 max-w-[1440px]">{children}</div>
        </main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-[#101816]/45 lg:hidden" onMouseDown={() => setMobileOpen(false)}>
          <aside className="flex h-full w-[min(310px,86vw)] flex-col bg-surface p-5 shadow-popover" onMouseDown={(event) => event.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <Link href={`/w/${slug}`} className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white"><Layers3 size={18} /></span>
                <span className="text-sm font-semibold">SyncSpace</span>
              </Link>
              <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="flex size-8 items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle"><X size={18} /></button>
            </div>
            <SidebarContent slug={slug} onNavigate={() => setMobileOpen(false)} />
            <div className="mt-5 border-t border-border pt-4 sm:hidden"><ThemeSwitcher /></div>
          </aside>
        </div>
      )}

      {searchOpen && <SearchPalette slug={slug} open={true} onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
