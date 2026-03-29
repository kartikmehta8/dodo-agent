const RESET = "\u001b[0m";
const BOLD = "\u001b[1m";
const CYAN = "\u001b[36m";
const DIM = "\u001b[2m";

/**
 * Print the CLI welcome banner and subtitle.
 *
 * @returns {void}
 */
function printBanner() {
  const art = [
    "  ____            __        ",
    " / __ \\____  ____/ /___     ",
    "/ / / / __ \\/ __  / __ \\ ",
    "/ /_/ / /_/ / /_/ / /_/ /   ",
    "\\____/\\____/\\__,_/\\____/ ",
  ].join("\n");

  console.log(`${BOLD}${CYAN}${art}${RESET}`);
  console.log(`${BOLD}Welcome to Dodo Payments CLI${RESET}`);
  console.log(`${DIM}Guided billing insights with a focused Mastra agent.${RESET}\n`);
}

export { printBanner };
