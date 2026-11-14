import { baseApi } from "../../../api/api.routes";
import type { InviteMemberInput, Role, RoleInput, TeamMember } from "../types";
import * as store from "./mockRolesStore";

// ---------------------------------------------------------------------------
// Roles & team: no backend yet, served from mockRolesStore.
// Planned endpoints:
//   GET/POST /roles · PUT/DELETE /roles/:id
//   GET /team/members · POST /team/invite · PATCH/DELETE /team/members/:id
// ---------------------------------------------------------------------------

const LATENCY_MS = 200;

/** Run a mock store call as if it were a network request. */
const mock = async <T,>(fn: () => T): Promise<{ data: T } | { error: { status: number; data: { message: string } } }> => {
  await new Promise((r) => setTimeout(r, LATENCY_MS));
  try {
    return { data: fn() };
  } catch (err) {
    if (err instanceof store.MockApiError) {
      return { error: { status: err.status, data: { message: err.message } } };
    }
    return { error: { status: 500, data: { message: "Something went wrong." } } };
  }
};

export const rolesApiSlice = baseApi
  .enhanceEndpoints({ addTagTypes: ["Role", "TeamMember"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getRoles: builder.query<Role[], void>({
        queryFn: () => mock(store.listRoles),
        providesTags: ["Role"],
      }),

      createRole: builder.mutation<Role, RoleInput>({
        queryFn: (input) => mock(() => store.createRole(input)),
        invalidatesTags: ["Role"],
      }),

      updateRole: builder.mutation<Role, { id: string } & RoleInput>({
        queryFn: ({ id, ...input }) => mock(() => store.updateRole(id, input)),
        invalidatesTags: ["Role"],
      }),

      deleteRole: builder.mutation<void, string>({
        queryFn: (id) => mock(() => store.deleteRole(id)),
        invalidatesTags: ["Role"],
      }),

      getTeamMembers: builder.query<TeamMember[], void>({
        queryFn: () => mock(store.listMembers),
        providesTags: ["TeamMember"],
      }),

      inviteMember: builder.mutation<TeamMember, InviteMemberInput>({
        queryFn: (input) => mock(() => store.inviteMember(input)),
        invalidatesTags: ["TeamMember"],
      }),

      updateMemberRole: builder.mutation<TeamMember, { memberId: string; roleId: string }>({
        queryFn: ({ memberId, roleId }) => mock(() => store.updateMemberRole(memberId, roleId)),
        invalidatesTags: ["TeamMember"],
      }),

      removeMember: builder.mutation<void, string>({
        queryFn: (memberId) => mock(() => store.removeMember(memberId)),
        invalidatesTags: ["TeamMember"],
      }),
    }),
  });

export const {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetTeamMembersQuery,
  useInviteMemberMutation,
  useUpdateMemberRoleMutation,
  useRemoveMemberMutation,
} = rolesApiSlice;

/** Pull the human message out of an RTK Query error. */
export const apiErrorMessage = (error: unknown, fallback = "Something went wrong."): string => {
  const data = (error as { data?: { message?: string } } | undefined)?.data;
  return data?.message ?? fallback;
};
