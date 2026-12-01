"use client";

import { DestinationsCard } from "@/components/destinations-card";
import { useBudgieDetail } from "../budgie-detail-context";

export default function DestinationsTabPage() {
  const { budgieId, can, destinations } = useBudgieDetail();

  return (
    <DestinationsCard
      budgieId={budgieId}
      canManageDestinations={can("MANAGE_DESTINATIONS")}
      destinations={destinations}
    />
  );
}
