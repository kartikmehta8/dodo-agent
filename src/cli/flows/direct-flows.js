import {
  customerOverviewTool,
  listPaymentsTool,
  revenueSummaryTool,
  subscriptionSummaryTool,
} from "../../mastra/tools/index.js";
import {
  formatCustomerOverviewResponse,
  formatPaymentListResponse,
  formatRevenueResponse,
  formatSubscriptionSummaryResponse,
} from "../display/index.js";
import { promptRevenuePeriod, promptRevenueScope } from "../prompts/ui.js";
import { runTool } from "../runtime/agent-runtime.js";
import { selectCustomer } from "./customer-selection.js";
import { createDateRangeFromPreset } from "./date-ranges.js";

/**
 * Run the guided revenue flow and persist the answer in history.
 *
 * @param {{ role: string, content: string }[]} history
 * @returns {Promise<void>}
 */
async function runRevenueFlow(history) {
  const selectedPeriod = await promptRevenuePeriod();
  const selectedScope = await promptRevenueScope();
  const range = createDateRangeFromPreset(selectedPeriod);
  const selectedCustomer = selectedScope === "customer" ? await selectCustomer() : null;

  if (selectedScope === "customer" && !selectedCustomer) {
    console.log("\nNo customer selected.\n");
    return;
  }

  const summary = await runTool(
    revenueSummaryTool,
    {
      customerId: selectedCustomer?.customerId,
      createdAtGte: range.createdAtGte,
      createdAtLte: range.createdAtLte,
      status: "succeeded",
    },
    "Collecting revenue data"
  );

  const answer = formatRevenueResponse(summary, selectedCustomer, range.label);
  console.log(`\n${answer}\n`);
  history.push({ role: "user", content: `Revenue summary for ${range.label}` });
  history.push({ role: "assistant", content: answer });
}

/**
 * Run the guided customer overview flow.
 *
 * @param {{ role: string, content: string }[]} history
 * @returns {Promise<void>}
 */
async function runCustomerOverviewFlow(history) {
  const customer = await selectCustomer();

  if (!customer) {
    console.log("\nNo customer selected.\n");
    return;
  }

  const overview = await runTool(
    customerOverviewTool,
    {
      customerId: customer.customerId,
      paymentsPageSize: 10,
      subscriptionsPageSize: 10,
      eventsPageSize: 10,
    },
    "Loading customer overview"
  );

  const answer = formatCustomerOverviewResponse(overview);
  console.log(`\n${answer}\n`);
  history.push({ role: "user", content: `Customer overview for ${customer.email}` });
  history.push({ role: "assistant", content: answer });
}

/**
 * Run the direct subscription summary flow.
 *
 * @param {{ role: string, content: string }[]} history
 * @param {string} question
 * @param {{ status?: string, range: { createdAtGte?: string, createdAtLte?: string, label: string } }} intent
 * @returns {Promise<void>}
 */
async function runSubscriptionSummaryFlow(history, question, intent) {
  const summary = await runTool(
    subscriptionSummaryTool,
    {
      createdAtGte: intent.range.createdAtGte,
      createdAtLte: intent.range.createdAtLte,
      status: intent.status,
    },
    "Collecting subscription summary"
  );

  const answer = formatSubscriptionSummaryResponse(summary, intent.range.label, question);
  console.log(`\n${answer}\n`);
  history.push({ role: "user", content: question });
  history.push({ role: "assistant", content: answer });
}

/**
 * Run the direct payment list flow.
 *
 * @param {{ role: string, content: string }[]} history
 * @param {string} question
 * @param {{ status: string, range: { createdAtGte?: string, createdAtLte?: string, label: string } }} intent
 * @returns {Promise<void>}
 */
async function runPaymentListFlow(history, question, intent) {
  const result = await runTool(
    listPaymentsTool,
    {
      status: intent.status,
      createdAtGte: intent.range.createdAtGte,
      createdAtLte: intent.range.createdAtLte,
      pageSize: 50,
      pageNumber: 0,
    },
    "Collecting payment list"
  );

  const answer = formatPaymentListResponse(result, question, intent.range.label);
  console.log(`\n${answer}\n`);
  history.push({ role: "user", content: question });
  history.push({ role: "assistant", content: answer });
}

export { runCustomerOverviewFlow, runPaymentListFlow, runRevenueFlow, runSubscriptionSummaryFlow };
