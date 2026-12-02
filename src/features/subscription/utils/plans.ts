import { SUBSCRIPTION_PLANS, type SubscriptionPlan } from "../../pricing/config/pricing.config";

/** Plans that can be bought self-serve (fixed monthly price). */
export const getPurchasablePlans = (plans: SubscriptionPlan[] = SUBSCRIPTION_PLANS) =>
  plans.filter((p) => p.kind === "subscription" && p.monthlyPrice !== null);

/** Only allow same-origin relative paths, so `returnTo` can't redirect off-site. */
export const safeReturnPath = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : null;
