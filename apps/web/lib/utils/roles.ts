type UserRole = "OWNER" | "ADMIN" | "MAINTAINER" | "VIEWER";

export const ROLES = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  MAINTAINER: "MAINTAINER",
  VIEWER: "VIEWER",
} as const;

export type { UserRole };

export function canManageTeam(role: UserRole): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function canInviteUsers(role: UserRole): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function isOwner(role: UserRole): boolean {
  return role === "OWNER";
}

export function isAdminOrOwner(role: UserRole): boolean {
  return role === "OWNER" || role === "ADMIN";
}

