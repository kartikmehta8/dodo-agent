import { createTool } from "@mastra/core/tools";
import { fetchAllPages, listDodoResource } from "../dodo-client.js";
import {
  addCurrencyAmount,
  addStatusCount,
  dateTimeField,
  getEnvironment,
  paymentStatus,
  positivePageSize,
  sortByCreatedAt,
  toErrorResult,
} from "./common.js";
import { buildPaymentSummary } from "./serializers.js";
import { paymentSummarySchema } from "./schemas.js";
import { z } from "zod";

/** List raw Dodo payments with filters. */
export const listPaymentsTool = createTool({
  id: "list-payments",
  description:
    "List Dodo Payments payments with filters such as customer, subscription, status, product, brand, and date range.",
  inputSchema: z.object({
    customerId: z.string().optional(),
    subscriptionId: z.string().optional(),
    status: paymentStatus.optional(),
    brandId: z.string().optional(),
    productId: z.string().optional(),
    createdAtGte: dateTimeField,
    createdAtLte: dateTimeField,
    pageSize: positivePageSize,
    pageNumber: z.number().int().min(0).default(0),
  }),
  outputSchema: z.object({
    environment: z.string(),
    items: z.array(paymentSummarySchema),
    count: z.number(),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const { items } = await listDodoResource(
        "/payments",
        {
          customer_id: inputData.customerId,
          subscription_id: inputData.subscriptionId,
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
        items: items.map(buildPaymentSummary),
        count: items.length,
        error: null,
      };
    } catch (error) {
      return { environment: getEnvironment(), items: [], count: 0, error: toErrorResult(error) };
    }
  },
});

/** Aggregate revenue totals from matching Dodo payments. */
export const revenueSummaryTool = createTool({
  id: "revenue-summary",
  description:
    "Compute a Dodo Payments revenue summary from payments over a date range. Totals are returned in raw API minor units grouped by currency.",
  inputSchema: z.object({
    customerId: z.string().optional(),
    subscriptionId: z.string().optional(),
    brandId: z.string().optional(),
    productId: z.string().optional(),
    createdAtGte: dateTimeField,
    createdAtLte: dateTimeField,
    status: paymentStatus.default("succeeded"),
    maxPages: z.number().int().min(1).max(20).default(5),
    pageSize: z.number().int().min(1).max(100).default(100),
  }),
  outputSchema: z.object({
    environment: z.string(),
    statusUsed: z.string(),
    paymentCount: z.number(),
    totalsByCurrencyMinorUnits: z.record(z.number()),
    statusBreakdown: z.record(z.number()),
    newestPaymentAt: z.string().nullable(),
    oldestPaymentAt: z.string().nullable(),
    samplePayments: z.array(paymentSummarySchema),
    notes: z.array(z.string()),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const items = await fetchAllPages(
        "/payments",
        {
          customer_id: inputData.customerId,
          subscription_id: inputData.subscriptionId,
          brand_id: inputData.brandId,
          product_id: inputData.productId,
          created_at_gte: inputData.createdAtGte,
          created_at_lte: inputData.createdAtLte,
          status: inputData.status,
        },
        {
          abortSignal: executionContext?.abortSignal,
          maxPages: inputData.maxPages,
          pageSize: inputData.pageSize,
        }
      );
      const totalsByCurrencyMinorUnits = {};
      const statusBreakdown = {};
      for (const payment of items) {
        addCurrencyAmount(totalsByCurrencyMinorUnits, payment.currency, payment.total_amount);
        addStatusCount(statusBreakdown, payment.status);
      }
      const sorted = sortByCreatedAt(items);
      return {
        environment: getEnvironment(),
        statusUsed: inputData.status,
        paymentCount: items.length,
        totalsByCurrencyMinorUnits,
        statusBreakdown,
        newestPaymentAt: sorted.at(-1)?.created_at ?? null,
        oldestPaymentAt: sorted[0]?.created_at ?? null,
        samplePayments: items.slice(0, 10).map(buildPaymentSummary),
        notes: [
          "Revenue is derived from the payments endpoint.",
          "Amounts are returned in raw API minor units grouped by currency.",
          "This summary does not subtract fees, refunds, taxes, or chargebacks.",
        ],
        error: null,
      };
    } catch (error) {
      return {
        environment: getEnvironment(),
        statusUsed: inputData.status,
        paymentCount: 0,
        totalsByCurrencyMinorUnits: {},
        statusBreakdown: {},
        newestPaymentAt: null,
        oldestPaymentAt: null,
        samplePayments: [],
        notes: [],
        error: toErrorResult(error),
      };
    }
  },
});
