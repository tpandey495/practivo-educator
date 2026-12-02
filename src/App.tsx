import { BrowserRouter, Navigate, useRoutes } from "react-router-dom";
import { adminRoutes } from "./routes/adminRoutes";
import { authRoutes } from "./routes/authRoutes";
import MainLayout from "./layouts/MainLayout";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { AppThemeProvider } from "./theme/theme";
import NotFound from "./pages/NotFound";
import AdminGuard from "./layouts/AdminGuard";
import PrivateRoute from "./layouts/PrivateRoute";
import AccountLayout from "./layouts/AccountLayout";
import Profile from "./features/user/pages/Profile";
import Billing from "./features/billing/pages/Billing";
import TeamAndRoles from "./features/roles/pages/TeamAndRoles";
import PaymentSettings from "./features/payments/pages/PaymentSettings";
import Plans from "./features/subscription/pages/Plans";

import LandingPage from "./pages/LandingPage";
import PricingPage from "./pages/PricingPage";

const allRoutes = [
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/pricing",
    element: <PricingPage />,
  },
  {
    path: "/dashboard",
    element: <Navigate to="/courses" replace />,
  },
  {
    element: <AdminGuard />, // 🔐 guard
    children: [
      {
        element: <MainLayout />,
        children: [
          ...adminRoutes,
          {
            element: <AccountLayout />,
            children: [
              {
                path: "/my-profile",
                element: (
                  <PrivateRoute allowedRoles={["admin"]}>
                    <Profile />
                  </PrivateRoute>
                ),
              },
              {
                path: "/plans",
                element: (
                  <PrivateRoute allowedRoles={["admin"]} permission={{ module: "billing" }}>
                    <Plans />
                  </PrivateRoute>
                ),
              },
              {
                path: "/billing",
                element: (
                  <PrivateRoute allowedRoles={["admin"]} permission={{ module: "billing" }}>
                    <Billing />
                  </PrivateRoute>
                ),
              },
              {
                path: "/payment-settings",
                element: (
                  <PrivateRoute allowedRoles={["admin"]} permission={{ module: "billing" }}>
                    <PaymentSettings />
                  </PrivateRoute>
                ),
              },
              {
                path: "/team",
                element: (
                  <PrivateRoute allowedRoles={["admin"]} permission={{ module: "team" }}>
                    <TeamAndRoles />
                  </PrivateRoute>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
  ...authRoutes,
  {
    path: "*",
    element: <NotFound />,
  },
];

function App() {
  const routes = useRoutes(allRoutes);
  return routes;
}

function AppWrapper() {
  return (
    <Provider store={store}>
      <AppThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AppThemeProvider>
    </Provider>
  );
}

export default AppWrapper;
