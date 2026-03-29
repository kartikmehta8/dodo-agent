import { createTool } from "@mastra/core/tools";
import { listDodoResource } from "../dodo-client.js";
import {
  dateTimeField,
  getEnvironment,
  positivePageSize,
  resolveCustomer,
  toErrorResult,
} from "./common.js";
import {
  buildCustomerSummary,
  buildEventSummary,
  buildPaymentSummary,
  buildSubscriptionSummary,
} from "./serializers.js";
import {
  customerSummarySchema,
  eventSummarySchema,
  paymentSummarySchema,
  subscriptionSummarySchema,
} from "./schemas.js";
import { z } from "zod";

/** Search Dodo customers using simple business-friendly filters. */
export const searchCustomersTool = createTool({
  id: "search-customers",
  description: "Search Dodo Payments customers by email, partial name, or created date range.",
  inputSchema: z.object({
    email: z.string().email().optional(),
    name: z.string().min(1).optional(),
    createdAtGte: dateTimeField,
    createdAtLte: dateTimeField,
    pageSize: positivePageSize,
    pageNumber: z.number().int().min(0).default(0),
  }),
  outputSchema: z.object({
    environment: z.string(),
    items: z.array(customerSummarySchema),
    count: z.number(),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const { items } = await listDodoResource(
        "/customers",
        {
          email: inputData.email,
          name: inputData.name,
          created_at_gte: inputData.createdAtGte,
          created_at_lte: inputData.createdAtLte,
          page_size: inputData.pageSize,
          page_number: inputData.pageNumber,
        },
        executionContext?.abortSignal
      );
      return {
        environment: getEnvironment(),
        items: items.map(buildCustomerSummary),
        count: items.length,
        error: null,
      };
    } catch (error) {
      return { environment: getEnvironment(), items: [], count: 0, error: toErrorResult(error) };
    }
  },
});

/** Load one customer's recent payments, subscriptions, and usage events. */
export const customerOverviewTool = createTool({
  id: "customer-overview",
  description:
    "Get a detailed Dodo Payments customer overview with recent payments, subscriptions, and usage events.",
  inputSchema: z.object({
    customerId: z.string().optional(),
    email: z.string().email().optional(),
    paymentsPageSize: z.number().int().min(1).max(25).default(10),
    subscriptionsPageSize: z.number().int().min(1).max(25).default(10),
    eventsPageSize: z.number().int().min(1).max(25).default(10),
  }),
  outputSchema: z.object({
    environment: z.string(),
    customer: customerSummarySchema.nullable(),
    recentPayments: z.array(paymentSummarySchema),
    recentSubscriptions: z.array(subscriptionSummarySchema),
    recentUsageEvents: z.array(eventSummarySchema),
    error: z.string().nullable(),
  }),
  execute: async (inputData, executionContext) => {
    try {
      const customer = await resolveCustomer(
        inputData.customerId,
        inputData.email,
        executionContext?.abortSignal
      );
      if (!customer) {
        return {
          environment: getEnvironment(),
          customer: null,
          recentPayments: [],
          recentSubscriptions: [],
          recentUsageEvents: [],
          error: "Customer not found.",
        };
      }

      const customerId = customer.customer_id;
      const [payments, subscriptions, events] = await Promise.all([
        listDodoResource(
          "/payments",
          { customer_id: customerId, page_size: inputData.paymentsPageSize, page_number: 0 },
          executionContext?.abortSignal
        ),
        listDodoResource(
          "/subscriptions",
          { customer_id: customerId, page_size: inputData.subscriptionsPageSize, page_number: 0 },
          executionContext?.abortSignal
        ),
        listDodoResource(
          "/events",
          { customer_id: customerId, page_size: inputData.eventsPageSize, page_number: 0 },
          executionContext?.abortSignal
        ),
      ]);

      return {
        environment: getEnvironment(),
        customer: buildCustomerSummary(customer),
        recentPayments: payments.items.map(buildPaymentSummary),
        recentSubscriptions: subscriptions.items.map(buildSubscriptionSummary),
        recentUsageEvents: events.items.map(buildEventSummary),
        error: null,
      };
    } catch (error) {
      return {
        environment: getEnvironment(),
        customer: null,
        recentPayments: [],
        recentSubscriptions: [],
        recentUsageEvents: [],
        error: toErrorResult(error),
      };
    }
  },
});
