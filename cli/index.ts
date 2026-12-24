#!/usr/bin/env node
import { scaffold } from "./scaffold.ts";

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  if (command === "scaffold") {
    const entityPath = args[1];
    const entityName = args[2];
    if (!entityPath || !entityName) {
      console.error(
        "Usage: svelment scaffold <entity-path> <EntityName>",
      );
      process.exit(1);
    }
    await scaffold({ entityPath, entityName });
    return;
  }

  if (command === "--help" || command === "-h" || !command) {
    console.log(`
Usage: svelment <command>

Commands:
  scaffold <entity-path> <EntityName>  Generate CRUD admin pages from a Remult entity

Examples:
  svelment scaffold src/modules/auth/authEntities.ts User
`);
    return;
  }

  console.error(`Unknown command: ${command}`);
  process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
