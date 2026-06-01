import { RoleType } from "../../generated/prisma";
import type { Module, Action, Permission } from "@/types";

// ─── Role Permission Map ───────────────────────────────────────

const ROLE_PERMISSIONS: Record<RoleType, Permission[]> = {
  super_admin: [
    { module: "dashboard", actions: ["view"] },
    { module: "companies", actions: ["view", "create", "edit", "delete"] },
    { module: "users", actions: ["view", "create", "edit", "delete"] },
    { module: "employees", actions: ["view", "create", "edit", "delete"] },
    { module: "products", actions: ["view", "create", "edit", "delete"] },
    { module: "categories", actions: ["view", "create", "edit", "delete"] },
    { module: "customers", actions: ["view", "create", "edit", "delete"] },
    { module: "sales", actions: ["view", "create", "edit", "delete"] },
    { module: "settings", actions: ["view", "edit"] },
  ],
  company_admin: [
    { module: "dashboard", actions: ["view"] },
    { module: "users", actions: ["view", "create", "edit", "delete"] },
    { module: "employees", actions: ["view", "create", "edit", "delete"] },
    { module: "products", actions: ["view", "create", "edit", "delete"] },
    { module: "categories", actions: ["view", "create", "edit", "delete"] },
    { module: "customers", actions: ["view", "create", "edit", "delete"] },
    { module: "sales", actions: ["view", "create", "edit", "delete"] },
    { module: "settings", actions: ["view", "edit"] },
  ],
  manager: [
    { module: "dashboard", actions: ["view"] },
    { module: "users", actions: ["view"] },
    { module: "employees", actions: ["view"] },
    { module: "products", actions: ["view", "create", "edit"] },
    { module: "categories", actions: ["view", "create"] },
    { module: "customers", actions: ["view", "create", "edit"] },
    { module: "sales", actions: ["view", "create", "edit"] },
  ],
  employee: [
    { module: "dashboard", actions: ["view"] },
    { module: "products", actions: ["view"] },
    { module: "customers", actions: ["view"] },
    { module: "sales", actions: ["view", "create"] },
  ],
};

// ─── Permission Checks ─────────────────────────────────────────

export function hasPermission(
  role: RoleType,
  module: Module,
  action: Action
): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;

  const modulePerm = permissions.find((p) => p.module === module);
  if (!modulePerm) return false;

  return modulePerm.actions.includes(action);
}

export function getModulesForRole(role: RoleType): Module[] {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return [];
  return permissions.map((p) => p.module);
}

export function canAccessModule(role: RoleType, module: Module): boolean {
  return hasPermission(role, module, "view");
}

export function isSuperAdmin(role: RoleType): boolean {
  return role === "super_admin";
}

export function isCompanyAdmin(role: RoleType): boolean {
  return role === "company_admin" || role === "super_admin";
}
