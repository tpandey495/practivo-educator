import { describe, expect, it } from "vitest";
import {
  countPermissions,
  describeAccess,
  fullPermissions,
  hasPermission,
  setActionAccess,
  setModuleAccess,
  supportedActions,
  togglePermission,
  totalPermissionCount,
} from "../utils/permissions";

describe("togglePermission", () => {
  it("grants view along with any other action", () => {
    const next = togglePermission({}, "courses", "edit", true);
    expect(next.courses).toEqual(["view", "edit"]);
  });

  it("revoking view revokes the whole module", () => {
    const next = togglePermission({ courses: ["view", "create", "edit"] }, "courses", "view", false);
    expect(next.courses).toBeUndefined();
  });

  it("revoking a non-view action keeps the rest", () => {
    const next = togglePermission({ courses: ["view", "create", "edit"] }, "courses", "create", false);
    expect(next.courses).toEqual(["view", "edit"]);
  });

  it("ignores actions a module doesn't support", () => {
    const before = { analytics: ["view" as const] };
    expect(togglePermission(before, "analytics", "publish", true)).toBe(before);
  });

  it("does not mutate its input", () => {
    const before = { courses: ["view" as const] };
    togglePermission(before, "courses", "edit", true);
    expect(before.courses).toEqual(["view"]);
  });

  it("keeps actions in display order", () => {
    let p = togglePermission({}, "courses", "publish", true);
    p = togglePermission(p, "courses", "create", true);
    expect(p.courses).toEqual(["view", "create", "publish"]);
  });
});

describe("bulk helpers", () => {
  it("setModuleAccess grants only supported actions", () => {
    expect(setModuleAccess({}, "billing", true).billing).toEqual(["view", "edit"]);
    expect(setModuleAccess({ billing: ["view"] }, "billing", false).billing).toBeUndefined();
  });

  it("setActionAccess grants an action (plus view) on every module that has it", () => {
    const p = setActionAccess({}, "delete", true);
    expect(p.courses).toEqual(["view", "delete"]);
    expect(p.team).toEqual(["view", "delete"]);
    expect(p.analytics).toBeUndefined();
    expect(p.billing).toBeUndefined();
  });

  it("setActionAccess(view, false) clears everything", () => {
    expect(setActionAccess(fullPermissions(), "view", false)).toEqual({});
  });
});

describe("queries", () => {
  it("fullPermissions covers every supported action", () => {
    const full = fullPermissions();
    expect(countPermissions(full)).toBe(totalPermissionCount());
    expect(full.analytics).toEqual(supportedActions("analytics"));
    expect(hasPermission(full, "team", "delete")).toBe(true);
  });

  it("hasPermission is false for missing modules and undefined maps", () => {
    expect(hasPermission({}, "courses", "view")).toBe(false);
    expect(hasPermission(undefined, "courses", "view")).toBe(false);
  });

  it("describeAccess", () => {
    expect(describeAccess({}, "courses")).toBe("none");
    expect(describeAccess({ courses: ["view"] }, "courses")).toBe("partial");
    expect(describeAccess({ analytics: ["view"] }, "analytics")).toBe("full");
  });
});
