"use client";

import { ContributorsList } from "@/components/contributors-list";
import { useBudgieDetail } from "../budgie-detail-context";
import { api } from "@/lib/trpc/client";

export default function CollaboratorsTabPage() {
  const { budgieId, isAdmin, can, contributorsWithSessionFirst } =
    useBudgieDetail();
  const canInvite = can("INVITE_CONTRIBUTORS");
  const { data: pendingInvitations = [] } =
    api.invitation.listPendingForBudgie.useQuery(
      { budgieId },
      { enabled: !!budgieId && canInvite }
    );

  return (
    <ContributorsList
      budgieId={budgieId}
      contributors={contributorsWithSessionFirst.map((c) => ({
        id: c.id,
        name: c.name,
        isAdmin: c.isAdmin,
        permissions: c.permissions,
        user: c.user
          ? {
              email: c.user.email,
              name: c.user.name,
              imageUrl: c.user.imageUrl,
            }
          : null,
      }))}
      pendingInvitations={pendingInvitations}
      isAdmin={isAdmin}
      canInvite={canInvite}
    />
  );
}
