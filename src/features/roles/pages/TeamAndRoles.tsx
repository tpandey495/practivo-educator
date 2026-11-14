import { useMemo, useState } from "react";
import { Box, Paper, Tab, Tabs } from "@mui/material";
import MembersTab from "../components/MembersTab";
import RolesTab from "../components/RolesTab";
import { useGetTeamMembersQuery } from "../api/rolesApi";
import { ADMIN_ROLE_ID } from "../constants/permissions";
import type { TeamMember } from "../types";
import { useAuth } from "../../../hooks/useAuth";

type TabKey = "members" | "roles";

const TeamAndRoles = () => {
  const [tab, setTab] = useState<TabKey>("members");
  const { user } = useAuth();
  const { data: apiMembers = [], isLoading, isError } = useGetTeamMembersQuery();

  // The signed-in owner isn't stored in the team list, so add them on top.
  const members: TeamMember[] = useMemo(() => {
    if (!user) return apiMembers;
    const email = user.email?.toLowerCase() ?? "";
    if (apiMembers.some((m) => m.email === email)) return apiMembers;
    const owner: TeamMember = {
      id: "owner",
      name: user.username || email,
      email,
      roleId: ADMIN_ROLE_ID,
      status: "active",
      isOwner: true,
      invitedAt: "",
    };
    return [owner, ...apiMembers];
  }, [user, apiMembers]);

  const memberCounts = useMemo(
    () =>
      members.reduce<Record<string, number>>((acc, m) => {
        acc[m.roleId] = (acc[m.roleId] ?? 0) + 1;
        return acc;
      }, {}),
    [members]
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #e5e7eb", overflow: "hidden" }}>
        <Tabs
          value={tab}
          onChange={(_, v: TabKey) => setTab(v)}
          sx={{
            px: 2,
            borderBottom: "1px solid #e5e7eb",
            "& .MuiTab-root": { textTransform: "none", fontWeight: 600 },
            "& .Mui-selected": { color: "#4F39F6 !important" },
            "& .MuiTabs-indicator": { backgroundColor: "#4F39F6" },
          }}
        >
          <Tab value="members" label={`Members (${members.length})`} />
          <Tab value="roles" label="Roles" />
        </Tabs>
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          {tab === "members" ? (
            <MembersTab members={members} isLoading={isLoading} isError={isError} />
          ) : (
            <RolesTab memberCounts={memberCounts} />
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default TeamAndRoles;
