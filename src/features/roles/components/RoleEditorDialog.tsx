import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import PermissionMatrix from "./PermissionMatrix";
import { apiErrorMessage, useCreateRoleMutation, useUpdateRoleMutation } from "../api/rolesApi";
import { countPermissions, totalPermissionCount } from "../utils/permissions";
import type { PermissionMap, Role } from "../types";
import { useSnackbar } from "../../../components/ui/Snackbar/SnackBarProvider";

export type RoleEditorMode =
  | { kind: "create"; from?: Role }
  | { kind: "edit"; role: Role }
  | { kind: "view"; role: Role };

interface RoleEditorDialogProps {
  mode: RoleEditorMode | null;
  onClose: () => void;
}

const TITLES = { create: "Create role", edit: "Edit role", view: "Role details" } as const;

const RoleEditorDialog = ({ mode, onClose }: RoleEditorDialogProps) => {
  const { showSnackbar } = useSnackbar();
  const [createRole, createState] = useCreateRoleMutation();
  const [updateRole, updateState] = useUpdateRoleMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<PermissionMap>({});
  const [error, setError] = useState<string | null>(null);

  // Load the form whenever the dialog opens
  useEffect(() => {
    if (!mode) return;
    const source = mode.kind === "create" ? mode.from : mode.role;
    setName(mode.kind === "create" && source ? `${source.name} copy` : source?.name ?? "");
    setDescription(source?.description ?? "");
    setPermissions(structuredClone(source?.permissions ?? {}));
    setError(null);
  }, [mode]);

  if (!mode) return null;

  const readOnly = mode.kind === "view";
  const saving = createState.isLoading || updateState.isLoading;
  const granted = countPermissions(permissions);
  const nameError = !name.trim() ? "Give the role a name" : null;

  const handleSave = async () => {
    if (nameError) {
      setError(nameError);
      return;
    }
    if (granted === 0) {
      setError("Pick at least one permission.");
      return;
    }
    const input = { name, description, permissions };
    try {
      if (mode.kind === "edit") {
        await updateRole({ id: mode.role.id, ...input }).unwrap();
        showSnackbar({ message: `Saved "${name.trim()}"` });
      } else {
        await createRole(input).unwrap();
        showSnackbar({ message: `Created "${name.trim()}"` });
      }
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{TITLES[mode.kind]}</DialogTitle>
      <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {readOnly && (
          <Alert severity="info">Built-in roles can't be changed. Duplicate this role to make your own version.</Alert>
        )}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 2fr" }, gap: 2 }}>
          <TextField
            label="Role name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={readOnly}
            required
            inputProps={{ maxLength: 50 }}
            autoFocus={!readOnly}
            size="small"
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={readOnly}
            placeholder="What is this role for?"
            inputProps={{ maxLength: 200 }}
            size="small"
          />
        </Box>

        <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
          <Box>
            <Typography fontWeight={700}>Permissions</Typography>
            <Typography fontSize={13} color="text.secondary">
              Any other action also turns on View. Hover over a box to see what it allows.
            </Typography>
          </Box>
          <Typography fontSize={13} color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
            {granted} of {totalPermissionCount()} selected
          </Typography>
        </Box>
        <Box sx={{ overflowX: "auto" }}>
          <PermissionMatrix value={permissions} onChange={readOnly ? undefined : setPermissions} readOnly={readOnly} />
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={{ textTransform: "none" }}>
          {readOnly ? "Close" : "Cancel"}
        </Button>
        {!readOnly && (
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, background: "linear-gradient(135deg, #4F39F6 0%, #8B5CF6 100%)" }}
          >
            {mode.kind === "edit" ? "Save changes" : "Create role"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default RoleEditorDialog;
