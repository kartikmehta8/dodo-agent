import { renderTable } from "./table.js";

/**
 * Format a payments list as a terminal table.
 *
 * @param {{ error?: string, items: Array<Record<string, unknown>>, count: number }} result
 * @param {string} question
 * @param {string} rangeLabel
 * @returns {string}
 */
function formatPaymentListResponse(result, question, rangeLabel) {
  if (result.error) {
    return `Payment lookup failed: ${result.error}`;
  }

  if (result.items.length === 0) {
    return `No payments matched for ${rangeLabel}.`;
  }

  const wantsAllDetails = /\b(detail|details|all)\b/i.test(question);
  const rows = result.items.slice(0, wantsAllDetails ? 25 : 10).map((payment) => ({
    paymentId: payment.paymentId,
    status: payment.status,
    currency: payment.currency,
    amount: payment.totalAmountMinorUnits,
    customer: payment.customerEmail ?? payment.customerId ?? "-",
    createdAt: payment.createdAt,
  }));

  return [
    "Payments",
    `Period: ${rangeLabel}`,
    `Records: ${result.count}`,
    renderTable(
      [
        { key: "paymentId", label: "Payment" },
        { key: "status", label: "Status" },
        { key: "currency", label: "Currency" },
        { key: "amount", label: "Minor Units" },
        { key: "customer", label: "Customer" },
        { key: "createdAt", label: "Created At" },
      ],
      rows
    ),
  ].join("\n");
}

export { formatPaymentListResponse };
