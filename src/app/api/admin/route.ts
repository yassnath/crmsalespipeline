import { NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { canManageSystem } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  if (!canManageSystem(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [users, logs] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    }),
    prisma.auditLog.findMany({
      include: {
        actor: {
          select: {
            name: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 50
    })
  ]);

  return NextResponse.json({ users, logs });
}
