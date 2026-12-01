"use client";

import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { RedirectToSignIn } from "@clerk/nextjs";
import { api } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { BudgieTabs } from "@/components/budgie-tabs";
import { useDevAccessOverride } from "@/hooks/use-dev-access-override";
import { ArrowLeft } from "lucide-react";
import {
  BudgieDetailProvider,
  type BudgieDetailContextValue,
} from "./budgie-detail-context";
import type { Currency } from "@/types/currency";
import {
  hasAnyPermission,
  NO_ACCESS,
  type ContributorPermission,
} from "@/types/contributor-permission";

export function BudgieDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const { isSignedIn, isLoaded, userId } = useAuth();
  const id = params.id as string;

  const [selectedMonthId, setSelectedMonthId] = useState<string | null>(null);

  const {
    data: budgie,
    isLoading: budgieLoading,
    error: budgieError,
  } = api.budgie.getById.useQuery(
    { id },
    { enabled: !!id && isLoaded && !!isSignedIn }
  );
  const { data: contributors = [] } = api.contributor.list.useQuery(
    { budgieId: id },
    { enabled: !!id && !!budgie }
  );
  const {
    data: realAccess = NO_ACCESS,
    isLoading: accessLoading,
  } = api.contributor.myAccess.useQuery(
    { budgieId: id },
    { enabled: !!id && !!budgie }
  );
  const { override: accessOverride } = useDevAccessOverride();
  const access = accessOverride ?? realAccess;
  const { data: destinations = [] } = api.destination.list.useQuery(
    { budgieId: id },
    { enabled: !!id }
  );
  const { data: categories = [] } = api.category.list.useQuery(
    { budgieId: id },
    { enabled: !!id }
  );

  const contributorsWithSessionFirst = useMemo(() => {
    if (!userId || contributors.length === 0) return contributors;
    const sessionIndex = contributors.findIndex((c) => c.userId === userId);
    if (sessionIndex <= 0) return contributors;
    const sessionContributor = contributors[sessionIndex];
    const rest = contributors.filter((_, i) => i !== sessionIndex);
    return [sessionContributor!, ...rest];
  }, [contributors, userId]);

  if (isLoaded && !isSignedIn) {
    return <RedirectToSignIn />;
  }

  // Wait for access too, so permission-gated UI never renders with
  // NO_ACCESS first (which would also bounce admins off admin-only pages).
  if (!isLoaded || budgieLoading || accessLoading || !id) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <p className="text-muted-foreground">Loading…</p>
      </main>
    );
  }

  if (budgieError || !budgie) {
    const isUnauthorized =
      budgieError?.data?.code === "UNAUTHORIZED" ||
      budgieError?.message?.includes("UNAUTHORIZED");
    if (isUnauthorized) return <RedirectToSignIn />;
    return (
      <main className="flex min-h-screen flex-col p-8">
        <p className="text-destructive">
          {budgieError?.message ?? "Budgie not found"}
        </p>
        <Link href="/">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Button>
        </Link>
      </main>
    );
  }

  const contextValue: BudgieDetailContextValue = {
    budgieId: id,
    budgie: { name: budgie.name },
    currency: budgie.currency as Currency,
    isAdmin: access.isAdmin,
    can: (permission: ContributorPermission) =>
      hasAnyPermission(access, [permission]),
    contributors,
    contributorsWithSessionFirst,
    destinations,
    categories,
    selectedMonthId,
    setSelectedMonthId,
    userId: userId ?? null,
  };

  return (
    <BudgieDetailProvider value={contextValue}>
      <main className="flex min-h-screen flex-col sm:px-8">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <div className="flex items-center gap-2 py-2">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="shrink-0 text-base sm:text-lg text-tertiary font-atma">
              <span className="font-semibold text-primary font-atma">
                Budgie:
              </span>{" "}
              {budgie.name}
            </h1>
            <BudgieTabs
              budgieId={id}
              isAdmin={access.isAdmin}
              className="ml-auto min-w-0"
            />
          </div>

          {children}
        </div>
      </main>
    </BudgieDetailProvider>
  );
}
