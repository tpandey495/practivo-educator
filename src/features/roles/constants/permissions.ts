import type { PermissionAction, PermissionModule } from "../types";

export const PERMISSION_ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "publish", label: "Publish" },
];

export interface PermissionModuleDef {
  key: PermissionModule;
  label: string;
  description: string;
  /** Actions that apply to this module, with what each one allows. */
  actions: Partial<Record<PermissionAction, string>>;
}

/**
 * Catalog of every module and the actions it supports.
 * The role editor renders its matrix from this list, so a new module
 * only needs an entry here (and a matching check where it is enforced).
 */
export const PERMISSION_MODULES: PermissionModuleDef[] = [
  {
    key: "courses",
    label: "Courses",
    description: "Courses, chapters, lessons and course settings",
    actions: {
      view: "Open courses and their content",
      create: "Create courses, chapters and lessons, including with AI",
      edit: "Change course content and settings",
      delete: "Delete courses, chapters and lessons",
      publish: "Publish or unpublish courses for learners",
    },
  },
  {
    key: "questionBank",
    label: "Question bank",
    description: "My Bank and Public Bank questions",
    actions: {
      view: "Browse questions",
      create: "Add questions manually or with AI",
      edit: "Change existing questions",
      delete: "Remove questions",
      publish: "Share questions to the Public Bank",
    },
  },
  {
    key: "learners",
    label: "Learners",
    description: "Enrolments, learner progress and announcements",
    actions: {
      view: "See learners and their progress",
      create: "Enrol learners and send announcements",
      edit: "Change enrolments",
      delete: "Remove learners from courses",
    },
  },
  {
    key: "analytics",
    label: "Dashboard & reports",
    description: "Course dashboards, reports and leaderboards",
    actions: {
      view: "Open dashboards, reports and leaderboards",
    },
  },
  {
    key: "billing",
    label: "Billing & payments",
    description: "AI credits, purchases and payout details",
    actions: {
      view: "See credit usage and payment settings",
      edit: "Buy credits and change payout, bank and tax details",
    },
  },
  {
    key: "team",
    label: "Team & roles",
    description: "Team members and custom roles",
    actions: {
      view: "See team members and roles",
      create: "Invite members and create roles",
      edit: "Change roles and members' assigned roles",
      delete: "Remove members and delete roles",
    },
  },
];

export const ADMIN_ROLE_ID = "role_admin";
