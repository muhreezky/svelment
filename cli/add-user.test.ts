import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const insertCalls: Array<{ entity: string; data: Record<string, unknown> }> = [];

vi.mock("remult", async (importOriginal) => {
	const actual = await importOriginal<typeof import("remult")>();
	return {
		...actual,
		remult: {
			...actual.remult,
			repo: vi.fn((entity: unknown) => {
				const name = (entity as { name?: string })?.name ?? "Unknown";
				return {
					insert: async (data: Record<string, unknown>) => {
						insertCalls.push({ entity: name, data });
					},
				};
			}),
		},
	};
});

vi.mock("@better-auth/utils/password", () => ({
	hashPassword: vi.fn(async (password: string) => `hashed:${password}`),
}));

vi.mock("remult/remult-knex", () => ({
	createKnexDataProvider: vi.fn(() => ({})),
}));

import { addUser } from "./add-user.ts";
import { hashPassword } from "@better-auth/utils/password";
import { remult } from "remult";

describe("addUser", () => {
	beforeEach(() => {
		insertCalls.length = 0;
		vi.resetAllMocks();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("inserts a User and an Account with a hashed password", async () => {
		vi.mocked(hashPassword).mockResolvedValue("hashed:secret123");

		await addUser({ email: "alice@example.com", password: "secret123", role: "admin" });

		expect(remult.repo).toHaveBeenCalledTimes(2);
		expect(vi.mocked(hashPassword)).toHaveBeenCalledWith("secret123");

		const userInsert = insertCalls.find((c) => c.entity === "User");
		const accountInsert = insertCalls.find((c) => c.entity === "Account");

		expect(userInsert).toBeDefined();
		expect(userInsert!.data.email).toBe("alice@example.com");
		expect(userInsert!.data.permissions).toEqual(["admin"]);
		expect(userInsert!.data.isDisabled).toBe(false);
		expect(typeof userInsert!.data.id).toBe("string");

		expect(accountInsert).toBeDefined();
		expect(accountInsert!.data.providerId).toBe("credential");
		expect(accountInsert!.data.userId).toBe(userInsert!.data.id);
		expect(accountInsert!.data.password).toBe("hashed:secret123");
	});

	it("defaults permissions to empty when no role is given", async () => {
		vi.mocked(hashPassword).mockResolvedValue("hashed:pw");

		await addUser({ email: "bob@example.com", password: "pw" });

		const userInsert = insertCalls.find((c) => c.entity === "User");
		expect(userInsert!.data.permissions).toEqual([]);
	});
});
