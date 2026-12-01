import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { requireBudgiePermission } from "@/server/utils/require-budgie-permission";

export const expenseRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({ budgieId: z.string() }))
    .query(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES", "MANAGE_MONTHS"],
      });
      return ctx.services.expense.listForBudgie(input.budgieId);
    }),

  create: protectedProcedure
    .input(
      z.object({
        budgieId: z.string(),
        monthId: z.string(),
        name: z.string().min(1).max(200),
        initialAmount: z.number().min(0),
        destinationId: z.string().nullable().optional(),
        categoryIds: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES"],
      });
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
      if (input.categoryIds && input.categoryIds.length > 0) {
        const categories = await ctx.services.category.listByBudgie(
          input.budgieId
        );
        const validIds = new Set(categories.map((c) => c.id));
        const allBelong = input.categoryIds.every((id) => validIds.has(id));
        if (!allBelong) throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.services.expense.create(
        {
          budgieId: input.budgieId,
          name: input.name,
          initialAmount: input.initialAmount,
          destinationId: destinationId ?? null,
          categoryIds: input.categoryIds,
        },
        input.monthId
      );
    }),

  archive: protectedProcedure
    .input(
      z.object({
        expenseId: z.string(),
        budgieId: z.string(),
        monthId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requireBudgiePermission(ctx.services, {
        budgieId: input.budgieId,
        userId: ctx.auth.userId,
        permissions: ["MANAGE_EXPENSES"],
      });
      await ctx.services.expense.archive(input.expenseId, input.monthId);
      return { ok: true };
    }),
});
