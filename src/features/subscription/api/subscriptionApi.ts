import { baseApi } from "../../../api/api.routes";
import type { PlanId } from "../../pricing/config/pricing.config";

// ---------------------------------------------------------------------------
// Subscriptions: no backend yet, served from a mock (same approach as credit
// packs in billingApi). Swap each `queryFn` for the commented `query` once the
// endpoints below exist on the main-service.
//
//   GET  /v1/subscriptions/me        -> { success, data: Subscription | null }
//   POST /v1/subscriptions/checkout  -> { success, data: { checkoutUrl } }
//        body: { planId, successUrl, cancelUrl }
//
// Checkout is gateway-agnostic: the backend creates the subscription with the
// payment provider and returns a hosted checkout URL. The provider redirects
// back to `successUrl` / `cancelUrl`; the backend must activate the
// subscription from the provider's webhook, never from the redirect alone.
// ---------------------------------------------------------------------------

export type SubscriptionStatus = "active" | "trialing" | "past_due" | "cancelled" | "expired";

export interface Subscription {
  planId: PlanId;
  status: SubscriptionStatus;
  /** ISO date the current paid period ends. */
  currentPeriodEnd: string | null;
}

export interface CreateCheckoutRequest {
  planId: PlanId;
  /** Where the payment provider sends the user after a successful payment. */
  successUrl: string;
  /** Where the payment provider sends the user if they back out. */
  cancelUrl: string;
}

export interface CreateCheckoutResponse {
  checkoutUrl: string;
}

/** Statuses that allow publishing. `past_due` is excluded on purpose. */
export const isSubscriptionActive = (subscription: Subscription | null | undefined) =>
  !!subscription && (subscription.status === "active" || subscription.status === "trialing");

export const subscriptionApiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMySubscription: builder.query<Subscription | null, void>({
      // query: () => ({ url: "/subscriptions/me", method: "GET" }),
      // transformResponse: (res: { data: Subscription | null }) => res.data,
      queryFn: async () => ({ data: null }),
      providesTags: ["Subscription"],
    }),

    createSubscriptionCheckout: builder.mutation<CreateCheckoutResponse, CreateCheckoutRequest>({
      // query: (body) => ({ url: "/subscriptions/checkout", method: "POST", body }),
      // transformResponse: (res: { data: CreateCheckoutResponse }) => res.data,
      queryFn: async () => ({
        error: { status: 501, data: { message: "Plan payments aren't available yet." } },
      }),
      invalidatesTags: ["Subscription"],
    }),
  }),
});

export const { useGetMySubscriptionQuery, useCreateSubscriptionCheckoutMutation } =
  subscriptionApiSlice;
