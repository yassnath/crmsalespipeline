"use server";

import { Role } from "@prisma/client";
import { addDays } from "date-fns";
import { revalidatePath } from "next/cache";

import { writeAuditLog } from "@/lib/audit";
import { canReassign } from "@/lib/auth/rbac";
import { getAuthSession } from "@/lib/auth/session";
import { scopedTaskWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import { taskInputSchema, taskPatchSchema } from "@/lib/validation/schemas";

async function getActor() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return {
    id: session.user.id,
    role: session.user.role as Role
  };
}

export async function createTaskAction(input: unknown) {
  const actor = await getActor();
  const parsed = taskInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input task tidak valid." };
  }

  const payload = parsed.data;
  const ownerId = canReassign(actor.role) ? payload.ownerId : actor.id;

  const task = await prisma.task.create({
    data: {
      title: payload.title,
      dueAt: new Date(payload.dueAt),
      priority: payload.priority,
      type: payload.type,
      ownerId,
      assigneeId: payload.assigneeId,
      leadId: payload.leadId,
      dealId: payload.dealId,
      personId: payload.personId
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "task.create",
    entityType: "task",
    entityId: task.id
  });

  revalidatePath("/app/inbox");
  return { ok: true, taskId: task.id };
}

export async function patchTaskAction(input: unknown) {
  const actor = await getActor();
  const parsed = taskPatchSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Input task patch tidak valid." };
  }

  const scope = scopedTaskWhere(actor.role, actor.id);
  const task = await prisma.task.findFirst({
    where: {
      id: parsed.data.taskId,
      ...scope
    }
  });

  if (!task) {
    return { ok: false, message: "Task tidak ditemukan." };
  }

  if (parsed.data.action === "complete") {
    await prisma.task.update({
      where: { id: task.id },
      data: { completedAt: new Date() }
    });
  }

  if (parsed.data.action === "snooze") {
    await prisma.task.update({
      where: { id: task.id },
      data: { dueAt: addDays(task.dueAt, 1) }
    });
  }

  if (parsed.data.action === "reschedule") {
    if (!parsed.data.dueAt) {
      return { ok: false, message: "Tanggal reschedule dibutuhkan." };
    }
    await prisma.task.update({
      where: { id: task.id },
      data: { dueAt: new Date(parsed.data.dueAt) }
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: `task.${parsed.data.action}`,
    entityType: "task",
    entityId: task.id
  });

  revalidatePath("/app/inbox");
  return { ok: true };
}
