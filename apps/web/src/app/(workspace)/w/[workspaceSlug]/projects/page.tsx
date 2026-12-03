import { Suspense } from "react";
import { ProjectsPageClient } from "@/features/projects/components/projects-page-client";

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
};

export default function ProjectsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading projects...</div>}>
      <ProjectsContent params={params} />
    </Suspense>
  );
}

async function ProjectsContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  return <ProjectsPageClient workspaceSlug={workspaceSlug} />;
}
