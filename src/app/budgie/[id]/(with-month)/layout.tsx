"use client";

import { MonthSelector } from "@/components/month-selector";
import { Separator } from "@/components/ui/separator";
import { useBudgieDetail } from "../budgie-detail-context";

/**
 * Layout for budgie pages scoped to a single month. The month selector lives
 * here (rather than the parent budgie layout) so budget-wide pages like
 * Settings don't render it.
 */
export default function WithMonthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { budgieId, can, selectedMonthId, setSelectedMonthId } =
    useBudgieDetail();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
      <MonthSelector
        budgieId={budgieId}
        selectedMonthId={selectedMonthId}
        onSelectMonth={setSelectedMonthId}
        canManageMonths={can("MANAGE_MONTHS")}
      />
      <Separator className="sm:hidden" />
      <Separator orientation="vertical" className="hidden h-auto sm:block" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
