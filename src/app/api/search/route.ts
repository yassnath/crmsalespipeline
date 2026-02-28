import { NextRequest, NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { isPrivileged } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) {
    return NextResponse.json({ leads: [], contacts: [], deals: [] });
  }

  const canSeeAll = isPrivileged(auth.user.role) || auth.user.role === "VIEWER";

  const [leads, contacts, deals] = await Promise.all([
    prisma.lead.findMany({
      where: {
        name: { contains: query, mode: "insensitive" },
        ...(canSeeAll ? {} : { ownerId: auth.user.id })
      },
      select: { id: true, name: true },
      take: 8
    }),
    prisma.person.findMany({
      where: {
        name: { contains: query, mode: "insensitive" },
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
      select: { id: true, name: true },
      take: 8
    }),
    prisma.deal.findMany({
      where: {
        title: { contains: query, mode: "insensitive" },
        ...(canSeeAll ? {} : { ownerId: auth.user.id })
      },
      select: { id: true, title: true },
      take: 8
    })
  ]);

  return NextResponse.json({
    leads,
    contacts,
    deals
  });
}
