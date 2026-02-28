import { NextRequest, NextResponse } from "next/server";
import { DealStage } from "@prisma/client";
import { z } from "zod";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedDealWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

const filterSchema = z.object({
  q: z.string().optional(),
  stage: z.nativeEnum(DealStage).optional(),
  ownerId: z.string().cuid().optional()
});

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const parsed = filterSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const { q, stage, ownerId } = parsed.data;
  const scope = scopedDealWhere(auth.user.role, auth.user.id);

  const items = await prisma.deal.findMany({
    where: {
      ...scope,
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
      ...(stage ? { stage } : {}),
      ...(ownerId && (auth.user.role === "ADMIN" || auth.user.role === "MANAGER") ? { ownerId } : {})
    },
    include: {
      owner: { select: { id: true, name: true } },
      company: { select: { id: true, name: true } },
      person: { select: { id: true, name: true } },
      tags: {
        include: { tag: true }
      }
    },
    orderBy: { updatedAt: "desc" }
  });

  return NextResponse.json(items);
}
