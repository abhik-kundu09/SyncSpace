import { Settings } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { SectionPlaceholder } from "@/components/app-shell/section-placeholder";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Settings" description="Workspace preferences and access controls will live here." />
      <SectionPlaceholder icon={Settings} title="Workspace settings" description="Update the workspace name, description, member roles and other preferences from this area." note="Settings are a visual placeholder until authentication and workspace APIs are implemented." />
    </div>
  );
}
