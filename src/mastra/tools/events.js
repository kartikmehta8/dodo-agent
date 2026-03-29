import { createTool } from "@mastra/core/tools";
import { listDodoResource } from "../dodo-client.js";
import { dateTimeField, getEnvironment, positivePageSize, toErrorResult } from "./common.js";
import { buildEventSummary } from "./serializers.js";
import { eventSummarySchema } from "./schemas.js";
import { z } from "zod";

/** List application usage events from Dodo Payments. */
export const listUsageEventsTool = createTool({
  id: "list-usage-events",
  description:
    "List Dodo Payments usage events for your application by customer, event name, meter, or time window.",
  inputSchema: z.object({
    customerId: z.string().optional(),
    eventName: z.string().optional(),
    meterId: z.string().optional(),
    start: dateTimeField,
    end: dateTimeField,
    pageSize: positivePageSize,
    pageNumber: z.number().int().min(0).default(0),
  }),
  outputSchema: z.object({
    environment: z.string(),
    items: z.array(eventSummarySchema),
    count: z.number(),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const { items } = await listDodoResource(
        "/events",
        {
          customer_id: inputData.customerId,
          event_name: inputData.eventName,
          meter_id: inputData.meterId,
          start: inputData.start,
          end: inputData.end,
          page_size: inputData.pageSize,
          page_number: inputData.pageNumber,
        },
        executionContext?.abortSignal
      );
      return {
        environment: getEnvironment(),
        items: items.map(buildEventSummary),
        count: items.length,
        error: null,
      };
    } catch (error) {
      return { environment: getEnvironment(), items: [], count: 0, error: toErrorResult(error) };
    }
  },
});
