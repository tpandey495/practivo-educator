import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { usePermissions } from "../features/roles/hooks/usePermissions";
import type { RoutePermission } from "../types/routes";

interface PrivateRouteProps {
  children: ReactNode;
  allowedRoles?: string[]; // optional
  /** Custom-role permission the page needs, e.g. { module: "billing" }. */
  permission?: RoutePermission;
}

const Loading = () => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
    }}
  >
    <CircularProgress />
  </Box>
);

const NoAccess = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ p: 4, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 1.5, mt: 8 }}>
      <LockOutlinedIcon sx={{ fontSize: 40, color: "#94a3b8" }} />
      <Typography variant="h6" fontWeight={700}>
        You don't have access to this page
      </Typography>
      <Typography color="text.secondary" maxWidth={420}>
        Your role doesn't include this permission. Ask an admin of your organisation to change your role.
      </Typography>
      <Button onClick={() => navigate(-1)} sx={{ textTransform: "none", mt: 1 }}>
        Go back
      </Button>
    </Box>
  );
};

export default function PrivateRoute({
  children,
  allowedRoles,
  permission,
}: PrivateRouteProps) {
  const location = useLocation();
  const { user, isLoggedIn, isLoading } = useAuth();
  const { can, isLoading: permissionsLoading } = usePermissions();

  // Show loading spinner while checking authentication
  if (isLoading) return <Loading />;

  // ❌ Not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // ❌ Role not allowed
  if (allowedRoles && user?.roleId && !allowedRoles.includes(user.roleId)) {
    return <Navigate to="/" replace />;
  }

  // ❌ Custom role lacks the permission
  if (permission) {
    if (permissionsLoading) return <Loading />;
    if (!can(permission.module, permission.action ?? "view")) return <NoAccess />;
  }

  // ✅ Authorized
  return <>{children}</>;
}
