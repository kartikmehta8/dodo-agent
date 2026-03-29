import { input, select } from "@inquirer/prompts";
import { formatCustomerLabel } from "../display/index.js";

/**
 * Prompt for the main menu action.
 *
 * @returns {Promise<"revenue" | "customer" | "ask" | "exit">}
 */
async function promptMainMenu() {
  return select({
    message: "Choose an action",
    choices: [
      {
        name: "Revenue summary",
        value: "revenue",
        description: "Get collected revenue with a guided flow",
      },
      {
        name: "Customer overview",
        value: "customer",
        description: "Search for a customer and inspect recent activity",
      },
      {
        name: "Ask anything",
        value: "ask",
        description: "Use the agent for a free-form Dodo Payments question",
      },
      { name: "Exit", value: "exit", description: "Quit the CLI" },
    ],
  });
}

/**
 * Prompt for a free-form question.
 *
 * @param {string} [message]
 * @returns {Promise<string>}
 */
async function promptQuestion(message = "What do you want to know?") {
  return input({
    message,
    validate(value) {
      return value.trim() ? true : "Enter a question.";
    },
  });
}

/**
 * Prompt for the revenue period.
 *
 * @returns {Promise<string>}
 */
async function promptRevenuePeriod() {
  return select({
    message: "Choose a time period",
    choices: [
      { name: "This month", value: "this-month", description: "Recommended default" },
      { name: "Last 30 days", value: "last-30-days" },
      { name: "Last 7 days", value: "last-7-days" },
      { name: "Today", value: "today" },
      { name: "Previous month", value: "previous-month" },
      { name: "All time", value: "all-time" },
    ],
  });
}

/**
 * Prompt for the revenue scope.
 *
 * @returns {Promise<"all" | "customer">}
 */
async function promptRevenueScope() {
  return select({
    message: "Choose a scope",
    choices: [
      { name: "All customers", value: "all", description: "Recommended default" },
      { name: "Specific customer", value: "customer" },
    ],
  });
}

/**
 * Prompt for a customer search term.
 *
 * @returns {Promise<string>}
 */
async function promptCustomerSearch() {
  return input({
    message: "Customer email or name",
    validate(value) {
      return value.trim() ? true : "Enter an email or name.";
    },
  });
}

/**
 * Prompt for a customer from a result list.
 *
 * @param {Array<{ name: string, email: string, customerId: string }>} customers
 * @returns {Promise<Record<string, unknown>>}
 */
async function promptCustomerSelection(customers) {
  return select({
    message: "Select a customer",
    choices: customers.map((customer) => ({
      name: formatCustomerLabel(customer),
      value: customer,
    })),
  });
}

export {
  promptCustomerSearch,
  promptCustomerSelection,
  promptMainMenu,
  promptQuestion,
  promptRevenuePeriod,
  promptRevenueScope,
};
