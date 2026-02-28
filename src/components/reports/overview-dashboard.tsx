"use client";

import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, BriefcaseBusiness, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { idrFormatter } from "@/lib/utils";

type DashboardPayload = {
  stats: {
    leads: number;
    activeDeals: number;
    overdueTasks: number;
  };
  recentDeals: Array<{
    id: string;
    title: string;
    stage: string;
    value: string;
    company: { name: string } | null;
    owner: { name: string };
  }>;
};

export function OverviewDashboard() {
  const prefersReduced = useReducedMotion();
  const query = useQuery<DashboardPayload>({
    queryKey: ["overview-dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard");
      if (!res.ok) {
        throw new Error("Failed loading dashboard");
      }
      return res.json();
    }
  });

  const stats = query.data?.stats;

  const cards = [
    {
      title: "Leads",
      value: stats?.leads ?? 0,
      icon: Users
    },
    {
      title: "Active Deals",
      value: stats?.activeDeals ?? 0,
      icon: BriefcaseBusiness
    },
    {
      title: "Overdue Tasks",
      value: stats?.overdueTasks ?? 0,
      icon: AlertTriangle
    }
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
          >
            <Card>
              <CardContent className="p-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                  <card.icon className="h-4 w-4 text-primary" />
                </div>
                <p className="font-display text-3xl font-bold">{card.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Recent deal movements
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(query.data?.recentDeals ?? []).map((deal) => (
            <Link key={deal.id} href={`/app/deals/${deal.id}`} className="flex items-center justify-between rounded-xl border bg-background p-3">
              <div>
                <p className="font-semibold">{deal.title}</p>
                <p className="text-xs text-muted-foreground">
                  {deal.company?.name ?? "No company"} • {deal.owner.name}
                </p>
              </div>
              <div className="text-right">
                <Badge>{deal.stage}</Badge>
                <p className="mt-1 text-xs text-muted-foreground">{idrFormatter.format(Number(deal.value))}</p>
              </div>
            </Link>
          ))}
          {!query.data?.recentDeals.length ? <p className="text-sm text-muted-foreground">No recent deals.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
