import { createTool } from "@mastra/core/tools";
import { listDodoResource } from "../dodo-client.js";
import { dateTimeField, getEnvironment, positivePageSize, toErrorResult } from "./common.js";
import { buildPayoutSummary } from "./serializers.js";
import { payoutSummarySchema } from "./schemas.js";
import { z } from "zod";

/** List Dodo payouts for a given time range. */
export const listPayoutsTool = createTool({
  id: "list-payouts",
  description:
    "List Dodo Payments payouts with a date range. Use this for payout history and payout totals.",
  inputSchema: z.object({
    createdAtGte: dateTimeField,
    createdAtLte: dateTimeField,
    pageSize: positivePageSize,
    pageNumber: z.number().int().min(0).default(0),
  }),
  outputSchema: z.object({
    environment: z.string(),
    items: z.array(payoutSummarySchema),
    count: z.number(),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const { items } = await listDodoResource(
        "/payouts",
        {
          created_at_gte: inputData.createdAtGte,
          created_at_lte: inputData.createdAtLte,
          page_size: inputData.pageSize,
          page_number: inputData.pageNumber,
        },
        executionContext?.abortSignal
      );
      return {
        environment: getEnvironment(),
        items: items.map(buildPayoutSummary),
        count: items.length,
        error: null,
      };
    } catch (error) {
      return { environment: getEnvironment(), items: [], count: 0, error: toErrorResult(error) };
    }
  },
});
