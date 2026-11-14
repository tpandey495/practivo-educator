import { ReactNode, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Paper,
  Slide,
  TextField,
  TextFieldProps,
  Typography,
} from "@mui/material";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ContactMailOutlinedIcon from "@mui/icons-material/ContactMailOutlined";
import EventRepeatOutlinedIcon from "@mui/icons-material/EventRepeatOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { useGetPaymentSettingsQuery, useSavePaymentSettingsMutation } from "../api/paymentSettingsApi";
import {
  INDIAN_STATES,
  PaymentFormErrors,
  PaymentFormValues,
  emptyPaymentForm,
  formFromSettings,
  toPaymentInput,
  validatePaymentForm,
} from "../utils/paymentForm";
import type { PaymentSettings as SavedSettings, PaymentSetupStatus, PayoutMethod } from "../types";
import { useAuth } from "../../../hooks/useAuth";
import { usePermissions } from "../../roles/hooks/usePermissions";
import { useSnackbar } from "../../../components/ui/Snackbar/SnackBarProvider";

const PRIMARY = "#4F39F6";
const BORDER = "#E5E7EB";
const GRADIENT = "linear-gradient(135deg, #4F39F6 0%, #8B5CF6 100%)";

const STATUS: Record<PaymentSetupStatus, { label: string; color: string; bg: string; dot: string; text: string }> = {
  not_configured: {
    label: "Not set up",
    color: "#B45309",
    bg: "#FFFBEB",
    dot: "#F59E0B",
    text: "Add your payout and tax details to start receiving money from course sales.",
  },
  pending: {
    label: "Pending verification",
    color: "#0369A1",
    bg: "#F0F9FF",
    dot: "#0EA5E9",
    text: "We're checking your details. This usually takes 1–2 working days.",
  },
  verified: {
    label: "Verified",
    color: "#047857",
    bg: "#ECFDF5",
    dot: "#10B981",
    text: "You're all set. Earnings are paid out on your chosen schedule.",
  },
};

const METHODS: { key: PayoutMethod; title: string; subtitle: string; meta: string; icon: ReactNode }[] = [
  { key: "bank", title: "Bank transfer", subtitle: "Any Indian bank account", meta: "INR · 1–2 working days", icon: <AccountBalanceOutlinedIcon /> },
  { key: "upi", title: "UPI", subtitle: "GPay, PhonePe, Paytm & more", meta: "INR · Instant", icon: <QrCode2OutlinedIcon /> },
  { key: "paypal", title: "PayPal", subtitle: "For international payouts", meta: "USD · PayPal fees apply", icon: <PublicOutlinedIcon /> },
];

const SCHEDULES = [
  { key: "weekly", title: "Weekly", subtitle: "Every Monday" },
  { key: "monthly", title: "Monthly", subtitle: "1st of every month" },
] as const;

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

