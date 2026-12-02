/**
 * Centralized pricing configuration for the public Pricing page.
 *
 * Edit prices, learner limits, AI credit allocations, and commission rates here.
 * All copy on the page that references these numbers is derived from this file.
 */

export const PRICING_CURRENCY = "INR";

export const SALES_CONTACT = {
  phone: "8826302765",
  phoneHref: "tel:+918826302765",
  email: "contact@practivo.net",
} as const;

/** Builds a mailto link with a pre-filled subject so enquiries are easy to triage. */
export const buildMailto = (subject: string, body?: string) => {
  const params = new URLSearchParams({ subject });
  if (body) params.set("body", body);
  // URLSearchParams encodes spaces as "+", which some mail clients show literally.
  return `mailto:${SALES_CONTACT.email}?${params.toString().replace(/\+/g, "%20")}`;
};

/* ------------------------------------------------------------------ */
/* Commission-based pricing                                            */
/* ------------------------------------------------------------------ */

export const COMMISSION_PLAN = {
  /** Fraction of each course sale retained by Practivo. */
  rate: 0.2,
  status: "coming-soon" as "coming-soon" | "available",
};

/* ------------------------------------------------------------------ */
/* Subscription plans                                                  */
/* ------------------------------------------------------------------ */

export type PlanId = "basic" | "standard" | "premium" | "enterprise" | "commission";

/** `subscription`: fixed monthly price. `commission`: % of each paid course sale. */
export type PlanKind = "subscription" | "commission";

/**
 * - `start`: send the visitor into the product (login/signup, or billing when signed in).
 * - `contact-sales`: open an email to the sales inbox.
 * - `notify`: open an email asking to be told when the plan launches.
 */
export type PlanCtaAction = "start" | "contact-sales" | "notify";

export interface SubscriptionPlan {
  id: PlanId;
  kind: PlanKind;
  name: string;
  description: string;
  /** Monthly price in INR. `null` means custom pricing. */
  monthlyPrice: number | null;
  /** Max learners. `null` means custom/negotiated. */
  learnerLimit: number | null;
  /** AI credits included. `null` means custom/negotiated. */
  aiCredits: number | null;
  /** Included features. For subscription plans these follow the learner/credit rows. */
  features: string[];
  highlighted?: boolean;
  badge?: string;
  cta: { label: string; action: PlanCtaAction };
}

const CORE_FEATURES = ["Course Management", "Learner Management"];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    kind: "subscription",
    name: "Basic",
    description: "For individual educators getting their first courses online.",
    monthlyPrice: 500,
    learnerLimit: 50,
    aiCredits: 2000,
    features: CORE_FEATURES,
    cta: { label: "Get Started", action: "start" },
  },
  {
    id: "standard",
    kind: "subscription",
    name: "Standard",
    description: "For growing educators who need more room and more AI.",
    monthlyPrice: 1000,
    learnerLimit: 100,
    aiCredits: 4000,
    features: CORE_FEATURES,
    highlighted: true,
    badge: "Most Popular",
    cta: { label: "Get Started", action: "start" },
  },
  {
    id: "premium",
    kind: "subscription",
    name: "Premium",
    description: "For coaching centres and teams teaching at scale.",
    monthlyPrice: 2000,
    learnerLimit: 250,
    aiCredits: 5000,
    features: CORE_FEATURES,
    cta: { label: "Get Started", action: "start" },
  },
  {
    id: "enterprise",
    kind: "subscription",
    name: "Enterprise",
    description: "For institutions that need custom scale, support, and integrations.",
    monthlyPrice: null,
    learnerLimit: null,
    aiCredits: null,
    features: ["Dedicated Support", "Custom Integrations", "Tailored Solutions"],
    cta: { label: "Contact Sales", action: "contact-sales" },
  },
];

/** Commission-based option, shown as its own card alongside the subscriptions. */
export const COMMISSION_CARD: SubscriptionPlan = {
  id: "commission",
  kind: "commission",
  name: "Commission",
  description: "For YouTubers and individual creators who want to pay only when they earn.",
  monthlyPrice: null,
  learnerLimit: null,
  aiCredits: null,
  features: [
    "No monthly subscription",
    "No upfront platform fee",
    "Charged only when a course is paid for",
    `You keep ${Math.round((1 - COMMISSION_PLAN.rate) * 100)}% of each sale*`,
  ],
  badge: COMMISSION_PLAN.status === "coming-soon" ? "Coming Soon" : undefined,
  cta: {
    label: COMMISSION_PLAN.status === "coming-soon" ? "Get Notified" : "Get Started",
    action: COMMISSION_PLAN.status === "coming-soon" ? "notify" : "start",
  },
};

/** Every card shown in the plans grid, in display order. */
export const PRICING_CARDS: SubscriptionPlan[] = [...SUBSCRIPTION_PLANS, COMMISSION_CARD];

export const COMMISSION_NOTIFY_MAILTO = buildMailto(
  "Notify me: commission-based pricing",
  "Hi Practivo team,\n\nPlease let me know when commission-based pricing is available.\n"
);

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

const numberFormatter = new Intl.NumberFormat("en-IN");
const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: PRICING_CURRENCY,
  maximumFractionDigits: 0,
});

export const formatNumber = (value: number) => numberFormatter.format(value);
export const formatPrice = (value: number) => currencyFormatter.format(value);
export const formatPercent = (fraction: number) => `${Math.round(fraction * 100)}%`;
