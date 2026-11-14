import type { ReactNode } from "react";
import { usePermissions } from "../hooks/usePermissions";
import type { PermissionAction, PermissionModule } from "../types";

interface PermissionGateProps {
  module: PermissionModule;
  action?: PermissionAction;
  children: ReactNode;
  /** Rendered when the user lacks the permission. Defaults to nothing. */
  fallback?: ReactNode;
}

/** Render children only if the signed-in user's role allows the action. */
const PermissionGate = ({ module, action = "view", children, fallback = null }: PermissionGateProps) => {
  const { can, isLoading } = usePermissions();
  if (isLoading) return null;
  return <>{can(module, action) ? children : fallback}</>;
};

export default PermissionGate;
