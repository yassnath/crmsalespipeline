import { NextResponse } from "next/server";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { isPrivileged } from "@/lib/auth/scope";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const rows = await prisma.quote.findMany({
    where: isPrivileged(auth.user.role) || auth.user.role === "VIEWER" ? {} : { deal: { ownerId: auth.user.id } },
    include: {
      deal: { select: { title: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const csv = toCsv(
    rows.map((quote) => ({
      id: quote.id,
      quoteNumber: quote.quoteNumber,
      deal: quote.deal.title,
      status: quote.status,
      subtotal: Number(quote.subtotal),
      discount: Number(quote.discount),
      tax: Number(quote.tax),
      total: Number(quote.total),
      createdAt: quote.createdAt.toISOString()
    }))
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=solvix-quotes.csv"
    }
  });
}
