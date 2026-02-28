import Link from "next/link";

import { OverviewDashboard } from "@/components/reports/overview-dashboard";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export default function AppOverviewPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Overview"
        description="Snapshot performa sales hari ini dan aktivitas pipeline terbaru."
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/app/leads?new=1">New Lead</Link>
            </Button>
            <Button asChild>
              <Link href="/app/deals?new=1">New Deal</Link>
            </Button>
          </div>
        }
      />
      <OverviewDashboard />
    </div>
  );
}
