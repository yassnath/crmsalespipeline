"use server";

import { LeadStatus, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { writeAuditLog } from "@/lib/audit";
import { getAuthSession } from "@/lib/auth/session";
import { canReassign } from "@/lib/auth/rbac";
import { scopedLeadWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import { sanitizeUserNote } from "@/lib/sanitize";
import { convertLeadSchema, leadInputSchema, leadNoteSchema } from "@/lib/validation/schemas";

async function getSessionRoleOrThrow() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return {
    id: session.user.id,
    role: session.user.role as Role
  };
}

export async function createLeadAction(input: unknown) {
  const actor = await getSessionRoleOrThrow();
  const parsed = leadInputSchema.safeParse(input);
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

  const lead = await prisma.lead.create({
    data: {
      name: payload.name,
      phone: payload.phone,
      email: payload.email || null,
      source: payload.source,
      status: payload.status,
      ownerId,
      notes: payload.notes ? sanitizeUserNote(payload.notes) : null,
      nextFollowUpAt: payload.nextFollowUpAt ? new Date(payload.nextFollowUpAt) : null,
      tags: {
        create: tagRecords.map((tag) => ({
          tagId: tag.id
        }))
      },
      activities: {
        create: {
          actorId: actor.id,
          type: "created",
          message: "Lead dibuat."
        }
      }
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "lead.create",
    entityType: "lead",
    entityId: lead.id,
    metadata: { source: payload.source, status: payload.status }
  });

  revalidatePath("/app/leads");
  return { ok: true, leadId: lead.id };
}

export async function bulkLeadStatusAction(input: { ids: string[]; status: LeadStatus }) {
  const actor = await getSessionRoleOrThrow();
  const ids = input.ids.filter(Boolean);
  if (!ids.length) {
    return { ok: false, message: "Tidak ada lead dipilih." };
  }

  const scope = scopedLeadWhere(actor.role, actor.id);
  const allowedLeads = await prisma.lead.findMany({
    where: {
      id: { in: ids },
      ...scope
    },
    select: { id: true }
  });
  const allowedIds = allowedLeads.map((lead) => lead.id);

  if (!allowedIds.length) {
    return { ok: false, message: "Tidak ada lead yang bisa diupdate." };
  }

  await prisma.lead.updateMany({
    where: {
      id: { in: allowedIds }
    },
    data: {
      status: input.status
    }
  });

  await Promise.all(
    allowedIds.map((id) =>
      prisma.leadActivity.create({
        data: {
          leadId: id,
          actorId: actor.id,
          type: "status_changed",
          message: `Status dipindah ke ${input.status}.`
        }
      })
    )
  );

  revalidatePath("/app/leads");
  return { ok: true };
}

export async function addLeadNoteAction(input: unknown) {
  const actor = await getSessionRoleOrThrow();
  const parsed = leadNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Input note tidak valid." };
  }

  const scope = scopedLeadWhere(actor.role, actor.id);
  const lead = await prisma.lead.findFirst({
    where: {
      id: parsed.data.leadId,
      ...scope
    }
  });

  if (!lead) {
    return { ok: false, message: "Lead tidak ditemukan." };
  }

  const safeContent = sanitizeUserNote(parsed.data.content);
  if (!safeContent) {
    return { ok: false, message: "Isi note kosong." };
  }

  await prisma.$transaction([
    prisma.leadNote.create({
      data: {
        leadId: lead.id,
        authorId: actor.id,
        content: safeContent
      }
    }),
    prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        actorId: actor.id,
        type: "note_added",
        message: safeContent.slice(0, 140)
      }
    })
  ]);

  revalidatePath(`/app/leads/${lead.id}`);
  return { ok: true };
}

export async function convertLeadToDealAction(input: unknown) {
  const actor = await getSessionRoleOrThrow();
  const parsed = convertLeadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input konversi tidak valid." };
  }

  const scope = scopedLeadWhere(actor.role, actor.id);
  const lead = await prisma.lead.findFirst({
    where: {
      id: parsed.data.leadId,
      ...scope
    }
  });

  if (!lead) {
    return { ok: false, message: "Lead tidak ditemukan." };
  }

  if (lead.dealId) {
    return { ok: false, message: "Lead sudah punya deal." };
  }

  const result = await prisma.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: parsed.data.companyName
      }
    });

    const person = await tx.person.create({
      data: {
        companyId: company.id,
        name: parsed.data.personName,
        role: parsed.data.personRole,
        phone: lead.phone,
        email: lead.email
      }
    });

    const deal = await tx.deal.create({
      data: {
        title: parsed.data.dealTitle,
        value: parsed.data.value,
        probability: parsed.data.stage === "NEW" ? 20 : 40,
        expectedCloseDate: new Date(parsed.data.expectedCloseDate),
        stage: parsed.data.stage,
        ownerId: lead.ownerId,
        companyId: company.id,
        personId: person.id,
        source: lead.source
      }
    });

    await tx.lead.update({
      where: { id: lead.id },
      data: {
        status: "CONVERTED",
        dealId: deal.id
      }
    });

    await tx.leadActivity.create({
      data: {
        leadId: lead.id,
        actorId: actor.id,
        type: "converted",
        message: `Lead dikonversi jadi deal ${deal.title}.`
      }
    });

    await tx.dealActivity.create({
      data: {
        dealId: deal.id,
        actorId: actor.id,
        type: "created",
        message: "Deal dibuat dari konversi lead."
      }
    });

    return deal;
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "lead.convert",
    entityType: "lead",
    entityId: lead.id,
    metadata: { dealId: result.id }
  });

  revalidatePath("/app/leads");
  revalidatePath("/app/deals");
  revalidatePath(`/app/leads/${lead.id}`);

  return { ok: true, dealId: result.id };
}
