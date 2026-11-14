import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "../../../api/api.routes";
import { SnackbarProvider } from "../../../components/ui/Snackbar/SnackBarProvider";
import PaymentSettings from "../pages/PaymentSettings";
import { resetMockPaymentSettings } from "../api/paymentSettingsApi";

vi.mock("../../../hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: 1, username: "Owner", email: "owner@example.com", roleId: "admin" },
    isAdmin: true,
    isLoggedIn: true,
    isLoading: false,
  }),
}));

const renderPage = () => {
  const store = configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer },
    middleware: (gdm) => gdm().concat(baseApi.middleware),
  });
  return render(
    <Provider store={store}>
      <SnackbarProvider>
        <MemoryRouter>
          <PaymentSettings />
        </MemoryRouter>
      </SnackbarProvider>
    </Provider>
  );
};

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("Payment Settings page", () => {
  beforeEach(() => resetMockPaymentSettings());

  it("starts unconfigured with the account email prefilled", async () => {
    renderPage();
    expect((await screen.findAllByText("Not set up")).length).toBeGreaterThan(0);
    expect((screen.getByLabelText(/^Email/) as HTMLInputElement).value).toBe("owner@example.com");
  });

  it("shows field errors on an incomplete save", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Save payment details" }));
    expect(await screen.findByText("Account number is required")).toBeTruthy();
    expect(screen.getByText("PAN is required")).toBeTruthy();
  });

  it("saves UPI details and moves to pending verification", async () => {
    renderPage();
    await screen.findAllByText("Not set up");
    fireEvent.click(screen.getByRole("radio", { name: "UPI" }));
    type(/^UPI ID/, "owner@okaxis");
    type(/^Full legal name/, "Owner Person");
    type(/^PAN/, "ABCDE1234F");
    type(/^Address line 1/, "1 Park Street");
    type(/^City/, "Kolkata");
    type(/^PIN code/, "700016");
    type(/^Mobile number/, "9876543210");
    // State is a select; set via its hidden input
    fireEvent.change(document.querySelector('.MuiSelect-nativeInput')!, { target: { value: "West Bengal" } });

    fireEvent.click(screen.getByRole("button", { name: "Save payment details" }));
    expect((await screen.findAllByText("Pending verification", {}, { timeout: 3000 })).length).toBeGreaterThan(0);
    // Summary shows the new destination; save bar hides once nothing is unsaved
    expect(screen.getByText("owner@okaxis", { selector: "p" })).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull());
  });

  it("asks for a PayPal email when PayPal is chosen", async () => {
    renderPage();
    await screen.findAllByText("Not set up");
    fireEvent.click(screen.getByRole("radio", { name: "PayPal" }));
    expect(screen.getByRole("radio", { name: "PayPal" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText(/sent in USD/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save payment details" }));
    expect(await screen.findByText("PayPal email is required")).toBeTruthy();
    expect(screen.queryByText("Account number is required")).toBeNull();
  });
});
