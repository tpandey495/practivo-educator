import { beforeEach, describe, expect, it } from "vitest";
import * as store from "../api/mockRolesStore";
import { ADMIN_ROLE_ID } from "../constants/permissions";

const input = (name: string) => ({ name, description: "", permissions: { courses: ["view" as const] } });

const expectError = (fn: () => unknown, status: number) => {
  try {
    fn();
  } catch (err) {
    expect(err).toBeInstanceOf(store.MockApiError);
    expect((err as store.MockApiError).status).toBe(status);
    return;
  }
  throw new Error("expected an error");
};

describe("mock roles store", () => {
  beforeEach(() => store.resetMockRolesStore());

  it("creates a role with a trimmed name", () => {
    const role = store.createRole(input("  Reviewer "));
    expect(role.name).toBe("Reviewer");
    expect(role.isSystem).toBe(false);
    expect(store.listRoles().map((r) => r.id)).toContain(role.id);
  });

  it("rejects empty and duplicate names (case-insensitive)", () => {
    expectError(() => store.createRole(input("   ")), 400);
    expectError(() => store.createRole(input("viewer")), 409);
  });

  it("allows saving a role under its own name", () => {
    const role = store.createRole(input("Reviewer"));
    expect(store.updateRole(role.id, { ...input("Reviewer"), description: "x" }).description).toBe("x");
  });

  it("protects built-in roles", () => {
    expectError(() => store.updateRole(ADMIN_ROLE_ID, input("Boss")), 403);
    expectError(() => store.deleteRole(ADMIN_ROLE_ID), 403);
  });

  it("blocks deleting a role that members still hold", () => {
    expectError(() => store.deleteRole("role_viewer"), 409);
    const member = store.listMembers().find((m) => m.roleId === "role_viewer")!;
    store.updateMemberRole(member.id, "role_content_editor");
    store.deleteRole("role_viewer");
    expect(store.listRoles().some((r) => r.id === "role_viewer")).toBe(false);
  });

  it("invites members and rejects bad or duplicate emails", () => {
    const m = store.inviteMember({ name: "", email: "New.Person@Example.com", roleId: "role_viewer" });
    expect(m).toMatchObject({ email: "new.person@example.com", name: "new.person", status: "invited" });
    expectError(() => store.inviteMember({ name: "", email: "new.person@example.com", roleId: "role_viewer" }), 409);
    expectError(() => store.inviteMember({ name: "", email: "not-an-email", roleId: "role_viewer" }), 400);
    expectError(() => store.inviteMember({ name: "", email: "a@b.co", roleId: "missing" }), 404);
  });

  it("returns copies, not live references", () => {
    const roles = store.listRoles();
    roles[0].name = "Hacked";
    expect(store.listRoles()[0].name).toBe("Admin");
  });
});
