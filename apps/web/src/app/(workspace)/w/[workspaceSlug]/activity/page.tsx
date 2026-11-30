import { Activity } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { SectionPlaceholder } from "@/components/app-shell/section-placeholder";

export default function ActivityPage() {
  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Activity" description="Follow the changes, decisions and progress happening across your team." />
      <SectionPlaceholder icon={Activity} title="Your activity feed will appear here" description="Project changes, document edits, task updates and member activity will be collected in this timeline." note="Activity entries will come from persisted backend events, not hardcoded notifications." />
    </div>
  );
}
