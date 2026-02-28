"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, Download } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { idrFormatter } from "@/lib/utils";

type ReportsPayload = {
  kpi: {
    totalLeads: number;
    conversionRate: number;
    pipelineValue: number;
    wonRevenue: number;
  };
  leadsBySource: Array<{ source: string; total: number }>;
  dealsByStage: Array<{ stage: string; total: number }>;
  revenueTrend: Array<{ date: string; revenue: number }>;
};

export function ReportsDashboard() {
  const [range, setRange] = useState("30");

  const query = useQuery<ReportsPayload>({
    queryKey: ["reports", range],
    queryFn: async () => {
      const res = await fetch(`/api/reports?range=${range}`);
      if (!res.ok) {
        throw new Error("Failed loading reports");
      }
      return res.json();
    }
  });

  const data = query.data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge className="rounded-full">
            <BarChart3 className="mr-1 h-3.5 w-3.5" />
            Performance
          </Badge>
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7d</SelectItem>
              <SelectItem value="30">30d</SelectItem>
              <SelectItem value="90">90d</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/api/export/leads">
              <Download className="h-4 w-4" />
              Export Leads
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/api/export/deals">
              <Download className="h-4 w-4" />
              Export Deals
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/api/export/quotes">
              <Download className="h-4 w-4" />
              Export Quotes
            </a>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Total leads" value={String(data?.kpi.totalLeads ?? 0)} />
        <KpiCard title="Conversion rate" value={`${data?.kpi.conversionRate ?? 0}%`} />
        <KpiCard title="Pipeline value" value={idrFormatter.format(data?.kpi.pipelineValue ?? 0)} />
        <KpiCard title="Won revenue" value={idrFormatter.format(data?.kpi.wonRevenue ?? 0)} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Leads by source</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.leadsBySource ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="source" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deals by stage</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.dealsByStage ?? []} dataKey="total" nameKey="stage" cx="50%" cy="50%" outerRadius={92} fill="hsl(var(--primary))" />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue trend</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.revenueTrend ?? []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1_000_000)}jt`} />
              <Tooltip formatter={(value) => idrFormatter.format(Number(value))} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="space-y-1 p-5">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="font-display text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
