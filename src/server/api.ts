import { remultApi } from "remult/remult-sveltekit";
import { createKnexDataProvider } from "remult/remult-knex";
import {
  MYSQL_HOST,
  MYSQL_DATABASE,
  MYSQL_USER,
  MYSQL_PASSWORD,
  MYSQL_PORT,
  ROLES_SUPER_ADMIN_EMAILS,
} from "$app/env/private";
import { building } from "$app/env";
import { auth } from "../modules/auth/server/index";
import { Task } from "#shared/entities/Task.js";

export const api = remultApi({
  dataProvider: building
    ? undefined
    : createKnexDataProvider({
        client: "mysql2",
        connection: {
          host: MYSQL_HOST,
          database: MYSQL_DATABASE,
          user: MYSQL_USER,
          password: MYSQL_PASSWORD,
          port: MYSQL_PORT ? Number(MYSQL_PORT) : undefined,
        },
      }),
  modules: [
    auth({
      ROLES_SUPER_ADMIN_EMAILS: ROLES_SUPER_ADMIN_EMAILS,
    }),
  ],
  entities: [Task],
});
