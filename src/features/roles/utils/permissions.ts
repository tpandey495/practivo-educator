import { PERMISSION_ACTIONS, PERMISSION_MODULES } from "../constants/permissions";
import type { PermissionAction, PermissionMap, PermissionModule } from "../types";

const ACTION_ORDER = PERMISSION_ACTIONS.map((a) => a.key);

const moduleDef = (module: PermissionModule) =>
  PERMISSION_MODULES.find((m) => m.key === module);

/** Actions that apply to a module, in display order. */
export const supportedActions = (module: PermissionModule): PermissionAction[] => {
  const def = moduleDef(module);
  return def ? ACTION_ORDER.filter((a) => a in def.actions) : [];
};

export const hasPermission = (
  permissions: PermissionMap | undefined,
  module: PermissionModule,
  action: PermissionAction
): boolean => !!permissions?.[module]?.includes(action);

/** Every supported action on every module. Used for the Admin role. */
export const fullPermissions = (): PermissionMap =>
  Object.fromEntries(PERMISSION_MODULES.map((m) => [m.key, supportedActions(m.key)]));

const withModule = (
  permissions: PermissionMap,
  module: PermissionModule,
  actions: PermissionAction[]
): PermissionMap => {
  const next = { ...permissions };
  const ordered = ACTION_ORDER.filter((a) => actions.includes(a));
  if (ordered.length) next[module] = ordered;
  else delete next[module];
  return next;
};

/**
 * Turn one action on or off.
 * Every other action needs "view", so granting one also grants view,
 * and revoking view revokes the whole module.
 */
export const togglePermission = (
  permissions: PermissionMap,
  module: PermissionModule,
  action: PermissionAction,
  enabled: boolean
): PermissionMap => {
  if (!supportedActions(module).includes(action)) return permissions;
  const current = permissions[module] ?? [];

  if (!enabled) {
    return withModule(
      permissions,
      module,
      action === "view" ? [] : current.filter((a) => a !== action)
    );
  }
  const next = new Set<PermissionAction>([...current, action, "view"]);
  return withModule(permissions, module, [...next]);
};

/** Grant or revoke every supported action on a module. */
export const setModuleAccess = (
  permissions: PermissionMap,
  module: PermissionModule,
  enabled: boolean
): PermissionMap => withModule(permissions, module, enabled ? supportedActions(module) : []);

/** Grant or revoke one action on every module that supports it. */
export const setActionAccess = (
  permissions: PermissionMap,
  action: PermissionAction,
  enabled: boolean
): PermissionMap =>
  PERMISSION_MODULES.reduce(
    (acc, m) => togglePermission(acc, m.key, action, enabled),
    permissions
  );

export const countPermissions = (permissions: PermissionMap): number =>
  Object.values(permissions).reduce((sum, actions) => sum + (actions?.length ?? 0), 0);

export const totalPermissionCount = (): number => countPermissions(fullPermissions());

/** Whether a role has no, some, or all of a module's actions. */
export const describeAccess = (
  permissions: PermissionMap,
  module: PermissionModule
): "none" | "full" | "partial" => {
  const granted = permissions[module]?.length ?? 0;
  if (!granted) return "none";
  return granted === supportedActions(module).length ? "full" : "partial";
};
