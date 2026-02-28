import { DealDetail } from "@/components/deals/deal-detail";
import { PageHeader } from "@/components/shared/page-header";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function DealDetailPage({ params }: Params) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageHeader title="Deal detail" description="Kelola stage progression, aktivitas, task, dan quote." />
      <DealDetail dealId={id} />
    </div>
  );
}
