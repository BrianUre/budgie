"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BudgieSettingsCard } from "@/components/budgie-settings-card";
import { useBudgieDetail } from "../budgie-detail-context";

export default function SettingsTabPage() {
  const router = useRouter();
  const { budgieId, isAdmin, currency } = useBudgieDetail();

  // Settings are admin-only; send anyone else who lands here by URL back to
  // the budgie's default tab.
  useEffect(() => {
    if (!isAdmin) {
      router.replace(`/budgie/${budgieId}/payments`);
    }
  }, [isAdmin, budgieId, router]);

  if (!isAdmin) {
    return null;
  }

  return (
    <BudgieSettingsCard
      budgieId={budgieId}
      isAdmin={isAdmin}
      currency={currency}
    />
  );
}
