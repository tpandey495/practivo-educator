/** Areas of the creator platform a role can be granted access to. */
export type PermissionModule =
  | "courses"
  | "questionBank"
  | "learners"
  | "analytics"
  | "billing"
  | "team";

/** Actions a role can perform inside a module. */
export type PermissionAction = "view" | "create" | "edit" | "delete" | "publish";

/** Granted actions per module. A module missing from the map has no access. */
export type PermissionMap = Partial<Record<PermissionModule, PermissionAction[]>>;

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: PermissionMap;
  /** Built-in roles ship with the platform and cannot be edited or deleted. */
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MemberStatus = "active" | "invited";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  roleId: string;
  status: MemberStatus;
  /** The organisation owner always holds the Admin role. */
  isOwner?: boolean;
  invitedAt: string;
}

export interface RoleInput {
  name: string;
  description: string;
  permissions: PermissionMap;
}

export interface InviteMemberInput {
  name: string;
  email: string;
  roleId: string;
}
