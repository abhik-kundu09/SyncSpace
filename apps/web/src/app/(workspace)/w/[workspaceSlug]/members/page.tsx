import { Users } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { SectionPlaceholder } from "@/components/app-shell/section-placeholder";

export default function MembersPage() {
  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Members" description="Manage the people collaborating in this engineering workspace." />
      <SectionPlaceholder icon={Users} title="Bring your team together" description="Workspace members, invitations and role management will be available here. Owners and admins will be able to manage access." note="Role-based access will be enforced by the backend, not only by the UI." />
    </div>
  );
}
