import { NextRequest, NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedLeadWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: NextRequest, { params }: Params) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await params;
  const scope = scopedLeadWhere(auth.user.role, auth.user.id);

  const lead = await prisma.lead.findFirst({
    where: {
      id,
      ...scope
    },
    include: {
      owner: { select: { id: true, name: true, role: true } },
      tags: { include: { tag: true } },
      leadNotes: {
        orderBy: { createdAt: "desc" },
        take: 20
      },
      activities: {
        orderBy: { createdAt: "desc" },
        take: 50
      },
      tasks: {
        orderBy: { dueAt: "asc" },
        take: 20
      },
      deal: {
        select: { id: true, title: true, stage: true, value: true }
      }
    }
  });

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  return NextResponse.json(lead);
}
