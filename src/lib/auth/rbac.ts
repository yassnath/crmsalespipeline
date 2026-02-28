import { Role } from "@prisma/client";

export const roleRank: Record<Role, number> = {
  VIEWER: 1,
  SALES: 2,
  MANAGER: 3,
  ADMIN: 4
};

export function hasMinRole(role: Role, minimum: Role) {
  return roleRank[role] >= roleRank[minimum];
}

export function canDelete(role: Role) {
  return hasMinRole(role, "MANAGER");
}

export function canReassign(role: Role) {
  return hasMinRole(role, "MANAGER");
}

export function canManageSystem(role: Role) {
  return role === "ADMIN";
}
