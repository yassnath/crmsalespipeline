import { NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" }
  });

  return NextResponse.json(users);
}
