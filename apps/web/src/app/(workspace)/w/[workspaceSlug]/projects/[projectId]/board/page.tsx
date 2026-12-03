import { Suspense } from "react";
import { ProjectBoardClient } from "@/features/projects/components/project-board-client";

type PageProps = {
  params: Promise<{ workspaceSlug: string; projectId: string }>;
};

export default function ProjectBoardPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading board...</div>}>
      <ProjectBoardContent params={params} />
    </Suspense>
  );
}

async function ProjectBoardContent({ params }: PageProps) {
  const { workspaceSlug, projectId } = await params;

  return (
    <ProjectBoardClient
      workspaceSlug={workspaceSlug}
      projectId={projectId}
    />
  );
}
