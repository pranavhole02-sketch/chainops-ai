import { PricingTable } from "@/components/pricing-table";
import { PageHeader } from "@/components/page-header";
import { getSubscription } from "@/lib/api/billing";
import { getActiveWorkspaceId } from "@/lib/workspace";

export default async function BillingPage() {
  const workspaceId = await getActiveWorkspaceId();
  const subscription = await getSubscription(workspaceId);
  return (
    <>
      <PageHeader title="Billing" eyebrow={`Crypto billing: ${subscription.plan}`} />
      <PricingTable workspaceId={workspaceId} />
    </>
  );
}
