import { WalletConnectionPanel } from "@/components/wallet-connection-panel";
import { PageHeader } from "@/components/page-header";
import { workspaceId as fallbackWorkspaceId } from "@/lib/demo-data";

export default async function OnboardingPage({
  searchParams
}: {
  searchParams: Promise<{ workspaceId?: string }>;
}) {
  const params = await searchParams;
  const workspaceId = params.workspaceId ?? fallbackWorkspaceId;

  return (
    <>
      <PageHeader title="Onboarding" eyebrow="Workspace setup" />
      <WalletConnectionPanel workspaceId={workspaceId} />
    </>
  );
}
