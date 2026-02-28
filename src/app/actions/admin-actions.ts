"use server";

import { hash } from "bcryptjs";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { writeAuditLog } from "@/lib/audit";
import { getAuthSession } from "@/lib/auth/session";
import { canManageSystem } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";
import { userInputSchema } from "@/lib/validation/schemas";

async function requireAdmin() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const role = session.user.role as Role;
  if (!canManageSystem(role)) {
    throw new Error("Forbidden");
  }

  return {
    id: session.user.id
  };
}

export async function createUserAction(input: unknown) {
  const actor = await requireAdmin();
  const parsed = userInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() }
  });
  if (existing) {
    return { ok: false, message: "Email sudah terdaftar." };
  }

  const passwordHash = await hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: parsed.data.role,
      passwordHash
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "user.create",
    entityType: "user",
    entityId: user.id
  });

  revalidatePath("/admin");
  return { ok: true };
}

const changeRoleSchema = z.object({
  userId: z.string().cuid(),
  role: z.nativeEnum(Role)
});

export async function changeUserRoleAction(input: unknown) {
  const actor = await requireAdmin();
  const parsed = changeRoleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Input role tidak valid." };
  }

  await prisma.user.update({
    where: { id: parsed.data.userId },
    data: { role: parsed.data.role }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "user.role_change",
    entityType: "user",
    entityId: parsed.data.userId,
    metadata: { role: parsed.data.role }
  });

  revalidatePath("/admin");
  return { ok: true };
}
