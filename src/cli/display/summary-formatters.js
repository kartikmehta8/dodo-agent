import { renderTable } from "./table.js";
import { formatMinorUnitTotals } from "./common-formatters.js";

/**
 * Format a revenue summary with grouped totals.
 *
 * @param {Record<string, unknown>} summary
 * @param {{ name: string, email: string } | null} selectedCustomer
 * @param {string} rangeLabel
 * @returns {string}
 */
function formatRevenueResponse(summary, selectedCustomer, rangeLabel) {
  const lines = [];
  lines.push("Revenue summary");
  lines.push(`Period: ${rangeLabel}`);
  lines.push(
    `Scope: ${selectedCustomer ? `${selectedCustomer.name} (${selectedCustomer.email})` : "All customers"}`
  );
  lines.push(`Payments counted: ${summary.paymentCount}`);
  lines.push("Status used: succeeded");
  lines.push("Totals:");
  lines.push(formatMinorUnitTotals(summary.totalsByCurrencyMinorUnits));

  if (summary.oldestPaymentAt || summary.newestPaymentAt) {
    lines.push(
      `Payment window: ${summary.oldestPaymentAt ?? "n/a"} to ${summary.newestPaymentAt ?? "n/a"}`
    );
  }

  if (summary.error) {
    lines.push(`Error: ${summary.error}`);
  }

  return lines.join("\n");
}

/**
 * Format a subscription summary with a metric table and headline answer.
 *
 * @param {Record<string, unknown>} summary
 * @param {string} rangeLabel
 * @param {string} question
 * @returns {string}
 */
function formatSubscriptionSummaryResponse(summary, rangeLabel, question) {
  if (summary.error) {
    return `Subscription summary failed: ${summary.error}`;
  }

  const wantsUsers = /\b(user|users|customer|customers|buyers)\b/i.test(question);
  const wantsActive = /\bactive\b/i.test(question);
  const headlineCount = wantsUsers ? summary.distinctCustomerCount : summary.subscriptionCount;
  const noun = wantsUsers ? (headlineCount === 1 ? "user" : "users") : "subscription";

  const lines = [];
  lines.push("Subscription summary");
  lines.push(`Period: ${rangeLabel}`);
  lines.push(
    renderTable(
      [
        { key: "metric", label: "Metric" },
        { key: "value", label: "Value" },
      ],
      [
        { metric: "Matching subscriptions", value: summary.subscriptionCount },
        { metric: "Distinct customers", value: summary.distinctCustomerCount },
      ]
    )
  );
  lines.push(
    `Answer: ${headlineCount} ${noun}${headlineCount === 1 || wantsUsers ? "" : "s"} matched the request${wantsActive ? " with active status" : ""}.`
  );

  if (summary.oldestSubscriptionAt || summary.newestSubscriptionAt) {
    lines.push(
      `Subscription window: ${summary.oldestSubscriptionAt ?? "n/a"} to ${summary.newestSubscriptionAt ?? "n/a"}`
    );
  }

  return lines.join("\n");
}

export { formatRevenueResponse, formatSubscriptionSummaryResponse };
