import { promptQuestion } from "../prompts/ui.js";
import { runAgentQuestion } from "../runtime/agent-runtime.js";
import { createDateRangeFromDays, createDateRangeFromPreset } from "./date-ranges.js";
import { runPaymentListFlow, runSubscriptionSummaryFlow } from "./direct-flows.js";

/**
 * Detect direct subscription count questions that should skip the model.
 *
 * @param {string} question
 * @returns {{ status?: string, range: { createdAtGte?: string, createdAtLte?: string, label: string } } | null}
 */
function detectSubscriptionSummaryIntent(question) {
  if (
    !/\bsubscription|subscriptions\b/i.test(question) ||
    !/\b(total|count|number|how many)\b/i.test(question)
  ) {
    return null;
  }

  const lastDaysMatch = question.match(/\blast\s+(\d+)\s+days?\b/i);

  return {
    status: /\bactive\b/i.test(question) ? "active" : undefined,
    range: lastDaysMatch
      ? createDateRangeFromDays(Number(lastDaysMatch[1]))
      : createDateRangeFromPreset("all-time"),
  };
}

/**
 * Detect payment list questions that should be handled deterministically.
 *
 * @param {string} question
 * @returns {{ status: string, range: { createdAtGte?: string, createdAtLte?: string, label: string } } | null}
 */
function detectPaymentListIntent(question) {
  if (!/\bpayment|payments\b/i.test(question)) {
    return null;
  }

  if (!/\b(failed|succeeded|successful|cancelled|processing)\b/i.test(question)) {
    return null;
  }

  const lastDaysMatch = question.match(/\blast\s+(\d+)\s+days?\b/i);
  const status = /\bfailed\b/i.test(question)
    ? "failed"
    : /\b(succeeded|successful)\b/i.test(question)
      ? "succeeded"
      : /\bcancelled\b/i.test(question)
        ? "cancelled"
        : "processing";

  return {
    status,
    range: /all time/i.test(question)
      ? createDateRangeFromPreset("all-time")
      : lastDaysMatch
        ? createDateRangeFromDays(Number(lastDaysMatch[1]))
        : createDateRangeFromPreset("this-month"),
  };
}

/**
 * Run either a deterministic direct flow or the free-form agent.
 *
 * @param {{ role: string, content: string }[]} history
 * @param {string} [providedQuestion]
 * @returns {Promise<void>}
 */
async function runFreeformFlow(history, providedQuestion) {
  const question = providedQuestion ?? (await promptQuestion());
  const subscriptionIntent = detectSubscriptionSummaryIntent(question);
  const paymentIntent = detectPaymentListIntent(question);

  if (subscriptionIntent) {
    await runSubscriptionSummaryFlow(history, question, subscriptionIntent);
    return;
  }

  if (paymentIntent) {
    await runPaymentListFlow(history, question, paymentIntent);
    return;
  }

  const response = await runAgentQuestion([...history, { role: "user", content: question }]);
  const answer = response.text?.trim() || "No response returned.";
  console.log(`\n${answer}\n`);
  history.push({ role: "user", content: question });
  history.push({ role: "assistant", content: answer });
}

export { detectPaymentListIntent, detectSubscriptionSummaryIntent, runFreeformFlow };
