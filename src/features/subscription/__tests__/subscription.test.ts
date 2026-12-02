import { describe, it, expect } from "vitest";
import { isSubscriptionActive, type Subscription } from "../api/subscriptionApi";
import { getPurchasablePlans, safeReturnPath } from "../utils/plans";
import { PRICING_CARDS } from "../../pricing/config/pricing.config";

const sub = (status: Subscription["status"]): Subscription => ({
  planId: "standard",
  status,
  currentPeriodEnd: null,
});

describe("isSubscriptionActive (publish gate)", () => {
  it.each([
    ["active", true],
    ["trialing", true],
    ["past_due", false],
    ["cancelled", false],
    ["expired", false],
  ] as const)("%s → %s", (status, expected) => {
    expect(isSubscriptionActive(sub(status))).toBe(expected);
  });

  it("treats no subscription as inactive", () => {
    expect(isSubscriptionActive(null)).toBe(false);
    expect(isSubscriptionActive(undefined)).toBe(false);
  });
});

describe("getPurchasablePlans", () => {
  it("returns only fixed-price subscription plans", () => {
    const ids = getPurchasablePlans(PRICING_CARDS).map((p) => p.id);
    expect(ids).toEqual(["basic", "standard", "premium"]);
  });
});

describe("safeReturnPath", () => {
  it.each([
    ["/courses/12", "/courses/12"],
    ["/courses/edit/3?tab=1", "/courses/edit/3?tab=1"],
    ["//evil.com", null],
    ["/\\evil.com", null],
    ["https://evil.com", null],
    ["courses", null],
    [null, null],
  ])("%s → %s", (input, expected) => {
    expect(safeReturnPath(input)).toBe(expected);
  });
});
