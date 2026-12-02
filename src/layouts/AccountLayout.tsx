import { Box, Tab, Tabs, Typography } from "@mui/material";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import { usePermissions } from "../features/roles/hooks/usePermissions";
import type { PermissionModule } from "../features/roles/types";

const BRAND = "#4F39F6";

interface AccountTab {
  path: string;
  label: string;
  description: string;
  icon: React.ReactElement;
  /** Tab is only shown when the user's role can view this module. */
  module?: PermissionModule;
}

export const ACCOUNT_TABS: AccountTab[] = [
  {
    path: "/my-profile",
    label: "Profile",
    description: "Your personal details, organization and sign-in security.",
    icon: <AccountCircleOutlinedIcon />,
  },
  {
    path: "/plans",
    label: "Plans & Subscription",
    description: "Choose a plan to publish your courses, and manage your subscription.",
    icon: <WorkspacePremiumOutlinedIcon />,
    module: "billing",
  },
  {
    path: "/payment-settings",
    label: "Payment Settings",
    description: "Choose how you get paid for course sales and add your tax details.",
    icon: <PaymentsOutlinedIcon />,
    module: "billing",
  },
  {
    path: "/billing",
    label: "Billing & Credits",
    description: "Your AI credit balance, usage and purchase history.",
    icon: <AutoAwesomeOutlinedIcon />,
    module: "billing",
  },
  {
    path: "/team",
    label: "Team & Roles",
    description: "Invite people to your organisation and choose what each of them can do.",
    icon: <GroupOutlinedIcon />,
    module: "team",
  },
];

/**
 * Shared shell for the profile / account pages: page title, a horizontal tab
 * bar to switch between them, and the active page centered underneath.
 */
const AccountLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { can } = usePermissions();

  const tabs = ACCOUNT_TABS.filter((t) => !t.module || can(t.module));
  const active = ACCOUNT_TABS.find((t) => pathname.startsWith(t.path));
  const activeVisible = tabs.some((t) => t.path === active?.path);

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 2, md: 3 }, display: "flex", justifyContent: "center" }}>
      <Box sx={{ width: "100%", maxWidth: 1100, minWidth: 0 }}>
        {/* Title */}
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: "1.75rem", md: "2.125rem" },
            fontWeight: 700,
            color: "#1f2937",
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
          }}
        >
          {active?.label ?? "Account"}
        </Typography>
        {active?.description && (
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {active.description}
          </Typography>
        )}

        {/* Horizontal navigation */}
        <Tabs
          value={activeVisible ? active!.path : false}
          onChange={(_, path: string) => navigate(path)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            mt: 2.5,
            mb: { xs: 3, md: 4 },
            minHeight: 48,
            borderBottom: "1px solid #e5e7eb",
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.95rem",
              minHeight: 48,
              color: "#6b7280",
              px: 2,
              "& .MuiSvgIcon-root": { fontSize: "1.15rem" },
            },
            "& .MuiTab-root.Mui-selected": { color: BRAND },
            "& .MuiTabs-indicator": { backgroundColor: BRAND, height: 3, borderRadius: "3px 3px 0 0" },
          }}
        >
          {tabs.map((t) => (
            <Tab key={t.path} value={t.path} label={t.label} icon={t.icon} iconPosition="start" />
          ))}
        </Tabs>

        <Outlet />
      </Box>
    </Box>
  );
};

export default AccountLayout;
