import "dotenv/config";
import { runCli } from "./cli/app/start-cli.js";

const args = process.argv.slice(2);

try {
  await runCli(args);
} catch (error) {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nSession closed.");
  } else {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
