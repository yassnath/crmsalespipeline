import { Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth/auth-config";
import { hasMinRole } from "@/lib/auth/rbac";

export async function getAuthSession() {
  return getServerSession(authOptions);
}

export async function requireAuth() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/auth/sign-in");
  }

  return session;
}

export async function requireRole(minRole: Role) {
  const session = await requireAuth();
  const role = (session.user.role as Role) ?? "VIEWER";
  if (!hasMinRole(role, minRole)) {
    redirect("/app");
  }

  return session;
}
