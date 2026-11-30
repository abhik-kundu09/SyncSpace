import { FileText, Search } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { SectionPlaceholder } from "@/components/app-shell/section-placeholder";

export default function DocumentsPage() {
  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Documents" description="Project plans, architecture notes and shared engineering knowledge in one place." />
      <div className="mb-5 flex max-w-md items-center gap-2 rounded-control border border-border bg-surface px-3 py-2.5 text-sm text-text-muted"><Search size={16} /> Search documents</div>
      <SectionPlaceholder icon={FileText} title="Your document library is taking shape" description="Shared project documents will appear here. Open a project to create its first collaborative document." note="The TipTap + Yjs editor will be added after the application shell and workspace data layer." />
    </div>
  );
}
