"use client";

import { CategoriesCard } from "@/components/categories-card";
import { useBudgieDetail } from "../budgie-detail-context";

export default function CategoriesTabPage() {
  const { budgieId, can, categories } = useBudgieDetail();

  return (
    <CategoriesCard
      budgieId={budgieId}
      canManageCategories={can("MANAGE_CATEGORIES")}
      categories={categories}
    />
  );
}
