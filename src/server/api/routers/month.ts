import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { requireBudgiePermission } from "@/server/utils/require-budgie-permission";
import { requireBudgieContributor } from "@/server/utils/require-budgie-contributor";

export const monthRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({ budgieId: z.string() }))
    .query(async ({ ctx, input }) => {
      await requireBudgieContributor(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
      });
      return ctx.services.month.listForBudgie(input.budgieId);
    }),

  getOrCreate: protectedProcedure
    .input(z.object({ budgieId: z.string(), year: z.number(), month: z.number().min(1).max(12) }))
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_MONTHS"],
      });
      const date = new Date(input.year, input.month - 1, 1);
      return ctx.services.month.getOrCreateForBudgie(input.budgieId, date);
    }),

  createNext: protectedProcedure
    .input(
      z.object({
        budgieId: z.string(),
        costOverrides: z
          .array(
            z.object({
              expenseId: z.string(),
              isActive: z.boolean(),
              amount: z.number().min(0),
            })
          )
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_MONTHS"],
      });
      return ctx.services.month.createNextForBudgie(
        input.budgieId,
        input.costOverrides
      );
    }),

  ensureCurrentMonth: protectedProcedure
    .input(z.object({ budgieId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_MONTHS"],
      });
      return ctx.services.month.ensureCurrentMonthForBudgie(input.budgieId);
    }),

  delete: protectedProcedure
    .input(z.object({ monthId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const month = await ctx.services.month.getById(input.monthId);
      if (!month)
        throw new TRPCError({ code: "NOT_FOUND", message: "Month not found" });
      await requireBudgiePermission(ctx.services, {
        budgieId: month.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_MONTHS"],
      });
      await ctx.services.month.delete(input.monthId);
      return { ok: true };
    }),
});
