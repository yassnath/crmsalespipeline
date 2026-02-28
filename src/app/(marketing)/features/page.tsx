import { Check, Command, KanbanSquare, MessageSquareHeart, ScrollText, ShieldCheck, Table2, Workflow } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const featureGroups = [
  {
    title: "Sales flow",
    icon: Workflow,
    items: ["Leads + conversion flow", "Deals pipeline + probability", "Tasks inbox today/upcoming/overdue"]
  },
  {
    title: "Communication",
    icon: MessageSquareHeart,
    items: ["Quick action Call/WhatsApp/Email", "Timeline aktivitas terpusat", "Follow-up notes dengan sanitasi aman"]
  },
  {
    title: "Execution",
    icon: ScrollText,
    items: ["Quote builder + print layout", "Status tracking Draft/Sent/Accepted/Rejected", "Public share token untuk quote"]
  },
  {
    title: "Insights",
    icon: Table2,
    items: ["Table dengan filter + bulk", "Recharts KPI & trend", "CSV export leads/deals/quotes"]
  },
  {
    title: "Ops quality",
    icon: ShieldCheck,
    items: ["RBAC role ADMIN/MANAGER/SALES/VIEWER", "Audit logs", "IDOR guard + Zod validation everywhere"]
  },
  {
    title: "Productivity",
    icon: Command,
    items: ["Command palette Ctrl/Cmd+K", "Keyboard shortcuts desktop", "Responsive shell mobile/tablet/desktop"]
  }
];

export default function FeaturesPage() {
  return (
    <div className="container space-y-8 py-12 md:py-16">
      <div className="space-y-4">
        <Badge>Features</Badge>
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">All-in-one workflow for modern sales teams</h1>
        <p className="max-w-3xl text-muted-foreground">
          Solvix CRM dirancang untuk aktivitas real: follow-up cepat di mobile, review pipeline di tablet, dan operasi penuh di desktop.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {featureGroups.map((group) => (
          <Card key={group.title} className="h-full">
            <CardHeader className="flex flex-row items-center gap-3 space-y-0">
              <div className="rounded-xl bg-primary/12 p-2 text-primary">
                <group.icon className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">{group.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {group.items.map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 text-success" />
                  <span>{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KanbanSquare className="h-5 w-5 text-primary" />
            Built for converting pipeline, not just tracking it
          </CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
