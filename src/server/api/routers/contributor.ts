import { z } from "zod";
import { TRPCError } from "@trpc/server";
import type { inferRouterOutputs } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { requireBudgieContributor } from "@/server/utils/require-budgie-contributor";
import {
  contributorPermissionSchema,
  NO_ACCESS,
  type ContributorAccess,
} from "@/types/contributor-permission";

async function requireBudgieAdmin(
  services: {
    contributor: { isAdmin: (budgieId: string, userId: string) => Promise<boolean> };
  },
  budgieId: string,
  userId: string
) {
  const isAdmin = await services.contributor.isAdmin(budgieId, userId);
  if (!isAdmin)
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Not an admin of this budgie",
    });
}

export const contributorRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({ budgieId: z.string() }))
    .query(async ({ ctx, input }) => {
      await requireBudgieContributor(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
      });
      return ctx.services.contributor.listForBudgie(input.budgieId);
    }),

  myAccess: protectedProcedure
    .input(z.object({ budgieId: z.string() }))
    .query(async ({ ctx, input }): Promise<ContributorAccess> => {
      const access = await ctx.services.contributor.getAccess(
        input.budgieId,
        ctx.auth.userId
      );
      return access ?? NO_ACCESS;
    }),

  updatePermissions: protectedProcedure
    .input(
      z.object({
        budgieId: z.string(),
        contributorId: z.string(),
        permissions: z.array(contributorPermissionSchema),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgieAdmin(ctx.services, input.budgieId, ctx.auth.userId);

      const contributor = await ctx.services.contributor.getById(
        input.contributorId
      );
      if (!contributor || contributor.budgieId !== input.budgieId) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.services.contributor.updatePermissions(
        input.contributorId,
        input.permissions
      );
    }),

  add: protectedProcedure
    .input(
      z
        .object({
          budgieId: z.string(),
          name: z.string().min(1).max(200).optional(),
          userId: z.string().optional(),
          isAdmin: z.boolean().optional(),
        })
        .refine((v) => v.name != null || v.userId != null, {
          message: "At least one of name or userId is required",
        })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgieAdmin(ctx.services, input.budgieId, ctx.auth.userId);

      return ctx.services.contributor.add(input);
    }),

  remove: protectedProcedure
    .input(z.object({ budgieId: z.string(), contributorId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await requireBudgieAdmin(ctx.services, input.budgieId, ctx.auth.userId);

      const contributor = await ctx.services.contributor.getById(
        input.contributorId
      );
      if (!contributor || contributor.budgieId !== input.budgieId) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.services.contributor.delete(input.contributorId);
    }),
});

export type ContributorListItem = inferRouterOutputs<typeof contributorRouter>["list"][number];
