import { NextRequest, NextResponse } from "next/server";
import { endOfDay, startOfDay } from "date-fns";

import { requireApiAuth } from "@/lib/auth/api-auth";
import { scopedTaskWhere } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) {
    return auth.response;
  }

  const tab = request.nextUrl.searchParams.get("tab") ?? "today";
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const scope = scopedTaskWhere(auth.user.role, auth.user.id);

  let dueFilter = {};
  if (tab === "today") {
    dueFilter = { dueAt: { gte: todayStart, lte: todayEnd }, completedAt: null };
  } else if (tab === "overdue") {
    dueFilter = { dueAt: { lt: todayStart }, completedAt: null };
  } else {
    dueFilter = { dueAt: { gt: todayEnd }, completedAt: null };
  }

  const items = await prisma.task.findMany({
    where: {
      ...scope,
      ...dueFilter
    },
    include: {
      lead: { select: { id: true, name: true } },
      deal: { select: { id: true, title: true } },
      person: { select: { id: true, name: true } },
      owner: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true } }
    },
    orderBy: [{ dueAt: "asc" }, { priority: "desc" }]
  });

  return NextResponse.json(items);
}
