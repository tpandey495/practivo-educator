import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeIndianRupee,
  Bell,
  CalendarOff,
  Coins,
  Layers,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import MarketingHeader from "../components/common/MarketingHeader";
import MarketingFooter from "../components/common/MarketingFooter";
import PricingCard from "../features/pricing/components/PricingCard";
import FaqAccordion, { type FaqItem } from "../features/pricing/components/FaqAccordion";
import {
  COMMISSION_NOTIFY_MAILTO,
  COMMISSION_PLAN,
  PRICING_CARDS,
  SALES_CONTACT,
  buildMailto,
  formatPercent,
  type SubscriptionPlan,
} from "../features/pricing/config/pricing.config";
import { useAuth } from "../hooks/useAuth";
import "./LandingPage.css";
import "./PricingPage.css";

const commissionRate = formatPercent(COMMISSION_PLAN.rate);
const creatorShare = formatPercent(1 - COMMISSION_PLAN.rate);
const isCommissionComingSoon = COMMISSION_PLAN.status === "coming-soon";

const NOTIFY_MAILTO = COMMISSION_NOTIFY_MAILTO;
const CONTACT_MAILTO = buildMailto("Pricing enquiry");

const contactLink = (
  <a href={`mailto:${SALES_CONTACT.email}`}>{SALES_CONTACT.email}</a>
);

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What are AI credits?",
    answer: (
      <p>
        AI credits are used when you use Practivo's AI features, such as generating course
        content and practice questions. Each plan comes with its own credit allocation, and how
        many credits an action uses depends on the feature. You can see your balance and usage
        on the Billing page in your dashboard.
      </p>
    ),
  },
  {
    question: "Can I upgrade or downgrade my subscription?",
    answer: (
      <p>
        Yes, you can move between plans as your needs change. To change your plan, contact us
        at {contactLink} and we'll take you through your options and how the change affects
        your billing.
      </p>
    ),
  },
  {
    question: "What happens when I reach my learner limit?",
    answer: (
      <p>
        Each plan has a maximum number of learners. If you're getting close to yours, contact us
        at {contactLink} to move to a higher plan or talk about an Enterprise setup with custom
        limits.
      </p>
    ),
  },
  {
    question: "Can I purchase additional AI credits?",
    answer: (
      <p>
        Yes. If you run low, you can buy extra AI credit packs at any time from the Billing page
        in your Practivo dashboard.
      </p>
    ),
  },
  {
    question: "What is included in the Enterprise plan?",
    answer: (
      <p>
        Enterprise is built around your organisation: custom learner limits, a custom AI credit
        allocation, dedicated support, custom integrations, and solutions tailored to how you
        teach. Pricing depends on your requirements. Call us on{" "}
        <a href={SALES_CONTACT.phoneHref}>{SALES_CONTACT.phone}</a> or email {contactLink}.
      </p>
    ),
  },
  {
    question: "How does commission-based pricing work?",
    answer: (
      <p>
        Commission-based pricing is for YouTubers and individual creators who'd rather pay only
        when they earn. There's no monthly subscription and no upfront platform fee. You're
        charged only when a learner pays for one of your courses: Practivo keeps a{" "}
        {commissionRate} commission on that sale and you keep the remaining {creatorShare}, before
        payment processing fees and applicable taxes. If no course is sold, you pay nothing.
      </p>
    ),
  },
  {
    question: "When will commission-based pricing become available?",
    answer: (
      <p>
        We're still building it and haven't announced a launch date yet. Click{" "}
        <a href={NOTIFY_MAILTO}>Get Notified When Available</a> and we'll let you know as soon as
        it's ready.
      </p>
    ),
  },
];

const VALUE_POINTS = [
  { icon: Users, label: "Plans that grow with your learners" },
  { icon: Sparkles, label: "AI credits included in every plan" },
  { icon: Wallet, label: "Commission option for creators" },
];

