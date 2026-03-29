import { renderTable } from "./table.js";

/**
 * Format grouped currency totals for revenue outputs.
 *
 * @param {Record<string, number>} totals
 * @returns {string}
 */
function formatMinorUnitTotals(totals) {
  const entries = Object.entries(totals || {});

  if (entries.length === 0) {
    return "No revenue found.";
  }

  return renderTable(
    [
      { key: "currency", label: "Currency" },
      { key: "amount", label: "Minor Units" },
    ],
    entries.map(([currency, amount]) => ({ currency, amount }))
  );
}

/**
 * Build a readable customer label for selector menus.
 *
 * @param {{ name: string, email: string, customerId: string }} customer
 * @returns {string}
 */
function formatCustomerLabel(customer) {
  return `${customer.name} | ${customer.email} | ${customer.customerId}`;
}

/**
 * Summarize tool output for status messages.
 *
 * @param {unknown} output
 * @returns {string}
 */
function summarizeToolOutput(output) {
  if (!output || typeof output !== "object") {
    return "No structured output returned.";
  }

  if (output.error) {
    return `Error: ${output.error}`;
  }

  if (typeof output.count === "number") {
    return `${output.count} records returned.`;
  }

  if (typeof output.paymentCount === "number") {
    return `${output.paymentCount} payments analyzed.`;
  }

  if (output.customer?.customerId) {
    return `Customer ${output.customer.name} loaded.`;
  }

  if (Array.isArray(output.items)) {
    return `${output.items.length} records returned.`;
  }

  return "Completed.";
}

export { formatCustomerLabel, formatMinorUnitTotals, summarizeToolOutput };
