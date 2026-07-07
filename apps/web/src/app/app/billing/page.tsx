import { PricingTable } from "@/components/pricing-table";
import { PageHeader } from "@/components/page-header";
import { getSubscription } from "@/lib/api/billing";
import { workspaceId } from "@/lib/demo-data";

export default async function BillingPage() {
  const subscription = await getSubscription(workspaceId);
  return (
    <>
      <PageHeader title="Billing" eyebrow={`Crypto billing: ${subscription.plan}`} />
      <PricingTable />
    </>
  );
}
