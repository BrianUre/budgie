import { z } from "zod";
import { TRPCError } from "@trpc/server";
import type { inferRouterOutputs } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { paymentStatusSchema } from "@/types/payment-status";
import { requireBudgiePermission } from "@/server/utils/require-budgie-permission";
import { requireBudgieContributor } from "@/server/utils/require-budgie-contributor";

export const costRouter = createTRPCRouter({
  listForMonth: protectedProcedure
    .input(z.object({ monthId: z.string(), budgieId: z.string() }))
    .query(async ({ ctx, input }) => {
      await requireBudgieContributor(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
      });

      const month = await ctx.services.month.getById(input.monthId);
      if (!month || month.budgieId !== input.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });

      return ctx.services.cost.listForMonth(input.monthId);
    }),

  updateAmount: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        amount: z.number().min(0),
        budgieId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["EDIT_COST_AMOUNTS"],
      });

      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost || cost.month.budgieId !== input.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });

      return ctx.services.cost.updateAmount(input.costId, input.amount);
    }),

  setActive: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        isActive: z.boolean(),
        budgieId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES"],
      });

      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost || cost.month.budgieId !== input.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });

      return ctx.services.cost.setActive(input.costId, input.isActive);
    }),

  updateDestination: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        destinationId: z.string().nullable(),
        budgieId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES"],
      });

      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost || cost.month.budgieId !== input.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });

      if (
        input.destinationId != null &&
        input.destinationId !== ""
      ) {
        const destination =
          await ctx.services.destination.getById(input.destinationId);
        if (!destination || destination.budgieId !== input.budgieId)
          throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.services.cost.updateDestination(
        input.costId,
        input.destinationId === "" ? null : input.destinationId
      );
    }),

  updateCategories: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        categoryIds: z.array(z.string()),
        budgieId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES"],
      });

      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost || cost.month.budgieId !== input.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });

      if (input.categoryIds.length > 0) {
        const categories = await ctx.services.category.listByBudgie(
          input.budgieId
        );
        const validIds = new Set(categories.map((c) => c.id));
        const allBelong = input.categoryIds.every((id) => validIds.has(id));
        if (!allBelong) throw new TRPCError({ code: "NOT_FOUND" });
      }

      await ctx.services.category.setCategoriesForCost(
        input.costId,
        input.categoryIds
      );
      return { ok: true };
    }),

  updatePaymentStatus: protectedProcedure
    .input(
      z.object({
        costId: z.string(),
        status: paymentStatusSchema,
        budgieId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_PAYMENT_STATUS"],
      });

      const cost = await ctx.services.cost.getById(input.costId);
      if (!cost || cost.month.budgieId !== input.budgieId) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.services.cost.updatePaymentStatus(
        input.costId,
        input.status
      );
    }),

  createForMonth: protectedProcedure
    .input(
      z.object({
        monthId: z.string(),
        expenseId: z.string(),
        amount: z.number().min(0),
        budgieId: z.string(),
        destinationId: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES"],
      });

      const month = await ctx.services.month.getById(input.monthId);
      if (!month || month.budgieId !== input.budgieId)
        throw new TRPCError({ code: "NOT_FOUND" });

      const expense = await ctx.services.expense.listForBudgie(input.budgieId);
      const expenseBelongsToBudgie = expense.some(
        (exp) => exp.id === input.expenseId
      );
      if (!expenseBelongsToBudgie)
        throw new TRPCError({ code: "NOT_FOUND" });

      const destinationId =
        input.destinationId != null && input.destinationId !== ""
          ? input.destinationId
          : undefined;

      if (destinationId) {
        const destination =
          await ctx.services.destination.getById(destinationId);
        if (!destination || destination.budgieId !== input.budgieId)
          throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.services.cost.createForMonth(
        input.monthId,
        input.expenseId,
        input.amount,
        input.budgieId,
        destinationId
      );
    }),
});

export type CostListForMonth = inferRouterOutputs<typeof costRouter>["listForMonth"];
export type CostListForMonthItem = CostListForMonth[number];