export default function PricingPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    document.title = "Pricing — Practivo";
  }, []);

  // Signed-in users pick a plan and pay from the in-app Plans page;
  // everyone else signs in first (same flow as the landing page CTAs).
  const handleGetStarted = (plan?: SubscriptionPlan) =>
    navigate(isLoggedIn ? (plan ? `/plans?plan=${plan.id}` : "/plans") : "/login");

  return (
    <div className="landing-page-root pricing-page">
      <MarketingHeader />

      <main>
        {/* Hero */}
        <section className="pricing-hero" aria-labelledby="pricing-hero-title">
          <div className="page-container">
            <div className="eyebrow">
              <Layers size={15} aria-hidden="true" /> FLEXIBLE PLANS FOR EVERY EDUCATOR
            </div>
            <h1 id="pricing-hero-title">
              Simple, <span>Transparent</span> Pricing
            </h1>
            <p className="hero-description">
              Choose the perfect plan to grow your learning platform. Whether you're an individual
              creator or a growing educational institution, Practivo has a plan for you.
            </p>
            <ul className="pricing-value-points" aria-label="Pricing highlights">
              {VALUE_POINTS.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <Icon size={14} aria-hidden="true" /> {label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Subscription plans */}
        <section
          id="plans"
          className="section page-container pricing-plans"
          aria-labelledby="plans-title"
        >
          <div className="pricing-section-intro">
            <div className="section-label">Subscription</div>
            <h2 id="plans-title" className="section-heading">
              Subscription Plans
            </h2>
            <p className="section-description">
              Get everything you need to create, manage, and grow your online learning platform.
              Prefer to pay only when you sell? Choose commission-based.
            </p>
          </div>

          <div className="pricing-grid">
            {PRICING_CARDS.map((plan) => (
              <PricingCard key={plan.id} plan={plan} onStart={handleGetStarted} />
            ))}
          </div>

          <p className="pricing-footnote">
            Subscription prices are in Indian Rupees (INR), billed monthly. Need more AI credits? Extra packs
            are available from your Billing page.
          </p>
        </section>

        {/* Commission-based pricing */}
        <section
          id="commission"
          className="commission-band"
          aria-labelledby="commission-title"
        >
          <div className="page-container commission-grid">
            <div className="commission-copy">
              {isCommissionComingSoon && (
                <span className="commission-badge">Coming Soon</span>
              )}
              <h2 id="commission-title">
                Sell Courses.
                <br />
                <span>Pay Only When You Earn.</span>
              </h2>
              <p className="commission-description">
                Built for YouTubers, independent educators, and individual content creators. Pay
                nothing to get started. You're charged only when a learner pays for your course.
              </p>

              <ul className="commission-points">
                <li>
                  <CalendarOff size={17} aria-hidden="true" />
                  <span>No fixed monthly subscription.</span>
                </li>
                <li>
                  <BadgeIndianRupee size={17} aria-hidden="true" />
                  <span>No upfront platform fee. Publish your courses for free.</span>
                </li>
                <li>
                  <Coins size={17} aria-hidden="true" />
                  <span>
                    You're charged only when a course is paid for: Practivo takes a{" "}
                    {commissionRate} commission on that sale.
                  </span>
                </li>
                <li>
                  <Wallet size={17} aria-hidden="true" />
                  <span>
                    You keep the remaining {creatorShare}, before applicable payment processing
                    fees and taxes.
                  </span>
                </li>
              </ul>

              <a className="landing-btn commission-cta" href={NOTIFY_MAILTO}>
                <Bell size={15} aria-hidden="true" /> Get Notified When Available
              </a>
            </div>

            <div className="commission-visual" aria-hidden="true">
              <div className="commission-rate-card">
                <div className="commission-rate-label">Commission on course sales</div>
                <div className="commission-rate">{commissionRate}</div>
                <div className="commission-split">
                  <div
                    className="commission-split-bar commission-split-bar--creator"
                    style={{ flexBasis: creatorShare }}
                  />
                  <div
                    className="commission-split-bar commission-split-bar--platform"
                    style={{ flexBasis: commissionRate }}
                  />
                </div>
                <div className="commission-split-legend">
                  <span>
                    <i className="dot dot--creator" /> You keep {creatorShare}
                  </span>
                  <span>
                    <i className="dot dot--platform" /> Practivo {commissionRate}
                  </span>
                </div>
                <div className="commission-rate-foot">
                  ₹0 / month · Charged only when a course is paid for
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section page-container pricing-faq" aria-labelledby="faq-title">
          <div className="pricing-section-intro">
            <div className="section-label">FAQ</div>
            <h2 id="faq-title" className="section-heading">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqAccordion items={FAQ_ITEMS} />
        </section>

        {/* Final CTA */}
        <section className="cta-band" aria-labelledby="pricing-cta-title">
          <div className="page-container cta-content">
            <div>
              <h2 id="pricing-cta-title">Ready to Build Your Learning Platform?</h2>
              <p>Start building engaging learning experiences with Practivo.</p>
            </div>
            <div className="pricing-cta-actions">
              <button
                type="button"
                className="landing-btn landing-btn-default hero-button"
                onClick={() => handleGetStarted()}
              >
                Get Started <ArrowRight size={14} aria-hidden="true" />
              </button>
              <a className="landing-btn hero-button pricing-cta-secondary" href={CONTACT_MAILTO}>
                Contact Us
              </a>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
