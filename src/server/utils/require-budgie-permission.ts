import { TRPCError } from "@trpc/server";
import {
  hasAnyPermission,
  type ContributorAccess,
  type ContributorPermission,
} from "@/types/contributor-permission";

type AccessServices = {
  contributor: {
    getAccess: (
      budgieId: string,
      userId: string
    ) => Promise<ContributorAccess | null>;
  };
};

type RequireBudgiePermissionOptions = {
  budgieId: string;
  userId: string;
  /** Passing any one of these is enough; admins always pass. */
  permissions: readonly ContributorPermission[];
};

export async function requireBudgiePermission(
  services: AccessServices,
  { budgieId, userId, permissions }: RequireBudgiePermissionOptions
): Promise<void> {
  const access = await services.contributor.getAccess(budgieId, userId);
  if (!access || !hasAnyPermission(access, permissions)) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You don't have permission to do this in this budgie",
    });
  }
}
