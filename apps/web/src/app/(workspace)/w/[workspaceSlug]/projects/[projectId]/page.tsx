import { Suspense } from "react";
import { ProjectOverviewClient } from "@/features/projects/components/project-overview-client";

type PageProps = {
  params: Promise<{ workspaceSlug: string; projectId: string }>;
};

export default function ProjectOverviewPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading project...</div>}>
      <ProjectOverviewContent params={params} />
    </Suspense>
  );
}

async function ProjectOverviewContent({ params }: PageProps) {
  const { workspaceSlug, projectId } = await params;

  return (
    <ProjectOverviewClient
      workspaceSlug={workspaceSlug}
      projectId={projectId}
    />
  );
}
