import { CreateLeadDialog } from "@/components/leads/create-lead-dialog";
import { LeadsTable } from "@/components/leads/leads-table";
import { PageHeader } from "@/components/shared/page-header";

export default function LeadsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Leads"
        description="Kelola lead dari berbagai channel, lakukan follow-up cepat, dan konversi ke deal."
        action={<CreateLeadDialog />}
      />
      <LeadsTable />
    </div>
  );
}
