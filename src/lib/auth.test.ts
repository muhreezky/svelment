import { describe, it, expect } from "vitest";
import { hasRole } from "#lib/auth";

describe("hasRole", () => {
	it("returns true when user has one of the allowed roles", () => {
		expect(hasRole({ roles: ["super-admin"] }, ["super-admin", "editor"])).toBe(true);
		expect(hasRole({ roles: ["editor"] }, ["super-admin", "editor"])).toBe(true);
	});

	it("returns false when user has none of the allowed roles", () => {
		expect(hasRole({ roles: ["viewer"] }, ["super-admin", "editor"])).toBe(false);
	});

	it("returns false when user is undefined", () => {
		expect(hasRole(undefined, ["super-admin", "editor"])).toBe(false);
	});

	it("returns false when user has no roles", () => {
		expect(hasRole({}, ["super-admin", "editor"])).toBe(false);
		expect(hasRole({ roles: [] }, ["super-admin", "editor"])).toBe(false);
	});
});
