import { CreateDealDialog } from "@/components/deals/create-deal-dialog";
import { DealsBoard } from "@/components/deals/deals-board";
import { PageHeader } from "@/components/shared/page-header";

export default function DealsPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Deals" description="Pantau pipeline penjualan dan dorong tiap peluang ke stage berikutnya." action={<CreateDealDialog />} />
      <DealsBoard />
    </div>
  );
}
