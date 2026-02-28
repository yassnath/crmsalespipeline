import { NextRequest, NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedDealWhere } from "@/lib/auth/scope";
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
  const scope = scopedDealWhere(auth.user.role, auth.user.id);

  const deal = await prisma.deal.findFirst({
    where: {
      id,
      ...scope
    },
    include: {
      owner: { select: { id: true, name: true, role: true } },
      company: true,
      person: true,
      activities: {
        orderBy: { createdAt: "desc" },
        take: 50
      },
      tasks: {
        orderBy: { dueAt: "asc" },
        take: 20
      },
      quotes: {
        orderBy: { createdAt: "desc" },
        include: {
          items: true
        }
      }
    }
  });

  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  return NextResponse.json(deal);
}
