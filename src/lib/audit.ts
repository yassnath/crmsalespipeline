import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type AuditParams = {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
};

export async function writeAuditLog({ actorId, action, entityType, entityId, metadata }: AuditParams) {
  await prisma.auditLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId,
      metadataJson: metadata ?? Prisma.JsonNull
    }
  });
}
