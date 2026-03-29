# Dodo Payments CLI Agent

This project is a Mastra-powered CLI for querying Dodo Payments data from the terminal. It is designed for non-technical operators who want guided billing insights, customer lookups, payment tables, subscription counts, payout visibility, and usage-event access without needing internal platform IDs.

## Product Features

- Guided CLI built with Inquirer.js
- Bold welcome banner and same-line loader for a polished terminal experience
- Deterministic flows for revenue, customer overview, subscription counts, and payment status queries
- Table rendering for tabular outputs in the terminal
- Free-form agent mode for broader Dodo Payments questions
- Filesystem CRUD tools for local storage operations
- JSON and CSV export tools for saving agent results
- Direct Mastra tools for customers, payments, subscriptions, payouts, and usage events
- ESLint and Prettier configured for local development

## Structure

```text
src/
  cli.js
  cli/
    app/
      start-cli.js
    banner.js
    customer-selection.js
    date-ranges.js
    direct-flows.js
    display/
      banner.js
      common-formatters.js
      customer-formatters.js
      index.js
      list-formatters.js
      spinner.js
      summary-formatters.js
      table.js
    flows.js
    flows/
      customer-selection.js
      date-ranges.js
      direct-flows.js
      freeform.js
      index.js
    formatters.js
    freeform.js
    list-formatters.js
    prompts/
      ui.js
    runtime.js
    runtime/
      agent-runtime.js
    spinner.js
    table.js
    ui.js
  mastra/
    agent.js
    core/
      agent.js
      client.js
      index.js
    dodo-client.js
    index.js
    tools/
      common.js
      customers.js
      events.js
      filesystem-common.js
      filesystem-crud.js
      filesystem-export.js
      index.js
      payments.js
      payouts.js
      schemas.js
      serializers.js
      subscriptions.js
```

## Setup

Node requirement:

```bash
node >= 22.13.0
```

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env
```

3. Add the required environment variables:

```bash
OPENAI_API_KEY=...
MASTRA_MODEL=openai/gpt-4o-mini
DODO_PAYMENTS_API_KEY=...
DODO_PAYMENTS_ENVIRONMENT=test
```

Optional:

```bash
# DODO_PAYMENTS_BASE_URL=https://test.dodopayments.com
# FILESYSTEM_ROOT=storage
```

## Run

Interactive CLI:

```bash
npm run chat
```

One-shot question:

```bash
npm run chat -- "Show me recent successful payments"
```

Mastra dev server:

```bash
npm run dev
```

## Example Questions

```text
Tell me the current revenue we have collected
Tell me the details of all failed payments, all time
Tell me the total number of users who purchased subscriptions in the last 60 days
Find customer me@example.com
Show me this customer's full overview
Show recent payouts
Show usage events for a customer this week
Save the latest payment table to storage/payments.json
Export failed payments to storage/failed-payments.csv
List files in the storage folder
Read storage/failed-payments.csv
```

## Guided Terminal Behavior

- Revenue questions trigger a guided period and scope flow.
- Customer overview questions use customer search and a selection menu.
- Subscription count questions can be routed directly to a deterministic summary flow.
- Payment status list questions can be routed directly to a deterministic payments flow.
- Arrow keys and Enter are used to navigate selection menus.
- Active work is shown with a single-line loader and clean status messages.
- Filesystem tool requests are restricted to the configured storage directory.

## Tool Coverage

- Customer search and customer overview
- Payment listing and revenue summaries
- Subscription listing and subscription summaries
- Payout listing
- Usage event listing
- Filesystem create, read, update, delete, list, and export

## Development

Lint:

```bash
npm run lint
npm run lint:fix
```

Format:

```bash
npm run format
npm run format:check
```

## Notes

- `src/cli/` is grouped by operation: `app`, `display`, `flows`, `prompts`, and `runtime`.
- `src/mastra/core/` contains the shared Mastra runtime, agent setup, and Dodo API client.
- `src/mastra/tools/` contains the Dodo Payments and filesystem tool modules.
- Flat files like `src/cli/runtime.js` and `src/mastra/agent.js` remain as compatibility exports.
- The default model is `openai/gpt-4o-mini`.
- You can change the model in `.env` by setting `MASTRA_MODEL` to any Mastra-supported provider/model string.
- Revenue totals are computed from Dodo Payments `payments` data and returned in raw API minor units grouped by currency.
- Filesystem reads and writes are restricted to `FILESYSTEM_ROOT`, which defaults to `storage/`.
- Mastra currently warns on Node 20 in this environment, so upgrading to Node 22.13+ is the safe setup.
