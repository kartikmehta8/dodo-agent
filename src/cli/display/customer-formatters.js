import { renderTable } from "./table.js";

/**
 * Format a customer overview with compact tables for recent activity.
 *
 * @param {{
 *   error?: string,
 *   customer?: { name: string, email: string, customerId: string, createdAt: string },
 *   recentPayments: Array<Record<string, unknown>>,
 *   recentSubscriptions: Array<Record<string, unknown>>,
 *   recentUsageEvents: Array<Record<string, unknown>>
 * }} overview
 * @returns {string}
 */
function formatCustomerOverviewResponse(overview) {
  if (overview.error) {
    return `Customer lookup failed: ${overview.error}`;
  }

  if (!overview.customer) {
    return "Customer not found.";
  }

  const lines = [];
  lines.push(`Customer: ${overview.customer.name}`);
  lines.push(`Email: ${overview.customer.email}`);
  lines.push(`Customer ID: ${overview.customer.customerId}`);
  lines.push(`Created: ${overview.customer.createdAt}`);
  lines.push("");
  lines.push("Recent payments");
  lines.push(
    overview.recentPayments.length > 0
      ? renderTable(
          [
            { key: "paymentId", label: "Payment" },
            { key: "status", label: "Status" },
            { key: "currency", label: "Currency" },
            { key: "amount", label: "Minor Units" },
          ],
          overview.recentPayments.slice(0, 5).map((payment) => ({
            paymentId: payment.paymentId,
            status: payment.status,
            currency: payment.currency,
            amount: payment.totalAmountMinorUnits,
          }))
        )
      : "No recent payments."
  );
  lines.push("");
  lines.push("Recent subscriptions");
  lines.push(
    overview.recentSubscriptions.length > 0
      ? renderTable(
          [
            { key: "subscriptionId", label: "Subscription" },
            { key: "status", label: "Status" },
            { key: "product", label: "Product" },
          ],
          overview.recentSubscriptions.slice(0, 5).map((subscription) => ({
            subscriptionId: subscription.subscriptionId,
            status: subscription.status,
            product: subscription.productName ?? subscription.productId ?? "Unknown",
          }))
        )
      : "No recent subscriptions."
  );
  lines.push("");
  lines.push("Recent usage events");
  lines.push(
    overview.recentUsageEvents.length > 0
      ? renderTable(
          [
            { key: "eventName", label: "Event" },
            { key: "timestamp", label: "Timestamp" },
          ],
          overview.recentUsageEvents.slice(0, 5)
        )
      : "No recent usage events."
  );

  return lines.join("\n");
}

export { formatCustomerOverviewResponse };
