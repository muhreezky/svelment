/** Print the CLI help message. */
export function help(): void {
  console.log(`
Usage: svelment <command>

Commands:
  scaffold <EntityName>  Generate CRUD admin pages from a Remult entity
  add-user <email> <password> [role]  Add a user (registration disabled by default)
  help                   Show this help message

Examples:
  svelment scaffold Task
  svelment add-user alice@example.com secret123 admin
`);
}
