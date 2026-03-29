import { mastra } from "../../mastra/index.js";
import { summarizeToolOutput } from "../display/index.js";
import { createSpinner } from "../display/spinner.js";

const agent = mastra.getAgentById("dodo-payments-agent");

/**
 * Normalize tool names for status output.
 *
 * @param {unknown} toolName
 * @returns {string}
 */
function formatToolName(toolName) {
  return String(toolName || "data tool");
}

/**
 * Extract a tool name from a Mastra tool call/result shape.
 *
 * @param {Record<string, unknown>} toolLike
 * @returns {string | null}
 */
function extractToolName(toolLike) {
  return (
    toolLike?.toolName ?? toolLike?.tool?.toolName ?? toolLike?.tool?.id ?? toolLike?.name ?? null
  );
}

/**
 * Turn a step result into human-readable status messages.
 *
 * @param {Record<string, unknown>} stepResult
 * @param {number} index
 * @returns {{ status: string, results: string[] }}
 */
function summarizeAgentStep(stepResult, index) {
  const toolCalls = Array.isArray(stepResult?.toolCalls) ? stepResult.toolCalls : [];
  const toolResults = Array.isArray(stepResult?.toolResults) ? stepResult.toolResults : [];

  if (toolCalls.length === 0) {
    return { status: `Step ${index}: reviewing results`, results: [] };
  }

  return {
    status: `Step ${index}: calling ${toolCalls.map((toolCall) => formatToolName(extractToolName(toolCall))).join(", ")}`,
    results: toolResults.map(
      (toolResult) =>
        `${formatToolName(extractToolName(toolResult))} complete. ${summarizeToolOutput(toolResult?.result)}`
    ),
  };
}

/**
 * Print a durable status line.
 *
 * @param {string} message
 * @returns {void}
 */
function printStatus(message) {
  console.log(`• ${message}`);
}

/**
 * Run a free-form agent request with spinner updates.
 *
 * @param {Array<{ role: string, content: string }>} messages
 * @returns {Promise<Record<string, unknown>>}
 */
async function runAgentQuestion(messages) {
  const spinner = createSpinner("Analyzing request");
  let stepCounter = 0;
  spinner.start();

  try {
    const response = await agent.generate(messages, {
      maxSteps: 10,
      onStepFinish: async (stepResult) => {
        stepCounter += 1;
        const summary = summarizeAgentStep(stepResult, stepCounter);
        spinner.update(summary.status);
        summary.results.forEach((message) => spinner.log(message));
      },
    });

    if (Array.isArray(response?.toolCalls) && response.toolCalls.length > 0) {
      spinner.succeed(
        `Answer ready after ${response.toolCalls.length} tool call${response.toolCalls.length === 1 ? "" : "s"}`
      );
    } else {
      spinner.succeed("Answer ready");
    }

    return response;
  } catch (error) {
    spinner.fail("Request failed");
    throw error;
  }
}

/**
 * Execute a tool with a consistent spinner wrapper.
 *
 * @param {{ id: string, execute: (inputData: Record<string, unknown>, context: Record<string, unknown>) => Promise<Record<string, unknown>> }} tool
 * @param {Record<string, unknown>} inputData
 * @param {string} description
 * @returns {Promise<Record<string, unknown>>}
 */
async function runTool(tool, inputData, description) {
  const spinner = createSpinner(description);
  spinner.start();

  try {
    const result = await tool.execute(inputData, {});
    spinner.succeed(`${tool.id} complete`);
    printStatus(summarizeToolOutput(result));
    return result;
  } catch (error) {
    spinner.fail(`${tool.id} failed`);
    throw error;
  }
}

/**
 * Ensure required environment variables are present.
 *
 * @returns {void}
 */
function ensureEnvironment() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "Missing OPENAI_API_KEY. Copy .env.example to .env and add your OpenAI API key."
    );
  }
}

export { ensureEnvironment, printStatus, runAgentQuestion, runTool };
