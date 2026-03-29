import { Mastra } from "@mastra/core";
import { dodoPaymentsAgent } from "./agent.js";

/**
 * Create the shared Mastra runtime instance.
 *
 * @returns {Mastra}
 */
function createMastra() {
  return new Mastra({
    agents: { dodoPaymentsAgent },
  });
}

const mastra = createMastra();

export { createMastra, mastra };
