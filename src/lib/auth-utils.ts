// Authentication and authorization utilities

import { UserRole } from "@/types/enums";

export function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole);
}

export function isOwner(userRole: UserRole): boolean {
  return userRole === UserRole.OWNER;
}

export function isAdminOrOwner(userRole: UserRole): boolean {
  return userRole === UserRole.ADMIN || userRole === UserRole.OWNER;
}

export function canManageTeam(userRole: UserRole): boolean {
  return [UserRole.OWNER, UserRole.ADMIN].includes(userRole);
}

export function canViewTeam(userRole: UserRole): boolean {
  return [UserRole.OWNER, UserRole.ADMIN, UserRole.MEMBER, UserRole.VIEWER].includes(
    userRole
  );
}
