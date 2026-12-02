import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import {
  COMMISSION_CARD,
  COMMISSION_NOTIFY_MAILTO,
  COMMISSION_PLAN,
  SALES_CONTACT,
  buildMailto,
  formatNumber,
  formatPercent,
  formatPrice,
  type PlanId,
  type SubscriptionPlan,
} from "../../pricing/config/pricing.config";
import { useCreateSubscriptionCheckoutMutation } from "../api/subscriptionApi";
import { useSubscription } from "../hooks/useSubscription";
import { getPurchasablePlans, safeReturnPath } from "../utils/plans";

const BRAND = "#4F39F6";
const BORDER = "#E2E8F0";

const cardSx = { p: { xs: 2.5, md: 3 }, borderRadius: 3, border: `1px solid ${BORDER}` };

const featureRows = (plan: SubscriptionPlan) => [
  `Up to ${formatNumber(plan.learnerLimit ?? 0)} learners`,
  `${formatNumber(plan.aiCredits ?? 0)} AI credits`,
  ...plan.features,
];

const Plans = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { subscription, plan: currentPlan, hasActiveSubscription, isLoading, refetch } =
    useSubscription();
  const [createCheckout, { isLoading: isRedirecting }] = useCreateSubscriptionCheckoutMutation();

  const purchasable = useMemo(() => getPurchasablePlans(), []);
  const returnTo = safeReturnPath(params.get("returnTo"));
  const checkoutStatus = params.get("status");

  const initialPlan =
    purchasable.find((p) => p.id === params.get("plan"))?.id ??
    purchasable.find((p) => p.highlighted)?.id ??
    purchasable[0]?.id;

  const [selectedId, setSelectedId] = useState<PlanId | undefined>(initialPlan);
  const [error, setError] = useState<string | null>(null);

  const selected = purchasable.find((p) => p.id === selectedId);
  const isCurrentSelection = hasActiveSubscription && subscription?.planId === selectedId;

  // Coming back from the payment provider: refresh the subscription state.
  useEffect(() => {
    if (checkoutStatus === "success") refetch();
  }, [checkoutStatus, refetch]);

  const dismissStatus = () => {
    const next = new URLSearchParams(params);
    next.delete("status");
    setParams(next, { replace: true });
  };

  const handleContinue = async () => {
    if (!selected) return;
    setError(null);

    const back = (status: "success" | "cancelled") => {
      const qs = new URLSearchParams({ status, plan: selected.id });
      if (returnTo) qs.set("returnTo", returnTo);
      return `${window.location.origin}/plans?${qs.toString()}`;
    };

    try {
      const { checkoutUrl } = await createCheckout({
        planId: selected.id,
        successUrl: back("success"),
        cancelUrl: back("cancelled"),
      }).unwrap();
      window.location.assign(checkoutUrl);
    } catch (err: any) {
      setError(err?.data?.message || "We couldn't start checkout. Please try again.");
    }
  };

  if (isLoading && !subscription) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 3, pb: { xs: 14, sm: 12 } }}>
      {/* Return from checkout */}
      {checkoutStatus === "success" && (
        <Alert
          severity="success"
          onClose={dismissStatus}
          action={
            returnTo && hasActiveSubscription ? (
              <Button size="small" onClick={() => navigate(returnTo)} sx={{ whiteSpace: "nowrap" }}>
                Back to your course
              </Button>
            ) : undefined
          }
        >
          {hasActiveSubscription
            ? "Payment complete. Your plan is active and you can now publish courses."
            : "Payment received. We're confirming it with the payment provider. Your plan will show as active here shortly."}
        </Alert>
      )}
      {checkoutStatus === "cancelled" && (
        <Alert severity="info" onClose={dismissStatus}>
          Checkout was cancelled. Choose a plan whenever you're ready.
        </Alert>
      )}

      {/* Current plan / free state */}
      <Paper elevation={0} sx={{ ...cardSx, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1 }}>
            Current plan
          </Typography>
          <Typography variant="h6" fontWeight={700}>
            {hasActiveSubscription && currentPlan ? currentPlan.name : "Free"}
          </Typography>
          <Typography color="text.secondary" fontSize={14}>
            {hasActiveSubscription
              ? subscription?.currentPeriodEnd
                ? `Renews on ${new Date(subscription.currentPeriodEnd).toLocaleDateString("en-IN", { dateStyle: "medium" })}.`
                : "Your subscription is active."
              : "Create and edit courses for free. Choose a plan below to publish them to learners."}
          </Typography>
        </Box>
        {!hasActiveSubscription && (
          <Chip
            icon={<LockOutlinedIcon sx={{ fontSize: 16 }} />}
            label="Publishing locked"
            sx={{ bgcolor: "#FEF3C7", color: "#92400E", fontWeight: 600, "& .MuiChip-icon": { color: "#92400E" } }}
          />
        )}
        {subscription?.status === "past_due" && (
          <Alert severity="warning" sx={{ width: "100%" }}>
            Your last payment didn't go through, so publishing is paused. Choose a plan to continue.
          </Alert>
        )}
      </Paper>

      {/* Plan selection */}
      <Box>
        <Typography variant="h6" fontWeight={700}>
          Choose your plan
        </Typography>
        <Typography color="text.secondary" fontSize={14} sx={{ mb: 2 }}>
          Billed monthly in Indian Rupees (INR). You'll complete payment on a secure checkout page.
        </Typography>

        <Box
          role="radiogroup"
          aria-label="Subscription plans"
          sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" } }}
        >
          {purchasable.map((plan) => {
            const isSelected = plan.id === selectedId;
            const isCurrent = hasActiveSubscription && subscription?.planId === plan.id;
            return (
              <ButtonBase
                key={plan.id}
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedId(plan.id)}
                focusRipple
                sx={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  textAlign: "left",
                  p: 2.5,
                  borderRadius: 3,
                  border: "2px solid",
                  borderColor: isSelected ? BRAND : BORDER,
                  bgcolor: isSelected ? "#F5F3FF" : "background.paper",
                  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                  "&:hover": { borderColor: isSelected ? BRAND : "#A5B4FC" },
                  "&.Mui-focusVisible": { boxShadow: `0 0 0 3px rgba(79, 57, 246, 0.25)` },
                }}
              >
                {(plan.badge || isCurrent) && (
                  <Chip
                    label={isCurrent ? "Current plan" : plan.badge}
                    size="small"
                    sx={{
                      position: "absolute",
                      top: -11,
                      left: 16,
                      height: 22,
                      fontSize: 11,
                      fontWeight: 700,
                      bgcolor: isCurrent ? "#16a34a" : BRAND,
                      color: "#fff",
                    }}
                  />
                )}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Typography fontWeight={700} fontSize={16}>
                    {plan.name}
                  </Typography>
                  {isSelected ? (
                    <CheckCircleIcon sx={{ color: BRAND }} />
                  ) : (
                    <RadioButtonUncheckedIcon sx={{ color: "#CBD5E1" }} />
                  )}
                </Box>
                <Typography color="text.secondary" fontSize={13} sx={{ mt: 0.5, minHeight: { md: 40 } }}>
                  {plan.description}
                </Typography>
                <Typography sx={{ mt: 2, mb: 2 }}>
                  <Box component="span" sx={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>
                    {formatPrice(plan.monthlyPrice!)}
                  </Box>
                  <Box component="span" sx={{ fontSize: 13, color: "text.secondary" }}>
                    {" "}/month
                  </Box>
                </Typography>
                <Box
                  component="ul"
                  sx={{ listStyle: "none", p: 0, m: 0, pt: 2, borderTop: `1px solid ${BORDER}`, display: "grid", gap: 1 }}
                >
                  {featureRows(plan).map((f) => (
                    <Box component="li" key={f} sx={{ display: "flex", gap: 1, fontSize: 13.5, color: "#1f2937" }}>
                      <CheckIcon sx={{ fontSize: 17, color: isSelected ? BRAND : "#16a34a", mt: "1px" }} />
                      {f}
                    </Box>
                  ))}
                </Box>
              </ButtonBase>
            );
          })}
        </Box>
      </Box>

      {/* Other options */}
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
        <Paper elevation={0} sx={{ ...cardSx, display: "flex", gap: 2, alignItems: "flex-start" }}>
          <ApartmentOutlinedIcon sx={{ color: BRAND, mt: 0.5 }} />
          <Box sx={{ flex: 1 }}>
            <Typography fontWeight={700}>Enterprise</Typography>
            <Typography color="text.secondary" fontSize={13.5} sx={{ mt: 0.5, mb: 1.5 }}>
              Custom learner limits, custom AI credits, dedicated support and integrations. Call{" "}
              <a href={SALES_CONTACT.phoneHref} style={{ color: BRAND }}>{SALES_CONTACT.phone}</a> or email us.
            </Typography>
            <Button
              variant="outlined"
              href={buildMailto("Enterprise plan enquiry")}
              sx={{ "&:hover": { color: "#fff" } }}
            >
              Contact Sales
            </Button>
          </Box>
        </Paper>

        <Paper elevation={0} sx={{ ...cardSx, bgcolor: "#F5F3FF", borderStyle: "dashed", display: "flex", gap: 2, alignItems: "flex-start" }}>
          <NotificationsActiveOutlinedIcon sx={{ color: BRAND, mt: 0.5 }} />
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Typography fontWeight={700}>{COMMISSION_CARD.name}-based</Typography>
              {COMMISSION_CARD.badge && (
                <Chip label={COMMISSION_CARD.badge} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 700 }} />
              )}
            </Box>
            <Typography color="text.secondary" fontSize={13.5} sx={{ mt: 0.5, mb: 1.5 }}>
              For YouTubers and individual creators. No monthly fee. You're charged{" "}
              {formatPercent(COMMISSION_PLAN.rate)} only when a learner pays for your course.
            </Typography>
            <Button
              variant="outlined"
              href={COMMISSION_NOTIFY_MAILTO}
              sx={{ "&:hover": { color: "#fff" } }}
            >
              Get Notified
            </Button>
          </Box>
        </Paper>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Checkout summary */}
      {selected && (
        <Paper
          elevation={0}
          role="region"
          aria-label="Checkout summary"
          sx={{
            position: "sticky",
            bottom: 16,
            zIndex: 2,
            p: 2,
            px: { xs: 2, md: 3 },
            borderRadius: 3,
            border: `1px solid ${BORDER}`,
            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography fontSize={13} color="text.secondary">
              Selected plan
            </Typography>
            <Typography fontWeight={700}>
              {selected.name} · {formatPrice(selected.monthlyPrice!)}/month
            </Typography>
          </Box>
          <Button
            onClick={handleContinue}
            disabled={isRedirecting || isCurrentSelection}
            startIcon={isRedirecting ? <CircularProgress size={16} color="inherit" /> : <LockOutlinedIcon />}
            sx={{ fontWeight: 600, fontSize: 14, px: 3, minWidth: { xs: "100%", sm: 0 } }}
          >
            {isCurrentSelection ? "Current plan" : isRedirecting ? "Redirecting…" : "Continue to payment"}
          </Button>
        </Paper>
      )}
    </Box>
  );
};

export default Plans;
