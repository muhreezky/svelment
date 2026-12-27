/**
 * Build a form schema from introspected Remult entity fields.
 *
 * Each field carries its Remult validators plus a human-readable
 * validation message, so generated CRUD forms can render inputs with
 * inline Remult validation messages without hand-writing them.
 */
import { type EntityInfo, type FieldInfo } from "./introspect.ts";

export interface FormField {
	name: string;
	label: string;
	type: FieldInfo["type"];
	inputType: "text" | "email" | "number" | "date" | "checkbox";
	required: boolean;
	minLength?: number;
	maxLength?: number;
	email: boolean;
	unique: boolean;
	validators: string[];
	messages: string[];
}

export interface FormSchema {
	entityName: string;
	fields: FormField[];
}

/** Validation message derived from a single Remult validator. */
function validatorMessage(f: FieldInfo, validator: string): string {
	switch (validator) {
		case "required":
			return `${label(f.name)} is required.`;
		case "email":
			return `Enter a valid email address.`;
		case "unique":
			return `${label(f.name)} is already taken.`;
		case "minLength":
			return `${label(f.name)} must be at least ${f.minLength} characters.`;
		case "maxLength":
			return `${label(f.name)} must be at most ${f.maxLength} characters.`;
		default:
			return `${label(f.name)} is invalid.`;
	}
}

/** List of validator names active on a field, in display order. */
function fieldValidators(f: FieldInfo): string[] {
	const validators: string[] = [];
	if (f.required) validators.push("required");
	if (f.email) validators.push("email");
	if (f.unique) validators.push("unique");
	if (f.minLength !== undefined) validators.push("minLength");
	if (f.maxLength !== undefined) validators.push("maxLength");
	return validators;
}

/** Human-readable label from a field name. */
function label(name: string): string {
	return name
		.replace(/([A-Z])/g, " $1")
		.replace(/^./, (c) => c.toUpperCase())
		.trim();
}

function inputType(f: FieldInfo): FormField["inputType"] {
	if (f.type === "boolean") return "checkbox";
	if (f.type === "date") return "date";
	if (f.type === "number") return "number";
	return f.email ? "email" : "text";
}

/** Fields editable in a form (excludes system id/timestamp fields). */
function editableFields(fields: FieldInfo[]): FieldInfo[] {
	return fields.filter(
		(f) =>
			f.name !== "id" &&
			f.name !== "createdAt" &&
			f.name !== "updatedAt" &&
			!f.name.endsWith("At"),
	);
}

/** Convert introspected entity fields into a form schema. */
export function buildFormSchema(info: EntityInfo): FormSchema {
	const fields = editableFields(info.fields).map((f) => {
		const validators = fieldValidators(f);
		return {
			name: f.name,
			label: label(f.name),
			type: f.type,
			inputType: inputType(f),
			required: f.required === true,
			minLength: f.minLength,
			maxLength: f.maxLength,
			email: f.email === true,
			unique: f.unique === true,
			validators,
			messages: validators.map((v) => validatorMessage(f, v)),
		};
	});

	return { entityName: info.entityName ?? info.key, fields };
}
