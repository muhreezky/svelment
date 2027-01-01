import { scaffold } from "./scaffold/index.ts";
import { addUser } from "./add-user.ts";
import { help } from "./help.ts";

/** Registry of CLI commands. Each entry maps a command name to its handler function. */
export const commands = {
  scaffold,
  "add-user": addUser,
  help,
} as const;

export type CommandName = keyof typeof commands;
