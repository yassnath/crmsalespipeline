"use server";

import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { writeAuditLog } from "@/lib/audit";
import { canReassign } from "@/lib/auth/rbac";
import { getAuthSession } from "@/lib/auth/session";
import { scopedDealWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import { sanitizeUserNote } from "@/lib/sanitize";
import { dealInputSchema, dealStageSchema } from "@/lib/validation/schemas";
import { z } from "zod";

const dealNoteSchema = z.object({
  dealId: z.string().cuid(),
  content: z.string().min(1).max(2000)
});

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

export async function createDealAction(input: unknown) {
  const actor = await getActor();
  const parsed = dealInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const payload = parsed.data;
  const ownerId = canReassign(actor.role) ? payload.ownerId : actor.id;

  const tagRecords = await Promise.all(
    payload.tags.map((tagName) =>
      prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName }
      })
    )
  );

  const deal = await prisma.deal.create({
    data: {
      title: payload.title,
      value: payload.value,
      probability: payload.probability,
      expectedCloseDate: new Date(payload.expectedCloseDate),
      stage: payload.stage,
      ownerId,
      companyId: payload.companyId,
      personId: payload.personId,
      source: payload.source,
      tags: {
        create: tagRecords.map((tag) => ({
          tagId: tag.id
        }))
      },
      activities: {
        create: {
          actorId: actor.id,
          type: "created",
          message: "Deal dibuat."
        }
      }
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "deal.create",
    entityType: "deal",
    entityId: deal.id
  });

  revalidatePath("/app/deals");
  return { ok: true, dealId: deal.id };
}

export async function changeDealStageAction(input: unknown) {
  const actor = await getActor();
  const parsed = dealStageSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Stage tidak valid." };
  }

  const scope = scopedDealWhere(actor.role, actor.id);
  const deal = await prisma.deal.findFirst({
    where: {
      id: parsed.data.dealId,
      ...scope
    }
  });

  if (!deal) {
    return { ok: false, message: "Deal tidak ditemukan." };
  }

  const probabilityMap = {
    NEW: 20,
    QUALIFIED: 40,
    PROPOSAL: 60,
    NEGOTIATION: 80,
    WON: 100,
    LOST: 0
  } as const;

  await prisma.$transaction([
    prisma.deal.update({
      where: { id: deal.id },
      data: {
        stage: parsed.data.stage,
        probability: probabilityMap[parsed.data.stage]
      }
    }),
    prisma.dealActivity.create({
      data: {
        dealId: deal.id,
        actorId: actor.id,
        type: "stage_changed",
        message: `Stage diubah ke ${parsed.data.stage}`
      }
    })
  ]);

  await writeAuditLog({
    actorId: actor.id,
    action: "deal.stage_change",
    entityType: "deal",
    entityId: deal.id,
    metadata: { stage: parsed.data.stage }
  });

  revalidatePath("/app/deals");
  revalidatePath(`/app/deals/${deal.id}`);
  return { ok: true };
}

export async function addDealActivityAction(input: unknown) {
  const actor = await getActor();
  const parsed = dealNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Catatan tidak valid." };
  }

  const scope = scopedDealWhere(actor.role, actor.id);
  const deal = await prisma.deal.findFirst({
    where: {
      id: parsed.data.dealId,
      ...scope
    }
  });

  if (!deal) {
    return { ok: false, message: "Deal tidak ditemukan." };
  }

  const message = sanitizeUserNote(parsed.data.content);
  if (!message) {
    return { ok: false, message: "Isi catatan kosong." };
  }

  await prisma.dealActivity.create({
    data: {
      dealId: deal.id,
      actorId: actor.id,
      type: "note_added",
      message
    }
  });

  revalidatePath(`/app/deals/${deal.id}`);
  return { ok: true };
}
