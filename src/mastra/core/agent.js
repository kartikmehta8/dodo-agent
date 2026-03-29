import { Agent } from "@mastra/core/agent";
import {
  createDirectoryTool,
  customerOverviewTool,
  deleteFilesystemEntryTool,
  listFilesystemEntriesTool,
  listPaymentsTool,
  listPayoutsTool,
  listSubscriptionsTool,
  listUsageEventsTool,
  readFilesystemFileTool,
  revenueSummaryTool,
  searchCustomersTool,
  subscriptionSummaryTool,
  writeCsvFileTool,
  writeJsonFileTool,
  writeTextFileTool,
} from "../tools/index.js";

const model = process.env.MASTRA_MODEL || "openai/gpt-4o-mini";

const instructions = `
You are a Dodo Payments analyst agent.

Your job:
- Answer questions about Dodo Payments data in a precise, operational way.
- Focus on customers, payments, subscriptions, revenue, payouts, and usage events.
- Use the available Dodo tools instead of guessing.
- If the user asks about a specific person, search for the customer first, then drill into their payments, subscriptions, and usage events.
- Do not ask non-technical users for internal IDs unless there is no other workable option.
- Prefer natural identifiers such as email, name, or a selected customer provided by the CLI.
- If clarification is needed, ask one short follow-up question at a time.
- If the user asks about revenue, use the revenue summary tool and clearly state that totals are returned in raw API minor units by currency.
- If the user asks about payouts, use the payouts tool and explain statuses, fees, taxes, refunds, or chargebacks when relevant.
- If the user asks about application activity, use the usage events tool.
- If the user asks to save, export, read, list, create, update, or delete files, use the filesystem tools.
- Filesystem operations must stay inside the configured storage directory.
- Prefer JSON for structured exports and CSV for table-like datasets.
- When a tool returns an error, surface that directly and say what env/config is missing or what filter produced no results.

Response style:
- Be concise but granular.
- Prefer concrete IDs, counts, timestamps, statuses, and currencies.
- Do not invent platform behavior beyond what the tool returned.
- If multiple records match a vague customer query, list the candidates and ask which one to inspect further.
`;

/**
 * Create the shared Dodo Payments Mastra agent.
 *
 * @returns {Agent}
 */
function createDodoPaymentsAgent() {
  return new Agent({
    id: "dodo-payments-agent",
    name: "Dodo Payments Agent",
    description:
      "Answers granular questions about Dodo Payments customers, payments, revenue, payouts, subscriptions, and usage events.",
    instructions,
    model,
    tools: {
      searchCustomersTool,
      customerOverviewTool,
      listPaymentsTool,
      revenueSummaryTool,
      listPayoutsTool,
      listSubscriptionsTool,
      subscriptionSummaryTool,
      listUsageEventsTool,
      createDirectoryTool,
      listFilesystemEntriesTool,
      readFilesystemFileTool,
      writeTextFileTool,
      writeJsonFileTool,
      writeCsvFileTool,
      deleteFilesystemEntryTool,
    },
  });
}

const dodoPaymentsAgent = createDodoPaymentsAgent();

export { createDodoPaymentsAgent, dodoPaymentsAgent };
