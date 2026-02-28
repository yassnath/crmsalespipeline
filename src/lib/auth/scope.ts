import { Prisma, Role } from "@prisma/client";

export type SessionLike = {
  user: {
    id: string;
    role: string;
  };
};

export function isPrivileged(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function scopedOwnerFilter<T extends string>(role: Role, userId: string, ownerField: T) {
  if (isPrivileged(role)) {
    return {} as Record<T, string> | {};
  }

  return { [ownerField]: userId } as Record<T, string>;
}

export function scopedLeadWhere(role: Role, userId: string): Prisma.LeadWhereInput {
  if (isPrivileged(role) || role === "VIEWER") {
    return {};
  }

  return { ownerId: userId };
}

export function scopedDealWhere(role: Role, userId: string): Prisma.DealWhereInput {
  if (isPrivileged(role) || role === "VIEWER") {
    return {};
  }

  return { ownerId: userId };
}

export function scopedTaskWhere(role: Role, userId: string): Prisma.TaskWhereInput {
  if (isPrivileged(role) || role === "VIEWER") {
    return {};
  }

  return {
    OR: [{ ownerId: userId }, { assigneeId: userId }]
  };
}
