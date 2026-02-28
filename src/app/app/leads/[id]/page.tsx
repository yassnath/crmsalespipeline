import { LeadDetail } from "@/components/leads/lead-detail";
import { PageHeader } from "@/components/shared/page-header";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function LeadDetailPage({ params }: Params) {
  const { id } = await params;
  return (
    <div className="space-y-4">
      <PageHeader title="Lead detail" description="Timeline, quick actions, notes, dan conversion flow." />
      <LeadDetail leadId={id} />
    </div>
  );
}
