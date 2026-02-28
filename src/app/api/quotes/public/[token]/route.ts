import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{ token: string }>;
};

export async function GET(_: NextRequest, { params }: Params) {
  const { token } = await params;

  const record = await prisma.publicToken.findUnique({
    where: { token },
    include: {
      quote: {
        include: {
          items: true,
          deal: {
            include: {
              company: true,
              person: true
            }
          }
        }
      }
    }
  });

  if (!record) {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }

  if (record.expiresAt && record.expiresAt < new Date()) {
    return NextResponse.json({ error: "Token expired" }, { status: 410 });
  }

  return NextResponse.json(record.quote);
}
