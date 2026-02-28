"use server";

import { Role } from "@prisma/client";
import { addDays } from "date-fns";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";

import { writeAuditLog } from "@/lib/audit";
import { getAuthSession } from "@/lib/auth/session";
import { isPrivileged } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import { sanitizeUserNote } from "@/lib/sanitize";
import { quoteInputSchema, quoteStatusSchema } from "@/lib/validation/schemas";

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

export async function createQuoteAction(input: unknown) {
  const actor = await getActor();
  const parsed = quoteInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Input quote tidak valid." };
  }

  const payload = parsed.data;
  const deal = await prisma.deal.findFirst({
    where: {
      id: payload.dealId,
      ...(isPrivileged(actor.role) || actor.role === "VIEWER" ? {} : { ownerId: actor.id })
    }
  });

  if (!deal) {
    return { ok: false, message: "Deal tidak ditemukan." };
  }

  const subtotal = payload.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  if (payload.discount > subtotal * 0.1 && !isPrivileged(actor.role)) {
    return { ok: false, message: "Diskon >10% memerlukan approval Manager/Admin." };
  }

  const tax = payload.tax;
  const total = subtotal - payload.discount + tax;

  const count = await prisma.quote.count();
  const quoteNumber = `Q-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;

  const quote = await prisma.quote.create({
    data: {
      dealId: deal.id,
      quoteNumber,
      subtotal,
      discount: payload.discount,
      tax,
      total,
      notes: payload.notes ? sanitizeUserNote(payload.notes) : null,
      createdById: actor.id,
      items: {
        create: payload.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.quantity * item.unitPrice
        }))
      }
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "quote.create",
    entityType: "quote",
    entityId: quote.id
  });

  revalidatePath("/app/quotes");
  revalidatePath(`/app/deals/${deal.id}`);
  return { ok: true, quoteId: quote.id };
}

export async function updateQuoteStatusAction(input: unknown) {
  const actor = await getActor();
  const parsed = quoteStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Status quote tidak valid." };
  }

  const quote = await prisma.quote.findFirst({
    where: {
      id: parsed.data.quoteId,
      ...(isPrivileged(actor.role) || actor.role === "VIEWER" ? {} : { deal: { ownerId: actor.id } })
    }
  });

  if (!quote) {
    return { ok: false, message: "Quote tidak ditemukan." };
  }

  await prisma.quote.update({
    where: { id: quote.id },
    data: {
      status: parsed.data.status
    }
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "quote.status",
    entityType: "quote",
    entityId: quote.id,
    metadata: { status: parsed.data.status }
  });

  revalidatePath("/app/quotes");
  return { ok: true };
}

export async function createQuotePublicTokenAction(input: { quoteId: string }) {
  const actor = await getActor();

  const quote = await prisma.quote.findFirst({
    where: {
      id: input.quoteId,
      ...(isPrivileged(actor.role) || actor.role === "VIEWER" ? {} : { deal: { ownerId: actor.id } })
    }
  });

  if (!quote) {
    return { ok: false, message: "Quote tidak ditemukan." };
  }

  const token = await prisma.publicToken.create({
    data: {
      token: nanoid(18),
      quoteId: quote.id,
      expiresAt: addDays(new Date(), 14)
    }
  });

  revalidatePath("/app/quotes");
  return { ok: true, token: token.token };
}
