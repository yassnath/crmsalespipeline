import { NextRequest, NextResponse } from "next/server";
import { QuoteStatus } from "@prisma/client";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { isPrivileged } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const statusRaw = request.nextUrl.searchParams.get("status");
  const status = statusRaw && Object.values(QuoteStatus).includes(statusRaw as QuoteStatus) ? (statusRaw as QuoteStatus) : undefined;
  const canSeeAll = isPrivileged(auth.user.role) || auth.user.role === "VIEWER";

  const items = await prisma.quote.findMany({
    where: {
      ...(status ? { status: status as any } : {}),
      ...(canSeeAll ? {} : { deal: { ownerId: auth.user.id } })
    },
    include: {
      deal: { select: { id: true, title: true, stage: true, ownerId: true } },
      items: true,
      tokens: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(items);
}
