import { NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedDealWhere } from "@/lib/auth/scope";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const rows = await prisma.deal.findMany({
    where: scopedDealWhere(auth.user.role, auth.user.id),
    include: {
      owner: { select: { name: true } },
      company: { select: { name: true } }
    },
    orderBy: { updatedAt: "desc" }
  });

  const csv = toCsv(
    rows.map((deal) => ({
      id: deal.id,
      title: deal.title,
      value: Number(deal.value),
      probability: deal.probability,
      stage: deal.stage,
      company: deal.company?.name ?? "",
      owner: deal.owner.name,
      expectedCloseDate: deal.expectedCloseDate.toISOString(),
      updatedAt: deal.updatedAt.toISOString()
    }))
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=solvix-deals.csv"
    }
  });
}
