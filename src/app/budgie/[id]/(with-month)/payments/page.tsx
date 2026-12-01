"use client";

import { useMemo } from "react";
import { api } from "@/lib/trpc/client";
import { PaymentsPanel } from "@/components/payments-panel";
import { useBudgieDetail } from "../../budgie-detail-context";

export default function PaymentsTabPage() {
  const {
    isAdmin,
    can,
    budgieId,
    selectedMonthId,
    contributorsWithSessionFirst,
    destinations,
    userId,
  } = useBudgieDetail();

  const { data: costsForMonth = [], isLoading: isLoadingCosts } =
    api.cost.listForMonth.useQuery(
      { monthId: selectedMonthId!, budgieId },
      { enabled: !!selectedMonthId }
    );

  const activeCosts = useMemo(
    () => costsForMonth.filter((cost) => cost.isActive),
    [costsForMonth]
  );

  if (contributorsWithSessionFirst.length === 0) {
    return null;
  }

  return (
    <PaymentsPanel
      contributors={contributorsWithSessionFirst}
      costs={activeCosts}
      destinations={destinations}
      currentUserId={userId}
      budgieId={budgieId}
      monthId={selectedMonthId!}
      isAdmin={isAdmin}
      canManagePaymentStatus={can("MANAGE_PAYMENT_STATUS")}
      isLoading={isLoadingCosts}
    />
  );
}
