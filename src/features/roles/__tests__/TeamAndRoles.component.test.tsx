import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "../../../api/api.routes";
import { SnackbarProvider } from "../../../components/ui/Snackbar/SnackBarProvider";
import TeamAndRoles from "../pages/TeamAndRoles";
import { resetMockRolesStore } from "../api/mockRolesStore";

vi.mock("../../../hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: 1, username: "Owner Person", email: "owner@example.com", roleId: "admin" },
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
          <TeamAndRoles />
        </MemoryRouter>
      </SnackbarProvider>
    </Provider>
  );
};

describe("Team & Roles page", () => {
  beforeEach(() => resetMockRolesStore());

  it("lists the owner first, then team members", async () => {
    renderPage();
    expect(await screen.findByText("priya.sharma@example.com")).toBeTruthy();
    expect(screen.getByText("owner@example.com")).toBeTruthy();
    expect(screen.getByText(/Owner \(you\)/)).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Members (3)" })).toBeTruthy();
  });

  it("creates a custom role from the permission matrix", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Roles" }));
    fireEvent.click(await screen.findByRole("button", { name: "Create role" }));

    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/Role name/), { target: { value: "Grader" } });

    // Saving with no permissions is blocked
    fireEvent.click(within(dialog).getByRole("button", { name: "Create role" }));
    expect(await within(dialog).findByText("Pick at least one permission.")).toBeTruthy();

    // Ticking Edit on Learners also ticks View
    fireEvent.click(within(dialog).getByLabelText("Learners: Edit"));
    expect((within(dialog).getByLabelText("Learners: View") as HTMLInputElement).checked).toBe(true);
    expect(within(dialog).getByText(/2 of \d+ selected/)).toBeTruthy();

    fireEvent.click(within(dialog).getByRole("button", { name: "Create role" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await screen.findByText("Grader")).toBeTruthy();
  });

  it("shows built-in roles read-only", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Roles" }));
    fireEvent.click(await screen.findByRole("button", { name: "View Admin" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/Built-in roles can't be changed/)).toBeTruthy();
    expect((within(dialog).getByLabelText("Courses: Delete") as HTMLInputElement).disabled).toBe(true);
    expect(within(dialog).queryByRole("button", { name: "Save changes" })).toBeNull();
  });
});
