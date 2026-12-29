import { createKnexDataProvider } from "remult/remult-knex";
import { remult } from "remult";
import { hashPassword } from "@better-auth/utils/password";
import { User, Account } from "../src/modules/auth/authEntities.ts";

const MYSQL_HOST = process.env.MYSQL_HOST ?? "127.0.0.1";
const MYSQL_DATABASE = process.env.MYSQL_DATABASE ?? "svelment_dev";
const MYSQL_USER = process.env.MYSQL_USER ?? "root";
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD ?? "";
const MYSQL_PORT = process.env.MYSQL_PORT ? Number(process.env.MYSQL_PORT) : 3306;

export interface AddUserOptions {
    email: string;
    password: string;
    role?: string;
}

export async function addUser(options: AddUserOptions): Promise<void> {
    const { email, password, role } = options;
    const provider = createKnexDataProvider({
        client: "mysql2",
        connection: {
            host: MYSQL_HOST,
            database: MYSQL_DATABASE,
            user: MYSQL_USER,
            password: MYSQL_PASSWORD,
            port: MYSQL_PORT,
        },
    });

    const id = crypto.randomUUID();

    const userRepo = remult.repo(User, provider);
    const user = new User();
    user.id = id;
    user.name = email.split("@")[0];
    user.email = email;
    user.permissions = role ? [role] : [];
    user.isDisabled = false;
    await userRepo.insert(user);

    const hashed = await hashPassword(password);

    const accountRepo = remult.repo(Account, provider);
    const account = new Account();
    account.id = crypto.randomUUID();
    account.accountId = id;
    account.providerId = "credential";
    account.userId = id;
    account.password = hashed;
    await accountRepo.insert(account);

    console.log(`Added user ${email} (id: ${id}) with role ${role ?? "-"}`);
}
