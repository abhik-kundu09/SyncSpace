import { Suspense } from "react";
import { InvitationAcceptClient } from "@/features/auth/components/invitation-accept-client";

type InvitePageProps = {
  params: Promise<{ token: string }>;
};

export default function InvitePage({ params }: InvitePageProps) {
  return (
    <Suspense
      fallback={
        <main
          className="flex min-h-screen items-center justify-center bg-canvas px-4 text-text-secondary"
          aria-label="Loading invitation"
        >
          Loading invitation…
        </main>
      }
    >
      <InviteContent params={params} />
    </Suspense>
  );
}

async function InviteContent({ params }: InvitePageProps) {
  const { token } = await params;
  return <InvitationAcceptClient token={token} />;
}
