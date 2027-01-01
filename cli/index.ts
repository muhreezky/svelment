#!/usr/bin/env node
import { commands } from "./commands/index.ts";

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  const handler = commands[command as keyof typeof commands];

  if (!handler) {
    if (command === "--help" || command === "-h" || !command) {
      commands.help();
      return;
    }
    console.error(`Unknown command: ${command}`);
    commands.help();
    process.exit(1);
    return;
  }

  try {
    await handler(args.slice(1));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

main();
