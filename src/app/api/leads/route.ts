import { NextRequest, NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedLeadWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import { leadFilterSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = leadFilterSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const { q, status, source, ownerId, page, pageSize } = parsed.data;
  const baseScope = scopedLeadWhere(auth.user.role, auth.user.id);

  const where = {
    ...baseScope,
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
    ...(status ? { status } : {}),
    ...(source ? { source } : {}),
    ...(ownerId && (auth.user.role === "ADMIN" || auth.user.role === "MANAGER") ? { ownerId } : {})
  };

  const [items, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: {
        owner: {
          select: { id: true, name: true }
        },
        tags: {
          include: {
            tag: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize
    }),
    prisma.lead.count({ where })
  ]);

  return NextResponse.json({
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize)
    }
  });
}
