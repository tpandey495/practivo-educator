export type PayoutMethod = "bank" | "upi" | "paypal";
export type EntityType = "individual" | "business";
export type PayoutSchedule = "weekly" | "monthly";
/** not_configured → pending (after save) → verified (by the payments team) */
export type PaymentSetupStatus = "not_configured" | "pending" | "verified";

export interface PaymentAddress {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface BusinessDetails {
  entityType: EntityType;
  legalName: string;
  pan: string;
  /** Optional for individuals */
  gstin: string;
  address: PaymentAddress;
}

export interface PaymentContact {
  email: string;
  phone: string;
}

/** What the form sends. `accountNumber` is blank when keeping the saved account. */
export interface PaymentSettingsInput {
  payoutMethod: PayoutMethod;
  bank?: {
    accountHolderName: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  upiId?: string;
  paypalEmail?: string;
  business: BusinessDetails;
  contact: PaymentContact;
  payoutSchedule: PayoutSchedule;
}

/** What the API returns. The full account number is never sent back. */
export interface PaymentSettings {
  status: PaymentSetupStatus;
  payoutMethod: PayoutMethod;
  bank?: {
    accountHolderName: string;
    accountLast4: string;
    ifsc: string;
    bankName: string;
  };
  upiId?: string;
  paypalEmail?: string;
  business: BusinessDetails;
  contact: PaymentContact;
  payoutSchedule: PayoutSchedule;
  /** INR for bank/UPI, USD for PayPal */
  currency: string;
  updatedAt: string;
}
