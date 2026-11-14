/**
 * In-memory stand-in for the roles backend, which does not exist yet.
 * Data resets on page reload. rolesApi.ts calls these functions from
 * `queryFn`; once /v1/roles and /v1/team are live, swap each `queryFn`
 * for a `query` and delete this file. The hooks stay the same.
 */
import { ADMIN_ROLE_ID } from "../constants/permissions";
import { fullPermissions } from "../utils/permissions";
import type { InviteMemberInput, Role, RoleInput, TeamMember } from "../types";

export class MockApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

const seedRoles = (): Role[] => {
  const ts = "2026-01-01T00:00:00.000Z";
  return [
    {
      id: ADMIN_ROLE_ID,
      name: "Admin",
      description: "Full access to everything, including billing and team management.",
      permissions: fullPermissions(),
      isSystem: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "role_content_editor",
      name: "Content Editor",
      description: "Builds and edits courses and questions, but can't publish or manage billing.",
      permissions: {
        courses: ["view", "create", "edit"],
        questionBank: ["view", "create", "edit"],
        analytics: ["view"],
      },
      isSystem: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "role_viewer",
      name: "Viewer",
      description: "Read-only access to courses, learners and reports.",
      permissions: {
        courses: ["view"],
        questionBank: ["view"],
        learners: ["view"],
        analytics: ["view"],
      },
      isSystem: false,
      createdAt: ts,
      updatedAt: ts,
    },
  ];
};

const seedMembers = (): TeamMember[] => [
  {
    id: "member_1",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    roleId: "role_content_editor",
    status: "active",
    invitedAt: "2026-03-12T10:00:00.000Z",
  },
  {
    id: "member_2",
    name: "Arjun Mehta",
    email: "arjun.mehta@example.com",
    roleId: "role_viewer",
    status: "invited",
    invitedAt: "2026-10-28T10:00:00.000Z",
  },
];

let roles: Role[] = seedRoles();
let members: TeamMember[] = seedMembers();

/** Restore seed data (tests). */
export const resetMockRolesStore = () => {
  roles = seedRoles();
  members = seedMembers();
};

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

const findRole = (id: string) => {
  const role = roles.find((r) => r.id === id);
  if (!role) throw new MockApiError(404, "Role not found.");
  return role;
};

const validateRoleInput = (input: RoleInput, ignoreId?: string) => {
  const name = input.name.trim();
  if (!name) throw new MockApiError(400, "Role name is required.");
  if (name.length > 50) throw new MockApiError(400, "Role name must be 50 characters or fewer.");
  const taken = roles.some(
    (r) => r.id !== ignoreId && r.name.toLowerCase() === name.toLowerCase()
  );
  if (taken) throw new MockApiError(409, `A role named "${name}" already exists.`);
  return { ...input, name, description: input.description.trim() };
};

// ---- Roles ----------------------------------------------------------------

export const listRoles = (): Role[] => clone(roles);

export const createRole = (input: RoleInput): Role => {
  const clean = validateRoleInput(input);
  const role: Role = { id: uid("role"), ...clone(clean), isSystem: false, createdAt: now(), updatedAt: now() };
  roles = [...roles, role];
  return clone(role);
};

export const updateRole = (id: string, input: RoleInput): Role => {
  const existing = findRole(id);
  if (existing.isSystem) throw new MockApiError(403, "Built-in roles can't be changed.");
  const clean = validateRoleInput(input, id);
  const updated: Role = { ...existing, ...clone(clean), updatedAt: now() };
  roles = roles.map((r) => (r.id === id ? updated : r));
  return clone(updated);
};

export const deleteRole = (id: string): void => {
  const existing = findRole(id);
  if (existing.isSystem) throw new MockApiError(403, "Built-in roles can't be deleted.");
  const assigned = members.filter((m) => m.roleId === id).length;
  if (assigned) {
    throw new MockApiError(
      409,
      `${assigned} ${assigned === 1 ? "member has" : "members have"} this role. Assign them another role first.`
    );
  }
  roles = roles.filter((r) => r.id !== id);
};

// ---- Team members ---------------------------------------------------------

export const listMembers = (): TeamMember[] => clone(members);

export const inviteMember = (input: InviteMemberInput): TeamMember => {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new MockApiError(400, "Enter a valid email address.");
  }
  if (members.some((m) => m.email === email)) {
    throw new MockApiError(409, "This person is already on the team.");
  }
  findRole(input.roleId);
  const member: TeamMember = {
    id: uid("member"),
    name: input.name.trim() || email.split("@")[0],
    email,
    roleId: input.roleId,
    status: "invited",
    invitedAt: now(),
  };
  members = [...members, member];
  return clone(member);
};

export const updateMemberRole = (memberId: string, roleId: string): TeamMember => {
  const member = members.find((m) => m.id === memberId);
  if (!member) throw new MockApiError(404, "Member not found.");
  if (member.isOwner) throw new MockApiError(403, "The organisation owner always has the Admin role.");
  findRole(roleId);
  const updated = { ...member, roleId };
  members = members.map((m) => (m.id === memberId ? updated : m));
  return clone(updated);
};

export const removeMember = (memberId: string): void => {
  const member = members.find((m) => m.id === memberId);
  if (!member) throw new MockApiError(404, "Member not found.");
  if (member.isOwner) throw new MockApiError(403, "The organisation owner can't be removed.");
  members = members.filter((m) => m.id !== memberId);
};
