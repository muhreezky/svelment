import { describe, it, expect } from "vitest";
import { buildFormSchema, type FormSchema } from "./form-schema.ts";

function introspected(info: {
	entityName?: string;
	fields: Array<{
		name: string;
		type: string;
		required?: boolean;
		minLength?: number;
		maxLength?: number;
		email?: boolean;
		unique?: boolean;
		defaultValue?: string;
	}>;
}): ReturnType<typeof buildFormSchema> {
	const fields = info.fields.map((f) => ({
		name: f.name,
		type: f.type as any,
		required: f.required,
		minLength: f.minLength,
		maxLength: f.maxLength,
		email: f.email,
		unique: f.unique,
		defaultValue: f.defaultValue,
	}));
	return buildFormSchema({ key: info.entityName ?? "items", entityName: info.entityName, fields });
}

describe("buildFormSchema", () => {
	it("derives a schema from entity fields with validation messages", () => {
		const schema = introspected({
			entityName: "Task",
			fields: [
				{ name: "title", type: "string", required: true, minLength: 3, maxLength: 100 },
				{ name: "email", type: "string", required: true, email: true, unique: true },
				{ name: "completed", type: "boolean", required: false },
				{ name: "dueDate", type: "date", required: false },
			],
		});

		expect(schema.entityName).toBe("Task");
		expect(schema.fields).toHaveLength(4);

		const byName = Object.fromEntries(schema.fields.map((f) => [f.name, f]));

		expect(byName.title.inputType).toBe("text");
		expect(byName.title.required).toBe(true);
		expect(byName.title.messages).toContain("Title is required.");
		expect(byName.title.messages).toContain("Title must be at least 3 characters.");
		expect(byName.title.messages).toContain("Title must be at most 100 characters.");

		expect(byName.email.inputType).toBe("email");
		expect(byName.email.messages).toContain("Enter a valid email address.");
		expect(byName.email.messages).toContain("Email is already taken.");

		expect(byName.completed.inputType).toBe("checkbox");
		expect(byName.completed.required).toBe(false);

		expect(byName.dueDate.inputType).toBe("date");
	});

	it("excludes system id and timestamp fields", () => {
		const schema = introspected({
			entityName: "Task",
			fields: [
				{ name: "id", type: "string", required: true },
				{ name: "title", type: "string", required: true },
				{ name: "createdAt", type: "date", required: true },
				{ name: "updatedAt", type: "date", required: true },
			],
		});

		expect(schema.fields).toHaveLength(1);
		expect(schema.fields[0].name).toBe("title");
	});

	it("produces empty schema when no editable fields exist", () => {
		const schema = introspected({
			entityName: "Task",
			fields: [
				{ name: "id", type: "string", required: true },
				{ name: "createdAt", type: "date", required: true },
			],
		});

		expect(schema.fields).toEqual([]);
		expect(schema.entityName).toBe("Task");
	});

	it("falls back to entity key when entityName is absent", () => {
		const schema = introspected({
			fields: [{ name: "title", type: "string" }],
		});

		expect(schema.entityName).toBe("items");
	});
});
