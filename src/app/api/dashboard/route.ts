import { NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedDealWhere, scopedLeadWhere, scopedTaskWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const leadScope = scopedLeadWhere(auth.user.role, auth.user.id);
  const dealScope = scopedDealWhere(auth.user.role, auth.user.id);
  const taskScope = scopedTaskWhere(auth.user.role, auth.user.id);

  const [leads, activeDeals, overdueTasks, recentDeals] = await Promise.all([
    prisma.lead.count({ where: leadScope }),
    prisma.deal.count({
      where: {
        ...dealScope,
        stage: {
          in: ["NEW", "QUALIFIED", "PROPOSAL", "NEGOTIATION"]
        }
      }
    }),
    prisma.task.count({
      where: {
        ...taskScope,
        completedAt: null,
        dueAt: { lt: new Date() }
      }
    }),
    prisma.deal.findMany({
      where: dealScope,
      include: {
        company: { select: { name: true } },
        owner: { select: { name: true } }
      },
      orderBy: { updatedAt: "desc" },
      take: 6
    })
  ]);

  return NextResponse.json({
    stats: {
      leads,
      activeDeals,
      overdueTasks
    },
    recentDeals
  });
}
