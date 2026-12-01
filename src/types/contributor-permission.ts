import { z } from "zod";

/**
 * Mirrors the `ContributorPermission` enum in `prisma/schema.prisma`. Kept as
 * a Zod enum so the client can use it without importing `@prisma/client`.
 */
export const contributorPermissionSchema = z.enum([
  "EDIT_COST_AMOUNTS",
  "MANAGE_EXPENSES",
  "MANAGE_CONTRIBUTIONS",
  "MANAGE_PAYMENT_STATUS",
  "MANAGE_MONTHS",
  "MANAGE_CATEGORIES",
  "MANAGE_DESTINATIONS",
  "INVITE_CONTRIBUTORS",
]);

export type ContributorPermission = z.infer<typeof contributorPermissionSchema>;

export const CONTRIBUTOR_PERMISSIONS: readonly ContributorPermission[] =
  contributorPermissionSchema.options;

export const CONTRIBUTOR_PERMISSION_DETAILS: Record<
  ContributorPermission,
  { label: string; description: string }
> = {
  EDIT_COST_AMOUNTS: {
    label: "Edit cost amounts",
    description: "Change how much each expense costs in a month.",
  },
  MANAGE_EXPENSES: {
    label: "Manage expenses",
    description:
      "Add, remove and activate expenses, and set their destinations and categories.",
  },
  MANAGE_CONTRIBUTIONS: {
    label: "Manage contributions",
    description: "Set how much each contributor pays towards a cost.",
  },
  MANAGE_PAYMENT_STATUS: {
    label: "Change payment statuses",
    description: "Mark costs as pending, sent, paid or resolved.",
  },
  MANAGE_MONTHS: {
    label: "Manage months",
    description: "Start new months and delete existing ones.",
  },
  MANAGE_CATEGORIES: {
    label: "Manage categories",
    description: "Create, edit and delete categories.",
  },
  MANAGE_DESTINATIONS: {
    label: "Manage destinations",
    description: "Create, edit and delete payment destinations.",
  },
  INVITE_CONTRIBUTORS: {
    label: "Invite people",
    description: "Send and cancel invitations to join this budgie.",
  },
};

/** What the current user is allowed to do in one budgie. */
export type ContributorAccess = {
  isAdmin: boolean;
  permissions: readonly ContributorPermission[];
};

export const NO_ACCESS: ContributorAccess = { isAdmin: false, permissions: [] };

/**
 * Admins hold every permission implicitly; everyone else needs at least one
 * of the requested permissions to be granted explicitly.
 */
export function hasAnyPermission(
  access: ContributorAccess,
  required: readonly ContributorPermission[]
): boolean {
  if (access.isAdmin) {
    return true;
  }
  return required.some((permission) => access.permissions.includes(permission));
}
