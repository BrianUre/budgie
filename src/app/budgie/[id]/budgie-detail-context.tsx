"use client";

import { createContext, useContext } from "react";
import type { CategoryListItem } from "@/server/api/routers/category";
import type { ContributorListItem } from "@/server/api/routers/contributor";
import type { DestinationListItem } from "@/server/api/routers/destination";
import type { Currency } from "@/types/currency";
import type { ContributorPermission } from "@/types/contributor-permission";

export type Destination = DestinationListItem;
export type Category = CategoryListItem;

export type BudgieDetailContextValue = {
  budgieId: string;
  budgie: { name: string };
  currency: Currency;
  isAdmin: boolean;
  /** True for admins, or when the current user was granted the permission. */
  can: (permission: ContributorPermission) => boolean;
  contributors: ContributorListItem[];
  contributorsWithSessionFirst: ContributorListItem[];
  destinations: Destination[];
  categories: Category[];
  selectedMonthId: string | null;
  setSelectedMonthId: (id: string | null) => void;
  userId: string | null;
};

const BudgieDetailContext = createContext<BudgieDetailContextValue | null>(null);

export function useBudgieDetail() {
  const ctx = useContext(BudgieDetailContext);
  if (!ctx) throw new Error("useBudgieDetail must be used within BudgieDetailLayout");
  return ctx;
}

export function BudgieDetailProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: BudgieDetailContextValue;
}) {
  return (
    <BudgieDetailContext.Provider value={value}>
      {children}
    </BudgieDetailContext.Provider>
  );
}