const SectionCard = ({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) => (
  <Paper elevation={0} sx={{ borderRadius: 3, border: `1px solid ${BORDER}`, overflow: "hidden" }}>
    <Box sx={{ px: { xs: 2, md: 3 }, py: 2, display: "flex", alignItems: "center", gap: 1.5, borderBottom: `1px solid ${BORDER}`, bgcolor: "#FCFCFD" }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2,
          display: "grid",
          placeItems: "center",
          bgcolor: "#EEF2FF",
          color: PRIMARY,
          flexShrink: 0,
          "& svg": { fontSize: 20 },
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography fontWeight={700} fontSize={16} lineHeight={1.3}>
          {title}
        </Typography>
        <Typography fontSize={13} color="text.secondary">
          {description}
        </Typography>
      </Box>
    </Box>
    <Box sx={{ p: { xs: 2, md: 3 } }}>{children}</Box>
  </Paper>
);

/** Large radio-style card used for payout method, entity type and schedule. */
const ChoiceCard = ({
  selected,
  disabled,
  onClick,
  icon,
  title,
  subtitle,
  meta,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  icon?: ReactNode;
  title: string;
  subtitle: string;
  meta?: string;
}) => (
  <ButtonBase
    onClick={onClick}
    disabled={disabled}
    role="radio"
    aria-checked={selected}
    aria-label={title}
    sx={{
      textAlign: "left",
      alignItems: "flex-start",
      justifyContent: "flex-start",
      gap: 1.5,
      p: 2,
      borderRadius: 2.5,
      border: `1.5px solid ${selected ? PRIMARY : BORDER}`,
      bgcolor: selected ? "#F5F3FF" : "#fff",
      boxShadow: selected ? "0 0 0 3px rgba(79, 57, 246, 0.12)" : "none",
      transition: "all 0.15s ease",
      opacity: disabled && !selected ? 0.6 : 1,
      "&:hover": { borderColor: selected ? PRIMARY : "#C7D2FE" },
    }}
  >
    {icon && (
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          bgcolor: selected ? PRIMARY : "#F1F5F9",
          color: selected ? "#fff" : "#475569",
          transition: "all 0.15s ease",
        }}
      >
        {icon}
      </Box>
    )}
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography fontWeight={700} fontSize={15}>
        {title}
      </Typography>
      <Typography fontSize={13} color="text.secondary">
        {subtitle}
      </Typography>
      {meta && (
        <Typography fontSize={12} fontWeight={600} sx={{ mt: 0.75, color: selected ? PRIMARY : "#64748B" }}>
          {meta}
        </Typography>
      )}
    </Box>
    {selected ? (
      <CheckCircleIcon sx={{ color: PRIMARY, fontSize: 20 }} />
    ) : (
      <RadioButtonUncheckedIcon sx={{ color: "#CBD5E1", fontSize: 20 }} />
    )}
  </ButtonBase>
);

const SummaryRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 1 }}>
    <Typography fontSize={13} color="text.secondary">
      {label}
    </Typography>
    <Typography fontSize={13} fontWeight={600} textAlign="right" sx={{ wordBreak: "break-word" }}>
      {value}
    </Typography>
  </Box>
);

const payoutDestination = (s: SavedSettings) => {
  if (s.payoutMethod === "bank" && s.bank) return `${s.bank.bankName} ••••${s.bank.accountLast4}`;
  if (s.payoutMethod === "upi") return s.upiId;
  return s.paypalEmail;
};

const fieldGrid = { display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5 };
const fullRow = { gridColumn: { sm: "1 / -1" } };

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

