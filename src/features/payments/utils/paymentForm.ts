import type { EntityType, PaymentSettings, PaymentSettingsInput, PayoutMethod, PayoutSchedule } from "../types";

/** Flat form state; nested into PaymentSettingsInput on save. */
export interface PaymentFormValues {
  payoutMethod: PayoutMethod;
  accountHolderName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifsc: string;
  bankName: string;
  upiId: string;
  paypalEmail: string;
  entityType: EntityType;
  legalName: string;
  pan: string;
  gstin: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  email: string;
  phone: string;
  payoutSchedule: PayoutSchedule;
}

export type PaymentFormErrors = Partial<Record<keyof PaymentFormValues, string>>;

export const PATTERNS = {
  accountNumber: /^\d{9,18}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  upiId: /^[\w.-]{2,256}@[a-zA-Z]{2,64}$/,
  pan: /^[A-Z]{5}\d{4}[A-Z]$/,
  gstin: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
  postalCode: /^[1-9]\d{5}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[6-9]\d{9}$/,
};

export const emptyPaymentForm = (defaults: Partial<PaymentFormValues> = {}): PaymentFormValues => ({
  payoutMethod: "bank",
  accountHolderName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifsc: "",
  bankName: "",
  upiId: "",
  paypalEmail: "",
  entityType: "individual",
  legalName: "",
  pan: "",
  gstin: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  email: "",
  phone: "",
  payoutSchedule: "monthly",
  ...defaults,
});

/** Fill the form from saved settings. Account number stays blank (we only have the last 4). */
export const formFromSettings = (s: PaymentSettings): PaymentFormValues =>
  emptyPaymentForm({
    payoutMethod: s.payoutMethod,
    accountHolderName: s.bank?.accountHolderName ?? "",
    ifsc: s.bank?.ifsc ?? "",
    bankName: s.bank?.bankName ?? "",
    upiId: s.upiId ?? "",
    paypalEmail: s.paypalEmail ?? "",
    entityType: s.business.entityType,
    legalName: s.business.legalName,
    pan: s.business.pan,
    gstin: s.business.gstin,
    line1: s.business.address.line1,
    line2: s.business.address.line2,
    city: s.business.address.city,
    state: s.business.address.state,
    postalCode: s.business.address.postalCode,
    email: s.contact.email,
    phone: s.contact.phone,
    payoutSchedule: s.payoutSchedule,
  });

/** Uppercase codes and strip spaces so "hdfc 0001234" style input still validates. */
export const normalise = (v: PaymentFormValues): PaymentFormValues => ({
  ...v,
  accountHolderName: v.accountHolderName.trim(),
  accountNumber: v.accountNumber.replace(/\s/g, ""),
  confirmAccountNumber: v.confirmAccountNumber.replace(/\s/g, ""),
  ifsc: v.ifsc.replace(/\s/g, "").toUpperCase(),
  bankName: v.bankName.trim(),
  upiId: v.upiId.trim(),
  paypalEmail: v.paypalEmail.trim().toLowerCase(),
  legalName: v.legalName.trim(),
  pan: v.pan.replace(/\s/g, "").toUpperCase(),
  gstin: v.gstin.replace(/\s/g, "").toUpperCase(),
  line1: v.line1.trim(),
  line2: v.line2.trim(),
  city: v.city.trim(),
  postalCode: v.postalCode.replace(/\s/g, ""),
  email: v.email.trim().toLowerCase(),
  phone: v.phone.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""),
});

/**
 * Field errors for the form, keyed by field.
 * `hasSavedAccount` lets a creator leave the account number blank to keep the saved one.
 */
export const validatePaymentForm = (
  raw: PaymentFormValues,
  { hasSavedAccount = false }: { hasSavedAccount?: boolean } = {}
): PaymentFormErrors => {
  const v = normalise(raw);
  const e: PaymentFormErrors = {};
  const required = (field: keyof PaymentFormValues, label: string) => {
    if (!String(v[field]).trim()) e[field] = `${label} is required`;
  };

  if (v.payoutMethod === "bank") {
    required("accountHolderName", "Account holder name");
    required("bankName", "Bank name");
    required("ifsc", "IFSC code");
    if (v.ifsc && !PATTERNS.ifsc.test(v.ifsc)) e.ifsc = "Enter a valid 11-character IFSC code, e.g. HDFC0001234";

    const keepingSaved = hasSavedAccount && !v.accountNumber && !v.confirmAccountNumber;
    if (!keepingSaved) {
      if (!v.accountNumber) e.accountNumber = "Account number is required";
      else if (!PATTERNS.accountNumber.test(v.accountNumber)) e.accountNumber = "Account number should be 9 to 18 digits";
      if (v.accountNumber !== v.confirmAccountNumber) e.confirmAccountNumber = "Account numbers don't match";
    }
  } else if (v.payoutMethod === "upi") {
    required("upiId", "UPI ID");
    if (v.upiId && !PATTERNS.upiId.test(v.upiId)) e.upiId = "Enter a valid UPI ID, e.g. name@okhdfcbank";
  } else {
    required("paypalEmail", "PayPal email");
    if (v.paypalEmail && !PATTERNS.email.test(v.paypalEmail)) e.paypalEmail = "Enter the email address of your PayPal account";
  }

  required("legalName", v.entityType === "business" ? "Registered business name" : "Full legal name");
  required("pan", "PAN");
  if (v.pan && !PATTERNS.pan.test(v.pan)) e.pan = "Enter a valid PAN, e.g. ABCDE1234F";
  if (v.entityType === "business") required("gstin", "GSTIN");
  if (v.gstin && !PATTERNS.gstin.test(v.gstin)) e.gstin = "Enter a valid 15-character GSTIN";
  else if (v.gstin && v.pan && PATTERNS.pan.test(v.pan) && v.gstin.slice(2, 12) !== v.pan) {
    e.gstin = "GSTIN doesn't match this PAN";
  }

  required("line1", "Address");
  required("city", "City");
  required("state", "State");
  required("postalCode", "PIN code");
  if (v.postalCode && !PATTERNS.postalCode.test(v.postalCode)) e.postalCode = "Enter a valid 6-digit PIN code";

  required("email", "Email");
  if (v.email && !PATTERNS.email.test(v.email)) e.email = "Enter a valid email address";
  required("phone", "Phone number");
  if (v.phone && !PATTERNS.phone.test(v.phone)) e.phone = "Enter a valid 10-digit mobile number";

  return e;
};

export const toPaymentInput = (raw: PaymentFormValues): PaymentSettingsInput => {
  const v = normalise(raw);
  return {
    payoutMethod: v.payoutMethod,
    ...(v.payoutMethod === "bank" && {
      bank: { accountHolderName: v.accountHolderName, accountNumber: v.accountNumber, ifsc: v.ifsc, bankName: v.bankName },
    }),
    ...(v.payoutMethod === "upi" && { upiId: v.upiId }),
    ...(v.payoutMethod === "paypal" && { paypalEmail: v.paypalEmail }),
    business: {
      entityType: v.entityType,
      legalName: v.legalName,
      pan: v.pan,
      gstin: v.gstin,
      address: { line1: v.line1, line2: v.line2, city: v.city, state: v.state, postalCode: v.postalCode, country: "India" },
    },
    contact: { email: v.email, phone: v.phone },
    payoutSchedule: v.payoutSchedule,
  };
};

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];
