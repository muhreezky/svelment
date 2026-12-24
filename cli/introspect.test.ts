import { describe, it, expect } from "vitest";
import { introspectEntity } from "./introspect";

describe("introspectEntity", () => {
  it("extracts entity key and fields from a Remult entity source", () => {
    const source = `
import { Entity, Fields } from "remult";

@Entity<User>("users", {
  allowApiCrud: true,
})
export class User {
  @Fields.string({ required: true })
  id = "";

  @Fields.string({ required: true, minLength: 8, maxLength: 40 })
  name = "";

  @Fields.number({ required: true })
  age = 0;

  @Fields.boolean({ required: true, defaultValue: () => false })
  active = false;

  @Fields.date({ required: false })
  createdAt = new Date();
}
`;

    const result = introspectEntity(source);

    expect(result.key).toBe("users");
    expect(result.fields).toHaveLength(5);

    const byName = Object.fromEntries(result.fields.map((f) => [f.name, f]));

    expect(byName.id.type).toBe("string");
    expect(byName.id.required).toBe(true);

    expect(byName.name.type).toBe("string");
    expect(byName.name.minLength).toBe(8);
    expect(byName.name.maxLength).toBe(40);

    expect(byName.age.type).toBe("number");
    expect(byName.age.required).toBe(true);

    expect(byName.active.type).toBe("boolean");
    expect(byName.active.defaultValue).toBeDefined();

    expect(byName.createdAt.type).toBe("date");
    expect(byName.createdAt.required).toBe(false);
  });

  it("returns empty fields when no fields are present", () => {
    const source = `
@Entity<User>("users", {})
export class User {}
`;
    const result = introspectEntity(source);
    expect(result.fields).toEqual([]);
  });
});
