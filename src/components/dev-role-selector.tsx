"use client";

import { ChevronDown, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  IS_DEV_TOOLS_ENABLED,
  useDevAccessOverride,
} from "@/hooks/use-dev-access-override";
import { cn } from "@/lib/utils";
import {
  CONTRIBUTOR_PERMISSION_DETAILS,
  CONTRIBUTOR_PERMISSIONS,
  type ContributorAccess,
  type ContributorPermission,
} from "@/types/contributor-permission";

type DevRole = "real" | "admin" | "contributor";

const ROLE_OPTIONS: readonly { role: DevRole; label: string; hint: string }[] = [
  { role: "real", label: "Real access", hint: "Your actual role" },
  { role: "admin", label: "Admin", hint: "Every permission" },
  {
    role: "contributor",
    label: "Contributor",
    hint: "Only the permissions ticked below",
  },
];

function roleOf(override: ContributorAccess | null): DevRole {
  if (override === null) {
    return "real";
  }
  return override.isAdmin ? "admin" : "contributor";
}

function triggerLabelOf(override: ContributorAccess | null): string {
  const role = roleOf(override);
  if (role !== "contributor" || override === null) {
    return ROLE_OPTIONS.find((option) => option.role === role)?.label ?? "";
  }
  return `Contributor (${override.permissions.length})`;
}

/**
 * Local-development-only control for pretending to hold a different role in
 * a budgie. Renders nothing outside development.
 */
export function DevRoleSelector({
  className,
}: {
  className?: string;
}): React.ReactElement | null {
  const { override, setOverride } = useDevAccessOverride();

  if (!IS_DEV_TOOLS_ENABLED) {
    return null;
  }

  const currentRole = roleOf(override);
  const contributorPermissions =
    override !== null && !override.isAdmin ? override.permissions : [];

  function handleSelectRole(role: DevRole): void {
    if (role === "real") {
      setOverride(null);
      return;
    }
    if (role === "admin") {
      setOverride({ isAdmin: true, permissions: [] });
      return;
    }
    setOverride({ isAdmin: false, permissions: contributorPermissions });
  }

  function handleTogglePermission(
    permission: ContributorPermission,
    isChecked: boolean,
  ): void {
    const permissions = isChecked
      ? [...contributorPermissions, permission]
      : contributorPermissions.filter((granted) => granted !== permission);
    setOverride({ isAdmin: false, permissions });
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "gap-1.5 border-dashed",
            override !== null && "border-amber-500 text-amber-600",
            className,
          )}
        >
          <FlaskConical className="h-4 w-4" />
          <span className="hidden sm:inline">{triggerLabelOf(override)}</span>
          <ChevronDown className="h-3 w-3" />
          <span className="sr-only">Pretend to have a different role</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Dev only · view as
        </p>
        <ul className="space-y-1" role="radiogroup" aria-label="Role">
          {ROLE_OPTIONS.map(({ role, label, hint }) => {
            const isSelected = currentRole === role;
            return (
              <li key={role}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectRole(role)}
                  className={cn(
                    "flex w-full flex-col items-start rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected && "bg-muted",
                  )}
                >
                  <span className="font-medium">{label}</span>
                  <span className="text-xs text-muted-foreground">{hint}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {currentRole === "contributor" && (
          <>
            <Separator />
            <ul className="space-y-2">
              {CONTRIBUTOR_PERMISSIONS.map((permission) => {
                const checkboxId = `dev-role-${permission}`;
                return (
                  <li key={permission} className="flex items-center gap-2">
                    <Checkbox
                      id={checkboxId}
                      checked={contributorPermissions.includes(permission)}
                      onCheckedChange={(checked) =>
                        handleTogglePermission(permission, checked === true)
                      }
                    />
                    <Label htmlFor={checkboxId} className="font-normal">
                      {CONTRIBUTOR_PERMISSION_DETAILS[permission].label}
                    </Label>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <p className="text-xs text-muted-foreground">
          Changes what the UI shows only. The server still checks your real
          permissions.
        </p>
      </PopoverContent>
    </Popover>
  );
}
