import { TRPCError } from "@trpc/server";

type MembershipServices = {
  contributor: {
    isContributor: (budgieId: string, userId: string) => Promise<boolean>;
  };
};

type RequireBudgieContributorOptions = {
  budgieId: string;
  userId: string;
};

export async function requireBudgieContributor(
  services: MembershipServices,
  { budgieId, userId }: RequireBudgieContributorOptions
): Promise<void> {
  const isContributor = await services.contributor.isContributor(
    budgieId,
    userId
  );
  if (!isContributor) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Not a contributor of this budgie",
    });
  }
}
