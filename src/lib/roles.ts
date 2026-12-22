export type DbRole = "ADMIN" | "HOD" | "FACULTY" | "STUDENT" | "IT";
export type PortalType = "Administration" | "HOD" | "Faculty" | "Student" | "IT";

export const DB_ROLES: DbRole[] = ["ADMIN", "HOD", "FACULTY", "STUDENT", "IT"];
export const PORTAL_TYPES: PortalType[] = ["Administration", "HOD", "Faculty", "Student", "IT"];

export const ROLE_RANK: Record<DbRole, number> = {
  ADMIN: 4,
  HOD: 3,
  IT: 3,
  FACULTY: 2,
  STUDENT: 1,
};

export function roleToPortal(role: string): PortalType {
  switch (role.toUpperCase()) {
    case "ADMIN":
    case "ADMINISTRATION":
    case "SUPER_ADMIN":
    case "SUPER ADMIN":
      return "Administration";
    case "HOD":
      return "HOD";
    case "FACULTY":
      return "Faculty";
    case "IT":
      return "IT";
    case "STUDENT":
    default:
      return "Student";
  }
}

export function portalToRole(portal: PortalType | string): DbRole {
  switch (portal) {
    case "Administration":
    case "ADMIN":
      return "ADMIN";
    case "HOD":
      return "HOD";
    case "Faculty":
    case "FACULTY":
      return "FACULTY";
    case "IT":
      return "IT";
    case "Student":
    case "STUDENT":
    default:
      return "STUDENT";
  }
}

/**
 * Strict hierarchical onboarding permission matrix:
 * - ADMIN can onboard HOD only
 * - HOD can onboard FACULTY (own dept) only
 * - FACULTY can onboard STUDENT (assigned sections) only
 * - STUDENT and IT cannot onboard anyone
 */
export const ALLOWED_ONBOARD_TARGET: Partial<Record<DbRole, DbRole>> = {
  ADMIN: "HOD",
  HOD: "FACULTY",
  FACULTY: "STUDENT",
};

export function canOnboardRole(actorRole: DbRole, targetRole: DbRole): boolean {
  return ALLOWED_ONBOARD_TARGET[actorRole] === targetRole;
}

export function isHigherOrEqualRole(actor: DbRole, target: DbRole): boolean {
  return ROLE_RANK[target] >= ROLE_RANK[actor];
}

export function roleDisplayLabel(role: DbRole): string {
  switch (role) {
    case "ADMIN":
      return "Administration";
    case "HOD":
      return "Head of Department";
    case "FACULTY":
      return "Faculty";
    case "STUDENT":
      return "Student";
    case "IT":
      return "IT Infrastructure";
  }
}
