import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { requireBudgiePermission } from "@/server/utils/require-budgie-permission";

export const contributionRouter = createTRPCRouter({
  listForCost: protectedProcedure
    .input(z.object({ costId: z.string() }))
    .query(async ({ ctx, input }) => {
      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost) throw new TRPCError({ code: "NOT_FOUND" });
      await requireBudgiePermission(ctx.services, {
        budgieId: cost.month.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_CONTRIBUTIONS"],
      });
      return ctx.services.contribution.listForCost(input.costId);
    }),

  listForMonth: protectedProcedure
    .input(z.object({ monthId: z.string() }))
    .query(async ({ ctx, input }) => {
      const month = await ctx.services.month.getById(input.monthId);
      if (!month) throw new TRPCError({ code: "NOT_FOUND" });
      await requireBudgiePermission(ctx.services, {
        budgieId: month.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_CONTRIBUTIONS"],
      });
      return ctx.services.contribution.listForMonth(input.monthId);
    }),

  setAmount: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        contributionId: z.string(),
        amount: z.number().min(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost) throw new TRPCError({ code: "NOT_FOUND" });
      await requireBudgiePermission(ctx.services, {
        budgieId: cost.month.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_CONTRIBUTIONS"],
      });
      const contribution = await ctx.services.contribution.getById(
        input.contributionId
      );
      if (!contribution || contribution.costId !== input.costId)
        throw new TRPCError({ code: "NOT_FOUND" });
      return ctx.services.contribution.setAmount(input.contributionId, input.amount);
    }),

  upsertAmount: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        contributorId: z.string(),
        amount: z.number().min(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost) throw new TRPCError({ code: "NOT_FOUND" });
      await requireBudgiePermission(ctx.services, {
        budgieId: cost.month.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_CONTRIBUTIONS"],
      });
      const contributor = await ctx.services.contributor.getById(
        input.contributorId
      );
      if (!contributor || contributor.budgieId !== cost.month.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });
      return ctx.services.contribution.upsertAmount(input.costId, input.contributorId, input.amount);
    }),
});
