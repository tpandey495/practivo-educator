import { useCallback, useMemo } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useGetRolesQuery, useGetTeamMembersQuery } from "../api/rolesApi";
import { ADMIN_ROLE_ID } from "../constants/permissions";
import { fullPermissions, hasPermission } from "../utils/permissions";
import type { PermissionAction, PermissionMap, PermissionModule, Role } from "../types";

/**
 * The signed-in user's role and a `can(module, action)` check.
 *
 * A user who appears in the team list gets that member's role. Anyone else
 * is treated as the organisation owner (Admin), which matches how every
 * creator account works today. When the backend adds roles, read the role
 * from the profile response here instead.
 */
export const usePermissions = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { data: roles, isLoading: rolesLoading } = useGetRolesQuery(undefined, { skip: !user });
  const { data: members, isLoading: membersLoading } = useGetTeamMembersQuery(undefined, { skip: !user });

  const role: Role | undefined = useMemo(() => {
    if (!user || !roles) return undefined;
    const email = user.email?.toLowerCase();
    const member = members?.find((m) => m.email === email);
    const roleId = member && !member.isOwner ? member.roleId : ADMIN_ROLE_ID;
    return roles.find((r) => r.id === roleId);
  }, [user, roles, members]);

  const permissions: PermissionMap = useMemo(
    () => (role?.id === ADMIN_ROLE_ID ? fullPermissions() : role?.permissions ?? {}),
    [role]
  );

  const can = useCallback(
    (module: PermissionModule, action: PermissionAction = "view") =>
      hasPermission(permissions, module, action),
    [permissions]
  );

  return {
    role,
    permissions,
    can,
    isLoading: authLoading || rolesLoading || membersLoading,
  };
};
