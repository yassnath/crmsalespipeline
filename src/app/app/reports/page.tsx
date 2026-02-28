import { ReportsDashboard } from "@/components/reports/reports-dashboard";
import { PageHeader } from "@/components/shared/page-header";

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Reports" description="Pantau KPI sales, conversion funnel, dan revenue trend." />
      <ReportsDashboard />
    </div>
  );
}
