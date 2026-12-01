"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const BUDGIE_TABS = [
  { segment: "payments", label: "Payments" },
  { segment: "expenses", label: "Expenses" },
  { segment: "statistics", label: "Statistics" },
  { segment: "destinations", label: "Destinations" },
  { segment: "categories", label: "Categories" },
  { segment: "collaborators", label: "Contributors" },
  { segment: "settings", label: "Settings" },
] as const;

const DEFAULT_SEGMENT = "payments";

/**
 * Props for {@link BudgieTabs}.
 */
interface BudgieTabsProps {
  /** Budgie whose sections the tabs link to. */
  budgieId: string;
  /** Extra classes forwarded to the tab bar. */
  className?: string;
}

/**
 * Tab bar for the sections of a single budgie. Each tab is a route under
 * `/budgie/[id]/`; the active tab is derived from the current path. Scrolls
 * horizontally when the tabs don't fit.
 */
export function BudgieTabs({ budgieId, className }: BudgieTabsProps) {
  const pathname = usePathname();
  const basePath = `/budgie/${budgieId}`;
  const currentSegment =
    pathname.slice(basePath.length + 1).split("/")[0] || DEFAULT_SEGMENT;

  return (
    <nav
      aria-label="Budgie sections"
      className={cn("overflow-x-auto", className)}
    >
      <ul className="flex min-w-max items-center gap-1">
        {BUDGIE_TABS.map(({ segment, label }) => {
          const isActive = currentSegment === segment;
          return (
            <li key={segment}>
              <Link
                href={`${basePath}/${segment}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
