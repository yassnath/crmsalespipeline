import { NextRequest, NextResponse } from "next/server";
import { subDays, startOfDay, format } from "date-fns";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedDealWhere, scopedLeadWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const rangeRaw = request.nextUrl.searchParams.get("range") ?? "30";
  const range = Number(rangeRaw);
  const days = [7, 30, 90].includes(range) ? range : 30;
  const startDate = startOfDay(subDays(new Date(), days - 1));

  const leadScope = scopedLeadWhere(auth.user.role, auth.user.id);
  const dealScope = scopedDealWhere(auth.user.role, auth.user.id);

  const [totalLeads, convertedLeads, pipelineDeals, wonDeals, leadsBySourceRaw, dealsByStageRaw, wonDealsSeries] = await Promise.all([
    prisma.lead.count({
      where: {
        ...leadScope,
        createdAt: { gte: startDate }
      }
    }),
    prisma.lead.count({
      where: {
        ...leadScope,
        status: "CONVERTED",
        createdAt: { gte: startDate }
      }
    }),
    prisma.deal.aggregate({
      _sum: { value: true },
      where: {
        ...dealScope,
        stage: { notIn: ["WON", "LOST"] }
      }
    }),
    prisma.deal.aggregate({
      _sum: { value: true },
      where: {
        ...dealScope,
        stage: "WON",
        updatedAt: { gte: startDate }
      }
    }),
    prisma.lead.groupBy({
      by: ["source"],
      where: {
        ...leadScope,
        createdAt: { gte: startDate }
      },
      _count: { source: true }
    }),
    prisma.deal.groupBy({
      by: ["stage"],
      where: dealScope,
      _count: { stage: true }
    }),
    prisma.deal.findMany({
      where: {
        ...dealScope,
        stage: "WON",
        updatedAt: { gte: startDate }
      },
      select: {
        value: true,
        updatedAt: true
      }
    })
  ]);

  const trendMap = new Map<string, number>();
  for (let i = 0; i < days; i += 1) {
    const key = format(subDays(new Date(), days - i - 1), "yyyy-MM-dd");
    trendMap.set(key, 0);
  }

  wonDealsSeries.forEach((deal) => {
    const key = format(deal.updatedAt, "yyyy-MM-dd");
    const current = trendMap.get(key) ?? 0;
    trendMap.set(key, current + Number(deal.value));
  });

  const leadsBySource = leadsBySourceRaw.map((item) => ({
    source: item.source,
    total: item._count.source
  }));

  const dealsByStage = dealsByStageRaw.map((item) => ({
    stage: item.stage,
    total: item._count.stage
  }));

  const revenueTrend = Array.from(trendMap.entries()).map(([date, value]) => ({
    date,
    revenue: value
  }));

  return NextResponse.json({
    kpi: {
      totalLeads,
      conversionRate: totalLeads === 0 ? 0 : Math.round((convertedLeads / totalLeads) * 100),
      pipelineValue: Number(pipelineDeals._sum.value ?? 0),
      wonRevenue: Number(wonDeals._sum.value ?? 0)
    },
    leadsBySource,
    dealsByStage,
    revenueTrend
  });
}
