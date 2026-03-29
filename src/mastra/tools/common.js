import { findCustomerByEmail, getCustomerById, getDodoBaseUrl } from "../dodo-client.js";
import { z } from "zod";

/** Shared ISO datetime schema for Dodo list filters. */
export const dateTimeField = z.string().datetime().optional();

/** Shared page size schema for list tools. */
export const positivePageSize = z.number().int().min(1).max(100).default(10);

/** Supported Dodo payment statuses. */
export const paymentStatus = z.enum([
  "succeeded",
  "failed",
  "cancelled",
  "processing",
  "requires_customer_action",
  "requires_merchant_action",
  "requires_payment_method",
  "requires_confirmation",
  "requires_capture",
  "partially_captured",
  "partially_captured_and_capturable",
]);

/** Supported Dodo subscription statuses. */
export const subscriptionStatus = z.enum([
  "pending",
  "active",
  "on_hold",
  "cancelled",
  "failed",
  "expired",
]);

/** Convert an unknown error into a safe string. */
export function toErrorResult(error) {
  return error instanceof Error ? error.message : String(error);
}

/** Add a numeric amount to a currency keyed accumulator. */
export function addCurrencyAmount(map, currency, amount) {
  const key = currency || "UNKNOWN";
  map[key] = (map[key] || 0) + (typeof amount === "number" ? amount : 0);
}

/** Increment a status counter map. */
export function addStatusCount(map, status) {
  const key = status || "unknown";
  map[key] = (map[key] || 0) + 1;
}

/** Sort Dodo records by created timestamp. */
export function sortByCreatedAt(items) {
  return [...items].sort((left, right) =>
    String(left.created_at).localeCompare(String(right.created_at))
  );
}

/** Resolve a customer from either a direct customer ID or an email address. */
export async function resolveCustomer(customerId, email, abortSignal) {
  if (customerId) {
    return getCustomerById(customerId, abortSignal);
  }

  if (email) {
    return findCustomerByEmail(email, abortSignal);
  }

  return null;
}

/** Build the common environment field returned by tool responses. */
export function getEnvironment() {
  return getDodoBaseUrl();
}
