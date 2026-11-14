import React from "react";
import type { JSX } from "react";
import type { PermissionAction, PermissionModule } from "../features/roles/types";

export interface RoutePermission {
  module: PermissionModule;
  action?: PermissionAction;
}

export interface Route {
  /** Hide this entry from the sidebar unless the user's role allows it. */
  permission?: RoutePermission;
  label?: string;
  icon?: React.ReactNode | React.ComponentType;
  path?: string;
  element?: React.ReactNode | JSX.Element;
  children?: Route[];
  onClick?:()=>void;
}
