import { NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedLeadWhere } from "@/lib/auth/scope";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const rows = await prisma.lead.findMany({
    where: scopedLeadWhere(auth.user.role, auth.user.id),
    include: {
      owner: { select: { name: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const csv = toCsv(
    rows.map((lead) => ({
      id: lead.id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      source: lead.source,
      status: lead.status,
      owner: lead.owner.name,
      nextFollowUpAt: lead.nextFollowUpAt?.toISOString() ?? "",
      createdAt: lead.createdAt.toISOString()
    }))
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=solvix-leads.csv"
    }
  });
}
