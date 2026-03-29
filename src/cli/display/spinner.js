import { stdout } from "node:process";

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

/**
 * Create a single-line spinner controller for terminal work.
 *
 * @param {string} initialText
 * @returns {{
 *   start: () => void,
 *   update: (nextText: string) => void,
 *   log: (message: string) => void,
 *   succeed: (nextText?: string) => void,
 *   fail: (nextText?: string) => void
 * }}
 */
function createSpinner(initialText) {
  let frameIndex = 0;
  let timer = null;
  let text = initialText;

  /**
   * Draw the current spinner frame.
   *
   * @param {string} [prefix]
   * @returns {void}
   */
  const render = (prefix = FRAMES[frameIndex]) => {
    if (!stdout.isTTY) {
      return;
    }

    stdout.write(`\r${prefix} ${text}`);
  };

  /**
   * Clear the active terminal line.
   *
   * @returns {void}
   */
  const clearLine = () => {
    if (stdout.isTTY) {
      stdout.write("\r\u001b[2K");
    }
  };

  return {
    start() {
      if (!stdout.isTTY) {
        console.log(text);
        return;
      }

      render();
      timer = setInterval(() => {
        frameIndex = (frameIndex + 1) % FRAMES.length;
        render();
      }, 80);
    },
    update(nextText) {
      text = nextText;
      render();
    },
    log(message) {
      clearLine();
      console.log(`• ${message}`);
      render();
    },
    succeed(nextText = text) {
      text = nextText;
      if (timer) clearInterval(timer);
      timer = null;
      clearLine();
      stdout.write(`✔ ${text}\n`);
    },
    fail(nextText = text) {
      text = nextText;
      if (timer) clearInterval(timer);
      timer = null;
      clearLine();
      stdout.write(`✖ ${text}\n`);
    },
  };
}

export { createSpinner };
