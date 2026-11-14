import { useState } from "react";
import { Alert, Box, Button, Chip, CircularProgress, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import RoleEditorDialog, { RoleEditorMode } from "./RoleEditorDialog";
import ConfirmDialog from "./ConfirmDialog";
import { apiErrorMessage, useDeleteRoleMutation, useGetRolesQuery } from "../api/rolesApi";
import { PERMISSION_MODULES } from "../constants/permissions";
import { countPermissions, describeAccess, totalPermissionCount } from "../utils/permissions";
import { usePermissions } from "../hooks/usePermissions";
import type { Role } from "../types";
import { useSnackbar } from "../../../components/ui/Snackbar/SnackBarProvider";

const ACCESS_STYLE = {
  full: { color: "#047857", bg: "#ECFDF5", label: "Full" },
  partial: { color: "#4338CA", bg: "#EEF2FF", label: "Partial" },
} as const;

interface RolesTabProps {
  /** Number of members holding each role, keyed by role id. */
  memberCounts: Record<string, number>;
}

const RolesTab = ({ memberCounts }: RolesTabProps) => {
  const { showSnackbar } = useSnackbar();
  const { can } = usePermissions();
  const { data: roles, isLoading, isError } = useGetRolesQuery();
  const [deleteRole, deleteState] = useDeleteRoleMutation();
  const [editor, setEditor] = useState<RoleEditorMode | null>(null);
  const [toDelete, setToDelete] = useState<Role | null>(null);

  const canCreate = can("team", "create");
  const canEdit = can("team", "edit");
  const canDelete = can("team", "delete");

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteRole(toDelete.id).unwrap();
      showSnackbar({ message: `Deleted "${toDelete.name}"` });
    } catch (err) {
      showSnackbar({ message: apiErrorMessage(err), severity: "error" });
    } finally {
      setToDelete(null);
    }
  };

  if (isLoading) return <CircularProgress size={24} />;
  if (isError || !roles) return <Alert severity="error">Couldn't load roles.</Alert>;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        <Typography color="text.secondary" fontSize={14}>
          Roles decide what team members can see and do. Each member has one role.
        </Typography>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setEditor({ kind: "create" })}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, background: "linear-gradient(135deg, #4F39F6 0%, #8B5CF6 100%)" }}
          >
            Create role
          </Button>
        )}
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }, gap: 2 }}>
        {roles.map((role) => {
          const members = memberCounts[role.id] ?? 0;
          return (
            <Paper key={role.id} elevation={0} sx={{ p: 2.5, borderRadius: 3, border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <Typography fontWeight={700} fontSize={17} noWrap>
                      {role.name}
                    </Typography>
                    {role.isSystem && (
                      <Chip icon={<LockOutlinedIcon sx={{ fontSize: 14 }} />} label="Built-in" size="small" sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: "#F1F5F9" }} />
                    )}
                  </Box>
                  <Typography fontSize={13} color="text.secondary" sx={{ mt: 0.5 }}>
                    {role.description || "No description"}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexShrink: 0 }}>
                  {role.isSystem || !canEdit ? (
                    <Tooltip title="View">
                      <IconButton size="small" onClick={() => setEditor({ kind: "view", role })} aria-label={`View ${role.name}`}>
                        <VisibilityOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => setEditor({ kind: "edit", role })} aria-label={`Edit ${role.name}`}>
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {canCreate && (
                    <Tooltip title="Duplicate">
                      <IconButton size="small" onClick={() => setEditor({ kind: "create", from: role })} aria-label={`Duplicate ${role.name}`}>
                        <ContentCopyOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {canDelete && !role.isSystem && (
                    <Tooltip title={members ? "Assign its members another role first" : "Delete"}>
                      <span>
                        <IconButton size="small" disabled={members > 0} onClick={() => setToDelete(role)} aria-label={`Delete ${role.name}`}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                </Box>
              </Box>

              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {PERMISSION_MODULES.map((m) => {
                  const access = describeAccess(role.permissions, m.key);
                  if (access === "none") return null;
                  const style = ACCESS_STYLE[access];
                  return (
                    <Tooltip key={m.key} title={`${style.label}: ${role.permissions[m.key]?.join(", ")}`}>
                      <Chip label={m.label} size="small" sx={{ height: 24, fontSize: 12, fontWeight: 500, color: style.color, bgcolor: style.bg }} />
                    </Tooltip>
                  );
                })}
              </Box>

              <Box sx={{ mt: "auto", pt: 1, borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between" }}>
                <Typography fontSize={12} color="text.secondary">
                  {members} {members === 1 ? "member" : "members"}
                </Typography>
                <Typography fontSize={12} color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {countPermissions(role.permissions)} / {totalPermissionCount()} permissions
                </Typography>
              </Box>
            </Paper>
          );
        })}
      </Box>

      <RoleEditorDialog mode={editor} onClose={() => setEditor(null)} />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete role?"
        message={`"${toDelete?.name}" will be removed. This can't be undone.`}
        confirmLabel="Delete role"
        loading={deleteState.isLoading}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </Box>
  );
};

export default RolesTab;
