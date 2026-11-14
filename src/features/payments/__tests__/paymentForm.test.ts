import { beforeEach, describe, expect, it } from "vitest";
import { emptyPaymentForm, toPaymentInput, validatePaymentForm } from "../utils/paymentForm";
import { resetMockPaymentSettings, saveMockPaymentSettings } from "../api/paymentSettingsApi";

const valid = emptyPaymentForm({
  accountHolderName: "Asha Rao",
  accountNumber: "123456789012",
  confirmAccountNumber: "123456789012",
  ifsc: "hdfc0001234",
  bankName: "HDFC Bank",
  legalName: "Asha Rao",
  pan: "abcde1234f",
  line1: "12 MG Road",
  city: "Bengaluru",
  state: "Karnataka",
  postalCode: "560001",
  email: "Asha@Example.com",
  phone: "+91 98765 43210",
});

describe("validatePaymentForm", () => {
  it("accepts a complete bank setup and normalises codes", () => {
    expect(validatePaymentForm(valid)).toEqual({});
    const input = toPaymentInput(valid);
    expect(input.bank?.ifsc).toBe("HDFC0001234");
    expect(input.business.pan).toBe("ABCDE1234F");
    expect(input.contact).toEqual({ email: "asha@example.com", phone: "9876543210" });
    expect(input.upiId).toBeUndefined();
  });

  it("flags bad formats", () => {
    const e = validatePaymentForm({ ...valid, ifsc: "HDFC123", pan: "12345", postalCode: "012345", phone: "12345" });
    expect(Object.keys(e).sort()).toEqual(["ifsc", "pan", "phone", "postalCode"]);
  });

  it("requires matching account numbers", () => {
    expect(validatePaymentForm({ ...valid, confirmAccountNumber: "000" }).confirmAccountNumber).toBeTruthy();
  });

  it("lets a saved account number be kept by leaving it blank", () => {
    const blank = { ...valid, accountNumber: "", confirmAccountNumber: "" };
    expect(validatePaymentForm(blank).accountNumber).toBeTruthy();
    expect(validatePaymentForm(blank, { hasSavedAccount: true })).toEqual({});
  });

  it("only checks UPI fields when UPI is chosen", () => {
    const upi = { ...valid, payoutMethod: "upi" as const, accountNumber: "", ifsc: "", upiId: "asha@okhdfc" };
    expect(validatePaymentForm(upi)).toEqual({});
    expect(validatePaymentForm({ ...upi, upiId: "asha" }).upiId).toBeTruthy();
    expect(toPaymentInput(upi).bank).toBeUndefined();
  });

  it("validates PayPal email and sends only that destination", () => {
    const pp = { ...valid, payoutMethod: "paypal" as const, accountNumber: "", ifsc: "" };
    expect(validatePaymentForm(pp).paypalEmail).toMatch(/required/);
    expect(validatePaymentForm({ ...pp, paypalEmail: "nope" }).paypalEmail).toBeTruthy();
    const ok = { ...pp, paypalEmail: " Asha@PayPal.com " };
    expect(validatePaymentForm(ok)).toEqual({});
    const input = toPaymentInput(ok);
    expect(input.paypalEmail).toBe("asha@paypal.com");
    expect(input.bank).toBeUndefined();
    expect(input.upiId).toBeUndefined();
  });

  it("requires a GSTIN matching the PAN for businesses", () => {
    const biz = { ...valid, entityType: "business" as const };
    expect(validatePaymentForm(biz).gstin).toMatch(/required/);
    expect(validatePaymentForm({ ...biz, gstin: "29ZZZZZ9999Z1Z5" }).gstin).toMatch(/doesn't match/);
    expect(validatePaymentForm({ ...biz, gstin: "29ABCDE1234F1Z5" })).toEqual({});
  });
});

describe("mock payment settings store", () => {
  beforeEach(() => resetMockPaymentSettings());

  it("keeps only the last 4 digits and keeps them when the number is left blank", () => {
    const first = saveMockPaymentSettings(toPaymentInput(valid));
    expect(first.bank).toMatchObject({ accountLast4: "9012" });
    expect(JSON.stringify(first)).not.toContain("123456789012");
    expect(first.status).toBe("pending");

    const again = saveMockPaymentSettings(toPaymentInput({ ...valid, accountNumber: "", confirmAccountNumber: "" }));
    expect(again.bank?.accountLast4).toBe("9012");
  });

  it("pays PayPal in USD and bank/UPI in INR", () => {
    const pp = saveMockPaymentSettings(toPaymentInput({ ...valid, payoutMethod: "paypal", paypalEmail: "a@b.co" }));
    expect(pp).toMatchObject({ currency: "USD", paypalEmail: "a@b.co" });
    expect(pp.bank).toBeUndefined();
    expect(saveMockPaymentSettings(toPaymentInput(valid)).currency).toBe("INR");
  });
});
