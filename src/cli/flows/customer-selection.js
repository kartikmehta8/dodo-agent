import { searchCustomersTool } from "../../mastra/tools/index.js";
import { promptCustomerSearch, promptCustomerSelection } from "../prompts/ui.js";
import { printStatus, runTool } from "../runtime/agent-runtime.js";

/**
 * Search for a customer and return the selected match.
 *
 * @returns {Promise<Record<string, unknown> | null>}
 */
async function selectCustomer() {
  const searchTerm = (await promptCustomerSearch()).trim();
  const inputData = searchTerm.includes("@")
    ? { email: searchTerm, pageSize: 10, pageNumber: 0 }
    : { name: searchTerm, pageSize: 10, pageNumber: 0 };
  const searchResult = await runTool(searchCustomersTool, inputData, "Searching customers");

  if (searchResult.error) {
    throw new Error(searchResult.error);
  }

  if (searchResult.items.length === 0) {
    printStatus("No matching customers were found.");
    return null;
  }

  if (searchResult.items.length === 1) {
    printStatus("One customer matched. Selecting it automatically.");
    return searchResult.items[0];
  }

  return promptCustomerSelection(searchResult.items);
}

export { selectCustomer };
