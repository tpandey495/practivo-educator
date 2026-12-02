import { useMemo } from "react";
import { PRICING_CARDS } from "../../pricing/config/pricing.config";
import { isSubscriptionActive, useGetMySubscriptionQuery } from "../api/subscriptionApi";

/**
 * Publishing a course requires an active paid subscription.
 * Set VITE_REQUIRE_SUBSCRIPTION_TO_PUBLISH=false to turn the gate off
 * (e.g. locally, or until the subscriptions backend is live).
 */
export const REQUIRE_SUBSCRIPTION_TO_PUBLISH =
  import.meta.env.VITE_REQUIRE_SUBSCRIPTION_TO_PUBLISH !== "false";

export const useSubscription = () => {
  const { data: subscription, isLoading, isFetching, refetch } = useGetMySubscriptionQuery();

  return useMemo(() => {
    const hasActiveSubscription = isSubscriptionActive(subscription);
    return {
      subscription: subscription ?? null,
      plan: subscription ? PRICING_CARDS.find((p) => p.id === subscription.planId) ?? null : null,
      hasActiveSubscription,
      canPublish: !REQUIRE_SUBSCRIPTION_TO_PUBLISH || hasActiveSubscription,
      isLoading: isLoading || isFetching,
      refetch,
    };
  }, [subscription, isLoading, isFetching, refetch]);
};
