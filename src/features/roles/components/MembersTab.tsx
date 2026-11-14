import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InviteMemberDialog from "./InviteMemberDialog";
import ConfirmDialog from "./ConfirmDialog";
import {
  apiErrorMessage,
  useGetRolesQuery,
  useRemoveMemberMutation,
  useUpdateMemberRoleMutation,
} from "../api/rolesApi";
import { usePermissions } from "../hooks/usePermissions";
import type { TeamMember } from "../types";
import { useSnackbar } from "../../../components/ui/Snackbar/SnackBarProvider";

const STATUS_STYLE = {
  active: { label: "Active", color: "#047857", bg: "#ECFDF5" },
  invited: { label: "Invited", color: "#B45309", bg: "#FFFBEB" },
} as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

interface MembersTabProps {
  /** Owner row first, then members from the API. */
  members: TeamMember[];
  isLoading: boolean;
  isError: boolean;
}

const MembersTab = ({ members, isLoading, isError }: MembersTabProps) => {
  const { showSnackbar } = useSnackbar();
  const { can } = usePermissions();
  const { data: roles = [] } = useGetRolesQuery();
  const [updateMemberRole] = useUpdateMemberRoleMutation();
  const [removeMember, removeState] = useRemoveMemberMutation();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toRemove, setToRemove] = useState<TeamMember | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const canInvite = can("team", "create");
  const canChangeRole = can("team", "edit");
  const canRemove = can("team", "delete");

  const handleRoleChange = async (member: TeamMember, roleId: string) => {
    setSavingId(member.id);
    try {
      await updateMemberRole({ memberId: member.id, roleId }).unwrap();
      const role = roles.find((r) => r.id === roleId);
      showSnackbar({ message: `${member.name} is now ${role?.name ?? "updated"}` });
    } catch (err) {
      showSnackbar({ message: apiErrorMessage(err), severity: "error" });
    } finally {
      setSavingId(null);
    }
  };

  const handleRemove = async () => {
    if (!toRemove) return;
    try {
      await removeMember(toRemove.id).unwrap();
      showSnackbar({ message: `Removed ${toRemove.name}` });
    } catch (err) {
      showSnackbar({ message: apiErrorMessage(err), severity: "error" });
    } finally {
      setToRemove(null);
    }
  };

  if (isLoading) return <CircularProgress size={24} />;
  if (isError) return <Alert severity="error">Couldn't load team members.</Alert>;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        <Typography color="text.secondary" fontSize={14}>
          {members.length} {members.length === 1 ? "person" : "people"} on your team
        </Typography>
        {canInvite && (
          <Button
            variant="contained"
            startIcon={<PersonAddAlt1OutlinedIcon />}
            onClick={() => setInviteOpen(true)}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, background: "linear-gradient(135deg, #4F39F6 0%, #8B5CF6 100%)" }}
          >
            Invite member
          </Button>
        )}
      </Box>

      <TableContainer sx={{ border: "1px solid #E2E8F0", borderRadius: 2, bgcolor: "#fff" }}>
        <Table size="small" sx={{ minWidth: 600 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: "#F8FAFC" }}>
              <TableCell sx={{ fontWeight: 600 }}>Member</TableCell>
              <TableCell sx={{ fontWeight: 600, width: 220 }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 600, width: 110 }}>Status</TableCell>
              <TableCell sx={{ width: 56 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {members.map((member) => {
              const status = STATUS_STYLE[member.status];
              const role = roles.find((r) => r.id === member.roleId);
              return (
                <TableRow key={member.id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Avatar sx={{ width: 34, height: 34, fontSize: 13, fontWeight: 600, bgcolor: "#EEF2FF", color: "#4338CA" }}>
                        {initials(member.name)}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight={600} fontSize={14} noWrap>
                          {member.name}
                          {member.isOwner && (
                            <Typography component="span" fontSize={12} color="text.secondary" fontWeight={500}>
                              {" "}· Owner (you)
                            </Typography>
                          )}
                        </Typography>
                        <Typography fontSize={12} color="text.secondary" noWrap>
                          {member.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {member.isOwner || !canChangeRole ? (
                      <Typography fontSize={14}>{role?.name ?? "—"}</Typography>
                    ) : (
                      <Select
                        size="small"
                        fullWidth
                        value={roles.some((r) => r.id === member.roleId) ? member.roleId : ""}
                        disabled={savingId === member.id}
                        onChange={(e) => handleRoleChange(member, e.target.value)}
                        inputProps={{ "aria-label": `Role for ${member.name}` }}
                        sx={{ fontSize: 14 }}
                      >
                        {roles.map((r) => (
                          <MenuItem key={r.id} value={r.id}>
                            {r.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip label={status.label} size="small" sx={{ height: 22, fontSize: 11, fontWeight: 600, color: status.color, bgcolor: status.bg }} />
                  </TableCell>
                  <TableCell align="right">
                    {canRemove && !member.isOwner && (
                      <Tooltip title={member.status === "invited" ? "Cancel invite" : "Remove from team"}>
                        <IconButton size="small" onClick={() => setToRemove(member)} aria-label={`Remove ${member.name}`}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <InviteMemberDialog open={inviteOpen} roles={roles} onClose={() => setInviteOpen(false)} />
      <ConfirmDialog
        open={!!toRemove}
        title={toRemove?.status === "invited" ? "Cancel invite?" : "Remove member?"}
        message={
          toRemove?.status === "invited"
            ? `${toRemove?.email} won't be able to join using this invite.`
            : `${toRemove?.name} will lose access to your organisation right away.`
        }
        confirmLabel={toRemove?.status === "invited" ? "Cancel invite" : "Remove"}
        loading={removeState.isLoading}
        onConfirm={handleRemove}
        onClose={() => setToRemove(null)}
      />
    </Box>
  );
};

export default MembersTab;
