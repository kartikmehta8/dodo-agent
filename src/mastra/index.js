import { Mastra } from "@mastra/core";
import { dodoPaymentsAgent } from "./core/agent.js";

export const mastra = new Mastra({
  agents: { dodoPaymentsAgent },
});
