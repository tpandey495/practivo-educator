import { baseApi } from "../../../api/api.routes";
import type { PaymentSettings, PaymentSettingsInput } from "../types";

// ---------------------------------------------------------------------------
// Payment settings: no backend yet, served from an in-memory mock that resets
// on reload. Planned endpoints:
//   GET /payment-settings   → PaymentSettings | null
//   PUT /payment-settings   (PaymentSettingsInput) → PaymentSettings
// The backend must store the account number encrypted and only ever return
// the last 4 digits, as the mock does.
// ---------------------------------------------------------------------------

let saved: PaymentSettings | null = null;

/** Clear saved settings (tests). */
export const resetMockPaymentSettings = () => {
  saved = null;
};

const delay = () => new Promise((r) => setTimeout(r, 300));

export const saveMockPaymentSettings = (input: PaymentSettingsInput): PaymentSettings => {
  let bank: PaymentSettings["bank"];
  if (input.payoutMethod === "bank" && input.bank) {
    const { accountNumber, ...rest } = input.bank;
    const last4 = accountNumber ? accountNumber.slice(-4) : saved?.bank?.accountLast4;
    if (!last4) throw new Error("Account number is required.");
    bank = { ...rest, accountLast4: last4 };
  }
  saved = {
    status: "pending",
    payoutMethod: input.payoutMethod,
    bank,
    upiId: input.payoutMethod === "upi" ? input.upiId : undefined,
    paypalEmail: input.payoutMethod === "paypal" ? input.paypalEmail : undefined,
    business: input.business,
    contact: input.contact,
    payoutSchedule: input.payoutSchedule,
    currency: input.payoutMethod === "paypal" ? "USD" : "INR",
    updatedAt: new Date().toISOString(),
  };
  return structuredClone(saved);
};

export const paymentSettingsApiSlice = baseApi
  .enhanceEndpoints({ addTagTypes: ["PaymentSettings"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getPaymentSettings: builder.query<PaymentSettings | null, void>({
        queryFn: async () => {
          await delay();
          return { data: saved ? structuredClone(saved) : null };
        },
        providesTags: ["PaymentSettings"],
      }),

      savePaymentSettings: builder.mutation<PaymentSettings, PaymentSettingsInput>({
        queryFn: async (input) => {
          await delay();
          try {
            return { data: saveMockPaymentSettings(input) };
          } catch (err) {
            return { error: { status: 400, data: { message: (err as Error).message } } };
          }
        },
        invalidatesTags: ["PaymentSettings"],
      }),
    }),
  });

export const { useGetPaymentSettingsQuery, useSavePaymentSettingsMutation } = paymentSettingsApiSlice;
