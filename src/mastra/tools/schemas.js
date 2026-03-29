import { z } from "zod";

/** Shared customer summary schema. */
export const customerSummarySchema = z.object({
  customerId: z.string(),
  email: z.string(),
  name: z.string(),
  phoneNumber: z.string().nullable(),
  createdAt: z.string(),
  metadata: z.record(z.any()),
});

/** Shared payment summary schema. */
export const paymentSummarySchema = z.object({
  paymentId: z.string(),
  createdAt: z.string(),
  status: z.string(),
  currency: z.string(),
  totalAmountMinorUnits: z.number(),
  customerId: z.string().nullable(),
  customerEmail: z.string().nullable(),
  customerName: z.string().nullable(),
  subscriptionId: z.string().nullable(),
  brandId: z.string().nullable(),
  invoiceId: z.string().nullable(),
  invoiceUrl: z.string().nullable(),
  paymentMethod: z.string().nullable(),
  paymentMethodType: z.string().nullable(),
  refundStatus: z.string().nullable(),
  disputeStatus: z.string().nullable(),
  delivered: z.boolean().nullable(),
  hasLicenseKey: z.boolean().nullable(),
  metadata: z.record(z.any()),
});

/** Shared subscription summary schema. */
export const subscriptionSummarySchema = z.object({
  subscriptionId: z.string(),
  createdAt: z.string(),
  status: z.string(),
  currency: z.string(),
  customerId: z.string().nullable(),
  customerEmail: z.string().nullable(),
  customerName: z.string().nullable(),
  productId: z.string().nullable(),
  productName: z.string().nullable(),
  quantity: z.number().nullable(),
  recurringPreTaxAmountMinorUnits: z.number().nullable(),
  nextBillingDate: z.string().nullable(),
  previousBillingDate: z.string().nullable(),
  cancelAtNextBillingDate: z.boolean().nullable(),
  cancelledAt: z.string().nullable(),
  onDemand: z.boolean().nullable(),
  paymentFrequencyCount: z.number().nullable(),
  paymentFrequencyInterval: z.string().nullable(),
  metadata: z.record(z.any()),
});

/** Shared payout summary schema. */
export const payoutSummarySchema = z.object({
  payoutId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: z.string(),
  currency: z.string(),
  amountMinorUnits: z.number(),
  feeMinorUnits: z.number().nullable(),
  taxMinorUnits: z.number().nullable(),
  refundsMinorUnits: z.number().nullable(),
  chargebacksMinorUnits: z.number().nullable(),
  paymentMethod: z.string().nullable(),
  name: z.string().nullable(),
  remarks: z.string().nullable(),
  payoutDocumentUrl: z.string().nullable(),
});

/** Shared usage event summary schema. */
export const eventSummarySchema = z.object({
  eventId: z.string(),
  eventName: z.string(),
  customerId: z.string().nullable(),
  businessId: z.string().nullable(),
  timestamp: z.string(),
  metadata: z.any().nullable(),
});

/** Shared count response schema. */
export const countSchema = z.object({
  environment: z.string(),
  count: z.number(),
  error: z.string().nullable(),
});
