import { createTool } from "@mastra/core/tools";
import { fetchAllPages, listDodoResource } from "../dodo-client.js";
import {
  addStatusCount,
  dateTimeField,
  getEnvironment,
  positivePageSize,
  sortByCreatedAt,
  subscriptionStatus,
  toErrorResult,
} from "./common.js";
import { buildSubscriptionSummary } from "./serializers.js";
import { subscriptionSummarySchema } from "./schemas.js";
import { z } from "zod";

/** List raw Dodo subscriptions with filters. */
export const listSubscriptionsTool = createTool({
  id: "list-subscriptions",
  description:
    "List Dodo Payments subscriptions with filters for customer, status, product, brand, and created date range.",
  inputSchema: z.object({
    customerId: z.string().optional(),
    status: subscriptionStatus.optional(),
    brandId: z.string().optional(),
    productId: z.string().optional(),
    createdAtGte: dateTimeField,
    createdAtLte: dateTimeField,
    pageSize: positivePageSize,
    pageNumber: z.number().int().min(0).default(0),
  }),
  outputSchema: z.object({
    environment: z.string(),
    items: z.array(subscriptionSummarySchema),
    count: z.number(),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const { items } = await listDodoResource(
        "/subscriptions",
        {
          customer_id: inputData.customerId,
          status: inputData.status,
          brand_id: inputData.brandId,
          product_id: inputData.productId,
          created_at_gte: inputData.createdAtGte,
          created_at_lte: inputData.createdAtLte,
          page_size: inputData.pageSize,
          page_number: inputData.pageNumber,
        },
        executionContext?.abortSignal
      );
      return {
        environment: getEnvironment(),
        items: items.map(buildSubscriptionSummary),
        count: items.length,
        error: null,
      };
    } catch (error) {
      return { environment: getEnvironment(), items: [], count: 0, error: toErrorResult(error) };
    }
  },
});

/** Aggregate subscription counts and distinct customers. */
export const subscriptionSummaryTool = createTool({
  id: "subscription-summary",
  description:
    "Summarize Dodo Payments subscriptions over a date range, including total subscriptions and distinct customers.",
  inputSchema: z.object({
    customerId: z.string().optional(),
    status: subscriptionStatus.optional(),
    brandId: z.string().optional(),
    productId: z.string().optional(),
    createdAtGte: dateTimeField,
    createdAtLte: dateTimeField,
    maxPages: z.number().int().min(1).max(20).default(5),
    pageSize: z.number().int().min(1).max(100).default(100),
  }),
  outputSchema: z.object({
    environment: z.string(),
    subscriptionCount: z.number(),
    distinctCustomerCount: z.number(),
    statusBreakdown: z.record(z.number()),
    newestSubscriptionAt: z.string().nullable(),
    oldestSubscriptionAt: z.string().nullable(),
    sampleSubscriptions: z.array(subscriptionSummarySchema),
    notes: z.array(z.string()),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const items = await fetchAllPages(
        "/subscriptions",
        {
          customer_id: inputData.customerId,
          status: inputData.status,
          brand_id: inputData.brandId,
          product_id: inputData.productId,
          created_at_gte: inputData.createdAtGte,
          created_at_lte: inputData.createdAtLte,
        },
        {
          abortSignal: executionContext?.abortSignal,
          maxPages: inputData.maxPages,
          pageSize: inputData.pageSize,
        }
      );
      const statusBreakdown = {};
      const distinctCustomers = new Set();
      for (const subscription of items) {
        addStatusCount(statusBreakdown, subscription.status);
        if (subscription.customer?.customer_id)
          distinctCustomers.add(subscription.customer.customer_id);
      }
      const sorted = sortByCreatedAt(items);
      return {
        environment: getEnvironment(),
        subscriptionCount: items.length,
        distinctCustomerCount: distinctCustomers.size,
        statusBreakdown,
        newestSubscriptionAt: sorted.at(-1)?.created_at ?? null,
        oldestSubscriptionAt: sorted[0]?.created_at ?? null,
        sampleSubscriptions: items.slice(0, 10).map(buildSubscriptionSummary),
        notes: [
          "Subscription counts are derived from the subscriptions endpoint.",
          "Distinct customer count is based on unique customer_id values on matching subscriptions.",
        ],
        error: null,
      };
    } catch (error) {
      return {
        environment: getEnvironment(),
        subscriptionCount: 0,
        distinctCustomerCount: 0,
        statusBreakdown: {},
        newestSubscriptionAt: null,
        oldestSubscriptionAt: null,
        sampleSubscriptions: [],
        notes: [],
        error: toErrorResult(error),
      };
    }
  },
});
