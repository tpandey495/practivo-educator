import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { apiErrorMessage, useInviteMemberMutation } from "../api/rolesApi";
import type { Role } from "../types";
import { useSnackbar } from "../../../components/ui/Snackbar/SnackBarProvider";

interface InviteMemberDialogProps {
  open: boolean;
  roles: Role[];
  onClose: () => void;
}

const InviteMemberDialog = ({ open, roles, onClose }: InviteMemberDialogProps) => {
  const { showSnackbar } = useSnackbar();
  const [invite, { isLoading }] = useInviteMemberMutation();
  const defaultRoleId = roles.find((r) => !r.isSystem)?.id ?? roles[0]?.id ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState(defaultRoleId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setEmail("");
    setRoleId(defaultRoleId);
    setError(null);
  }, [open, defaultRoleId]);

  const selectedRole = roles.find((r) => r.id === roleId);

  const handleInvite = async () => {
    if (!email.trim()) {
      setError("Enter an email address.");
      return;
    }
    try {
      const member = await invite({ name, email, roleId }).unwrap();
      showSnackbar({ message: `Invited ${member.email} as ${selectedRole?.name}` });
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <Dialog open={open} onClose={isLoading ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>Invite team member</DialogTitle>
      <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus size="small" />
        <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" size="small" />
        <TextField select label="Role" value={roleId} onChange={(e) => setRoleId(e.target.value)} size="small">
          {roles.map((r) => (
            <MenuItem key={r.id} value={r.id}>
              {r.name}
            </MenuItem>
          ))}
        </TextField>
        {selectedRole?.description && (
          <Typography fontSize={13} color="text.secondary" sx={{ mt: -1 }}>
            {selectedRole.description}
          </Typography>
        )}
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isLoading} sx={{ textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleInvite}
          disabled={isLoading || !roleId}
          startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, background: "linear-gradient(135deg, #4F39F6 0%, #8B5CF6 100%)" }}
        >
          Send invite
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InviteMemberDialog;
