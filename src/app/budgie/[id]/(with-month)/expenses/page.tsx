"use client";

import { api } from "@/lib/trpc/client";
import { ExpensesView } from "@/components/expenses-view";
import { useBudgieDetail } from "../../budgie-detail-context";

export default function ExpensesTabPage() {
  const {
    budgieId,
    selectedMonthId,
    can,
    contributorsWithSessionFirst,
    userId,
  } = useBudgieDetail();

  const { data: costsForMonth = [] } = api.cost.listForMonth.useQuery(
    { monthId: selectedMonthId!, budgieId },
    { enabled: !!selectedMonthId }
  );

  return (
    <ExpensesView
      budgieId={budgieId}
      selectedMonthId={selectedMonthId}
      canManageExpenses={can("MANAGE_EXPENSES")}
      canEditCostAmounts={can("EDIT_COST_AMOUNTS")}
      canManageContributions={can("MANAGE_CONTRIBUTIONS")}
      contributors={contributorsWithSessionFirst}
      currentUserId={userId}
      costsForMonth={costsForMonth}
    />
  );
}
