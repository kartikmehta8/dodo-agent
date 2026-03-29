import { printBanner } from "../display/banner.js";
import { runCustomerOverviewFlow, runFreeformFlow, runRevenueFlow } from "../flows/index.js";
import { promptMainMenu } from "../prompts/ui.js";
import { ensureEnvironment } from "../runtime/agent-runtime.js";

/**
 * Start the interactive CLI loop.
 *
 * @returns {Promise<void>}
 */
async function startCli() {
  const history = [];

  printBanner();

  while (true) {
    const action = await promptMainMenu();

    if (action === "exit") {
      break;
    }

    if (action === "revenue") {
      await runRevenueFlow(history);
      continue;
    }

    if (action === "customer") {
      await runCustomerOverviewFlow(history);
      continue;
    }

    await runFreeformFlow(history);
  }
}

/**
 * Run the CLI in interactive or one-shot mode.
 *
 * @param {string[]} args
 * @returns {Promise<void>}
 */
async function runCli(args) {
  ensureEnvironment();

  if (args.length > 0) {
    await runFreeformFlow([], args.join(" "));
    return;
  }

  await startCli();
}

export { runCli };
