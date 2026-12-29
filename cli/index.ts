#!/usr/bin/env node
import { scaffold } from "./scaffold.ts";
import { addUser } from "./add-user.ts";

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  if (command === "scaffold") {
    const entityName = args[1];
    if (!entityName) {
      console.error("Usage: svelment scaffold <EntityName>");
      process.exit(1);
    }
    await scaffold({ entityName });
    return;
  }

  if (command === "add-user") {
    const email = args[1];
    const password = args[2];
    const role = args[3];
    if (!email || !password) {
      console.error("Usage: svelment add-user <email> <password> [role]");
      process.exit(1);
    }
    await addUser({ email, password, role });
    return;
  }

  if (command === "--help" || command === "-h" || !command) {
    console.log(`
Usage: svelment <command>

Commands:
  scaffold <EntityName>  Generate CRUD admin pages from a Remult entity
  add-user <email> <password> [role]  Add a user (registration disabled by default)

Examples:
  svelment scaffold Task
  svelment add-user alice@example.com secret123 admin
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
