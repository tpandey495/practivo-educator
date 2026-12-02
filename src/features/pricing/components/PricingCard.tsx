import { ArrowDown, ArrowRight, Bell, Check, Mail, Phone } from "lucide-react";
import {
  COMMISSION_NOTIFY_MAILTO,
  COMMISSION_PLAN,
  SALES_CONTACT,
  buildMailto,
  formatNumber,
  formatPercent,
  formatPrice,
  type SubscriptionPlan,
} from "../config/pricing.config";

interface PricingCardProps {
  plan: SubscriptionPlan;
  /** Called for plans whose CTA action is `start`. */
  onStart: (plan: SubscriptionPlan) => void;
}

const getFeatureRows = (plan: SubscriptionPlan): string[] => {
  if (plan.kind === "commission") return plan.features;
  return [
    plan.learnerLimit === null
      ? "Custom Learner Limits"
      : `Up to ${formatNumber(plan.learnerLimit)} learners`,
    plan.aiCredits === null
      ? "Custom AI Credit Allocation"
      : `${formatNumber(plan.aiCredits)} AI Credits`,
    ...plan.features,
  ];
};

function PlanPrice({ plan }: { plan: SubscriptionPlan }) {
  if (plan.kind === "commission") {
    return (
      <>
        <span className="pricing-card-amount">{formatPercent(COMMISSION_PLAN.rate)}</span>
        <span className="pricing-card-period">per paid sale</span>
      </>
    );
  }
  if (plan.monthlyPrice === null) {
    return <span className="pricing-card-amount pricing-card-amount--custom">Custom</span>;
  }
  return (
    <>
      <span className="pricing-card-amount">{formatPrice(plan.monthlyPrice)}</span>
      <span className="pricing-card-period">/month</span>
    </>
  );
}

function PlanCta({ plan, onStart }: PricingCardProps) {
  const { action, label } = plan.cta;

  if (action === "contact-sales") {
    return (
      <a
        className="landing-btn landing-btn-outline pricing-card-cta"
        href={buildMailto(`${plan.name} plan enquiry`)}
      >
        {label} <ArrowRight size={14} aria-hidden="true" />
      </a>
    );
  }

  if (action === "notify") {
    return (
      <a
        className="landing-btn pricing-card-cta pricing-card-cta--ink"
        href={COMMISSION_NOTIFY_MAILTO}
        aria-label={`${label} when the ${plan.name} plan is available`}
      >
        <Bell size={14} aria-hidden="true" /> {label}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={`landing-btn ${plan.highlighted ? "landing-btn-default" : "landing-btn-outline"} pricing-card-cta`}
      onClick={() => onStart(plan)}
      aria-label={`${label} with the ${plan.name} plan`}
    >
      {label} <ArrowRight size={14} aria-hidden="true" />
    </button>
  );
}

export default function PricingCard({ plan, onStart }: PricingCardProps) {
  const headingId = `plan-${plan.id}-name`;
  const isCommission = plan.kind === "commission";

  const classes = [
    "pricing-card",
    plan.highlighted ? "pricing-card--highlighted" : "",
    plan.id === "enterprise" ? "pricing-card--enterprise" : "",
    isCommission ? "pricing-card--commission" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={classes} aria-labelledby={headingId}>
      {plan.badge && <span className="pricing-card-badge">{plan.badge}</span>}

      <h3 id={headingId} className="pricing-card-name">
        {plan.name}
      </h3>
      <p className="pricing-card-description">{plan.description}</p>

      <div className="pricing-card-price">
        <PlanPrice plan={plan} />
      </div>

      <PlanCta plan={plan} onStart={onStart} />

      <ul className="pricing-card-features" aria-label={`${plan.name} plan features`}>
        {getFeatureRows(plan).map((feature) => (
          <li key={feature}>
            <Check size={15} aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {plan.cta.action === "contact-sales" && (
        <div className="pricing-card-contact">
          <a href={SALES_CONTACT.phoneHref}>
            <Phone size={13} aria-hidden="true" /> {SALES_CONTACT.phone}
          </a>
          <a href={`mailto:${SALES_CONTACT.email}`}>
            <Mail size={13} aria-hidden="true" /> {SALES_CONTACT.email}
          </a>
        </div>
      )}

      {isCommission && (
        <div className="pricing-card-contact">
          <span className="pricing-card-note">*Before payment processing fees and taxes.</span>
          <a href="#commission">
            <ArrowDown size={13} aria-hidden="true" /> How commission pricing works
          </a>
        </div>
      )}
    </article>
  );
}
