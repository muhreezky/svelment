import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
  MYSQL_HOST: { description: "Database connection information" },
  MYSQL_DATABASE: {},
  MYSQL_USER: {},
  MYSQL_PASSWORD: {},
  MYSQL_PORT: {},
  BETTER_AUTH_SECRET: { description: "Secret key for authentication. (You can use Online UUID generator: https://www.uuidgenerator.net)" },
  ORIGIN: { description: "Public URL of your app, used as better-auth base URL." },
  ROLES_SUPER_ADMIN_EMAILS: { description: "List of emails that get all roles. (comma separated)", schema: (value) => value },
  AUTH_REGISTER_ENABLED: { description: "Enable public user registration (disabled by default).", schema: (value) => value === "true" },
});
