import { NextRequest, NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { isPrivileged } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const canSeeAll = isPrivileged(auth.user.role) || auth.user.role === "VIEWER";

  const [companies, people] = await Promise.all([
    prisma.company.findMany({
      where: {
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
        ...(canSeeAll
          ? {}
          : {
              deals: {
                some: {
                  ownerId: auth.user.id
                }
              }
            })
      },
      include: {
        _count: {
          select: { people: true, deals: true }
        }
      },
      take: 100,
      orderBy: { name: "asc" }
    }),
    prisma.person.findMany({
      where: {
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
        ...(canSeeAll
          ? {}
          : {
              deals: {
                some: {
                  ownerId: auth.user.id
                }
              }
            })
      },
      include: {
        company: { select: { id: true, name: true } },
        deals: {
          select: { id: true, title: true, stage: true }
        },
        tasks: {
          where: { completedAt: null },
          select: { id: true, title: true, dueAt: true },
          take: 3
        }
      },
      take: 100,
      orderBy: { name: "asc" }
    })
  ]);

  return NextResponse.json({ companies, people });
}
