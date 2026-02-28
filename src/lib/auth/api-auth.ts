import { NextResponse } from "next/server";
import { Role } from "@prisma/client";

import { getAuthSession } from "@/lib/auth/session";

export async function requireApiAuth() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    };
  }

  return {
    ok: true as const,
    user: {
      id: session.user.id,
      role: session.user.role as Role,
      name: session.user.name ?? "User"
    }
  };
}