const PaymentSettings = () => {
  const { showSnackbar } = useSnackbar();
  const { user } = useAuth();
  const { can } = usePermissions();
  const readOnly = !can("billing", "edit");
  const { data: settings, isLoading, isError } = useGetPaymentSettingsQuery();
  const [save, { isLoading: saving }] = useSavePaymentSettingsMutation();

  const initialValues = useMemo(
    () => (settings ? formFromSettings(settings) : emptyPaymentForm({ email: user?.email ?? "" })),
    [settings, user?.email]
  );
  const [values, setValues] = useState<PaymentFormValues>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const hasSavedAccount = !!settings?.bank?.accountLast4;
  const dirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  // Load saved settings (or prefill for a first-time setup)
  useEffect(() => {
    if (isLoading) return;
    setValues(initialValues);
    setSubmitted(false);
  }, [initialValues, isLoading]);

  // Show errors only after the first save attempt, then keep them live
  const errors: PaymentFormErrors = useMemo(
    () => (submitted ? validatePaymentForm(values, { hasSavedAccount }) : {}),
    [submitted, values, hasSavedAccount]
  );

  const set = <K extends keyof PaymentFormValues>(key: K, value: PaymentFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const locked = readOnly || saving;

  const field = (key: keyof PaymentFormValues, label: string, props: TextFieldProps = {}) => (
    <TextField
      label={label}
      value={values[key]}
      onChange={(e) => set(key, e.target.value as never)}
      size="small"
      fullWidth
      {...props}
      error={!!errors[key]}
      helperText={errors[key] ?? props.helperText}
      disabled={locked}
      sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, bgcolor: "#fff" }, ...props.sx }}
    />
  );

  const handleSave = async () => {
    setSubmitted(true);
    setSaveError(null);
    if (Object.keys(validatePaymentForm(values, { hasSavedAccount })).length) {
      showSnackbar({ message: "Some details need fixing. Check the highlighted fields.", severity: "error" });
      return;
    }
    try {
      await save(toPaymentInput(values)).unwrap();
      showSnackbar({ message: "Payment details saved. We'll verify them shortly." });
    } catch (err) {
      setSaveError((err as { data?: { message?: string } })?.data?.message ?? "Couldn't save your payment details.");
    }
  };

  const handleDiscard = () => {
    setValues(initialValues);
    setSubmitted(false);
    setSaveError(null);
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 4, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  const status = STATUS[settings?.status ?? "not_configured"];
  const isBusiness = values.entityType === "business";
  const showSaveBar = !readOnly && (dirty || !settings);

  return (
    <Box sx={{ pb: showSaveBar ? 14 : undefined }}>
      {/* Status */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
          Payout status
        </Typography>
        <Chip
          label={status.label}
          sx={{
            fontWeight: 600,
            color: status.color,
            bgcolor: status.bg,
            pl: 0.5,
            "&::before": { content: '""', width: 8, height: 8, borderRadius: "50%", bgcolor: status.dot, ml: 1 },
          }}
        />
      </Box>

      {isError && <Alert severity="error" sx={{ mb: 3 }}>Couldn't load your payment details.</Alert>}
      {readOnly && (
        <Alert severity="info" sx={{ mb: 3 }}>
          You can view these details, but your role can't change them.
        </Alert>
      )}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 320px" }, gap: 3, alignItems: "start" }}>
        {/* Form */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <SectionCard icon={<AccountBalanceWalletOutlinedIcon />} title="Payout method" description="Where your earnings are sent.">
            <Box role="radiogroup" aria-label="Payout method" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 1.5, mb: 3 }}>
              {METHODS.map((m) => (
                <ChoiceCard
                  key={m.key}
                  selected={values.payoutMethod === m.key}
                  disabled={locked}
                  onClick={() => set("payoutMethod", m.key)}
                  icon={m.icon}
                  title={m.title}
                  subtitle={m.subtitle}
                  meta={m.meta}
                />
              ))}
            </Box>

            {values.payoutMethod === "bank" && (
              <Box sx={fieldGrid}>
                {field("accountHolderName", "Account holder name", { required: true, helperText: "As printed on your passbook or cheque" })}
                {field("bankName", "Bank name", { required: true, placeholder: "e.g. HDFC Bank" })}
                {field("accountNumber", "Account number", {
                  required: !hasSavedAccount,
                  type: "password",
                  autoComplete: "off",
                  inputProps: { inputMode: "numeric" },
                  placeholder: hasSavedAccount ? `••••${settings?.bank?.accountLast4}` : undefined,
                  InputLabelProps: hasSavedAccount ? { shrink: true } : undefined,
                  helperText: hasSavedAccount ? "Leave blank to keep the saved account" : undefined,
                })}
                {field("confirmAccountNumber", "Confirm account number", {
                  required: !hasSavedAccount,
                  autoComplete: "off",
                  inputProps: { inputMode: "numeric" },
                })}
                {field("ifsc", "IFSC code", {
                  required: true,
                  placeholder: "HDFC0001234",
                  helperText: "11 characters, printed on your cheque book",
                  inputProps: { maxLength: 11, style: { textTransform: "uppercase" } },
                })}
              </Box>
            )}

            {values.payoutMethod === "upi" && (
              <Box sx={fieldGrid}>
                {field("upiId", "UPI ID", { required: true, placeholder: "name@okhdfcbank", helperText: "Find it in your UPI app's profile" })}
              </Box>
            )}

            {values.payoutMethod === "paypal" && (
              <Box sx={fieldGrid}>
                {field("paypalEmail", "PayPal email", {
                  required: true,
                  type: "email",
                  placeholder: "you@example.com",
                  helperText: "The email you sign in to PayPal with",
                })}
                <Alert severity="info" sx={{ ...fullRow, borderRadius: 2 }}>
                  PayPal payouts are sent in USD. PayPal may charge a conversion or receiving fee.
                </Alert>
              </Box>
            )}
          </SectionCard>

          <SectionCard icon={<ReceiptLongOutlinedIcon />} title="Business & tax details" description="Used for tax invoices and TDS. Must match your PAN card.">
            <Box role="radiogroup" aria-label="Account type" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mb: 3 }}>
              <ChoiceCard
                selected={!isBusiness}
                disabled={locked}
                onClick={() => set("entityType", "individual")}
                icon={<PersonOutlineIcon />}
                title="Individual"
                subtitle="Selling as yourself"
              />
              <ChoiceCard
                selected={isBusiness}
                disabled={locked}
                onClick={() => set("entityType", "business")}
                icon={<StorefrontOutlinedIcon />}
                title="Registered business"
                subtitle="Company, LLP or firm with a GSTIN"
              />
            </Box>

            <Box sx={fieldGrid}>
              <Box sx={fullRow}>{field("legalName", isBusiness ? "Registered business name" : "Full legal name", { required: true, helperText: "Exactly as on your PAN card" })}</Box>
              {field("pan", "PAN", {
                required: true,
                placeholder: "ABCDE1234F",
                inputProps: { maxLength: 10, style: { textTransform: "uppercase" } },
              })}
              {field("gstin", isBusiness ? "GSTIN" : "GSTIN (optional)", {
                required: isBusiness,
                placeholder: "22ABCDE1234F1Z5",
                inputProps: { maxLength: 15, style: { textTransform: "uppercase" } },
              })}
            </Box>

            <Divider sx={{ my: 3 }} />
            <Typography fontWeight={600} fontSize={14} sx={{ mb: 2 }}>
              {isBusiness ? "Registered address" : "Address"}
            </Typography>
            <Box sx={fieldGrid}>
              <Box sx={fullRow}>{field("line1", "Address line 1", { required: true, placeholder: "House / flat no., street" })}</Box>
              <Box sx={fullRow}>{field("line2", "Address line 2 (optional)", { placeholder: "Area, landmark" })}</Box>
              {field("city", "City", { required: true })}
              {field("state", "State", {
                required: true,
                select: true,
                SelectProps: { MenuProps: { PaperProps: { sx: { maxHeight: 320 } } } },
                children: INDIAN_STATES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                )),
              })}
              {field("postalCode", "PIN code", { required: true, inputProps: { maxLength: 6, inputMode: "numeric" } })}
              <TextField label="Country" value="India" size="small" disabled fullWidth sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }} />
            </Box>
          </SectionCard>

          <SectionCard icon={<ContactMailOutlinedIcon />} title="Payment contact" description="Payout receipts and tax invoices are sent here.">
            <Box sx={fieldGrid}>
              {field("email", "Email", { required: true, type: "email" })}
              {field("phone", "Mobile number", {
                required: true,
                inputProps: { inputMode: "tel", maxLength: 14 },
                InputProps: { startAdornment: <Typography sx={{ mr: 1, color: "text.secondary", fontSize: 14 }}>+91</Typography> },
              })}
            </Box>
          </SectionCard>

          <SectionCard icon={<EventRepeatOutlinedIcon />} title="Payout schedule" description="How often your earnings are sent.">
            <Box role="radiogroup" aria-label="Payout schedule" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
              {SCHEDULES.map((s) => (
                <ChoiceCard
                  key={s.key}
                  selected={values.payoutSchedule === s.key}
                  disabled={locked}
                  onClick={() => set("payoutSchedule", s.key)}
                  title={s.title}
                  subtitle={s.subtitle}
                />
              ))}
            </Box>
          </SectionCard>

          {saveError && <Alert severity="error">{saveError}</Alert>}
        </Box>

        {/* Summary */}
        <Box sx={{ position: { lg: "sticky" }, top: { lg: 120 }, display: "flex", flexDirection: "column", gap: 2 }}>
          <Paper elevation={0} sx={{ borderRadius: 3, overflow: "hidden", border: `1px solid ${BORDER}` }}>
            <Box sx={{ p: 2.5, background: GRADIENT, color: "#fff" }}>
              <Typography fontSize={13} sx={{ opacity: 0.85 }}>
                Payouts go to
              </Typography>
              <Typography fontWeight={700} fontSize={18} sx={{ mt: 0.5, wordBreak: "break-word" }}>
                {settings ? payoutDestination(settings) : "Not added yet"}
              </Typography>
              <Typography fontSize={12} sx={{ opacity: 0.85, mt: 0.5 }}>
                {settings ? METHODS.find((m) => m.key === settings.payoutMethod)?.title : "Choose a payout method to get started"}
              </Typography>
            </Box>
            <Box sx={{ px: 2.5, py: 1.5 }}>
              <SummaryRow
                label="Status"
                value={<span style={{ color: status.color }}>{status.label}</span>}
              />
              <Divider />
              <SummaryRow label="Currency" value={settings?.currency ?? "—"} />
              <Divider />
              <SummaryRow
                label="Schedule"
                value={settings ? SCHEDULES.find((s) => s.key === settings.payoutSchedule)?.title : "—"}
              />
              <Divider />
              <SummaryRow label="PAN" value={settings ? `${settings.business.pan.slice(0, 2)}•••••${settings.business.pan.slice(-3)}` : "—"} />
              {settings?.updatedAt && (
                <>
                  <Divider />
                  <SummaryRow label="Last updated" value={new Date(settings.updatedAt).toLocaleDateString()} />
                </>
              )}
            </Box>
          </Paper>

          <Box sx={{ p: 2, borderRadius: 3, bgcolor: status.bg }}>
            <Typography fontSize={13} sx={{ color: status.color }}>
              {status.text}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1, px: 0.5, color: "text.secondary" }}>
            <LockOutlinedIcon sx={{ fontSize: 16, mt: "2px" }} />
            <Typography fontSize={12}>
              Your bank and tax details are stored encrypted. Only the last 4 digits of your account number are ever shown.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Save bar */}
      <Box sx={{ position: "fixed", left: 0, right: 0, bottom: 24, zIndex: 1200, display: "flex", justifyContent: "center", px: 2, pointerEvents: "none" }}>
      <Slide direction="up" in={showSaveBar} mountOnEnter unmountOnExit>
        <Paper
          elevation={0}
          sx={{
            pointerEvents: "auto",
            width: { xs: "100%", sm: "auto" },
            minWidth: { sm: 480 },
            px: 2.5,
            py: 1.5,
            borderRadius: 3,
            border: `1px solid ${BORDER}`,
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography fontSize={14} fontWeight={500}>
            {settings ? "You have unsaved changes" : "Finish setting up payouts"}
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            {dirty && (
              <Button onClick={handleDiscard} disabled={saving} sx={{ textTransform: "none", color: "text.secondary" }}>
                Discard
              </Button>
            )}
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
              sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, px: 2.5, background: GRADIENT, boxShadow: "none" }}
            >
              {settings ? "Save changes" : "Save payment details"}
            </Button>
          </Box>
        </Paper>
      </Slide>
      </Box>
    </Box>
  );
};

export default PaymentSettings;
