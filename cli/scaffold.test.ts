import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { scaffold } from "./scaffold.ts";
import fs from "fs";
import path from "path";
import os from "os";

const tmpRoot = path.join(os.tmpdir(), "svelment-test-XXXXXX");
let origCwd: string;
let tmpDir: string;

function writeTaskEntity(dir: string) {
  const moduleDir = path.join(dir, "src", "modules", "crud");
  fs.mkdirSync(moduleDir, { recursive: true });
  fs.writeFileSync(
    path.join(moduleDir, "Task.ts"),
    [
      `import { Entity, Fields } from "remult";`,
      ``,
      `@Entity<Task>("tasks", { allowApiCrud: true, allowApiRead: true })`,
      `export class Task {`,
      `  @Fields.string({ required: true })`,
      `  id = "";`,
      `  @Fields.string({ required: true, minLength: 1, maxLength: 100 })`,
      `  title = "";`,
      `  @Fields.string({ required: false })`,
      `  description = "";`,
      `  @Fields.boolean({ required: true, defaultValue: () => false })`,
      `  completed = false;`,
      `}`,
    ].join("\n"),
  );
}

describe("scaffold", () => {
  beforeEach(() => {
    origCwd = process.cwd();
    tmpDir = fs.mkdtempSync(tmpRoot);
    fs.mkdirSync(path.join(tmpDir, "src", "routes", "admin"), {
      recursive: true,
    });
    writeTaskEntity(tmpDir);
    process.chdir(tmpDir);
  });

  afterEach(() => {
    process.chdir(origCwd);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("generates CRUD route files", async () => {
    await scaffold({ entityPath: "src/modules/crud/Task.ts", entityName: "Task" });

    const base = path.join(tmpDir, "src", "routes", "admin", "task");
    expect(fs.existsSync(path.join(base, "+page.server.ts"))).toBe(true);
    expect(fs.existsSync(path.join(base, "+page.svelte"))).toBe(true);
    expect(fs.existsSync(path.join(base, "new", "+page.server.ts"))).toBe(true);
    expect(fs.existsSync(path.join(base, "new", "+page.svelte"))).toBe(true);
    expect(fs.existsSync(path.join(base, "[id]", "+page.server.ts"))).toBe(true);
    expect(fs.existsSync(path.join(base, "[id]", "+page.svelte"))).toBe(true);
  });

  it("imports the entity with the correct relative path", async () => {
    await scaffold({ entityPath: "src/modules/crud/Task.ts", entityName: "Task" });

    const server = fs.readFileSync(
      path.join(tmpDir, "src", "routes", "admin", "task", "+page.server.ts"),
      "utf8",
    );
    expect(server).toContain("import { Task } from \"../../../modules/crud/Task\";");
  });

  it("generates form inputs for each editable field", async () => {
    await scaffold({ entityPath: "src/modules/crud/Task.ts", entityName: "Task" });

    const form = fs.readFileSync(
      path.join(tmpDir, "src", "routes", "admin", "task", "new", "+page.svelte"),
      "utf8",
    );
    expect(form).toContain('bind:value={item.title}');
    expect(form).toContain('bind:value={item.description}');
    expect(form).toContain('bind:checked={item.completed}');
    // id and timestamps are excluded from the form
    expect(form).not.toContain('item.id');
    expect(form).not.toContain('createdAt');
  });

  it("excludes id from the list table", async () => {
    await scaffold({ entityPath: "src/modules/crud/Task.ts", entityName: "Task" });

    const page = fs.readFileSync(
      path.join(tmpDir, "src", "routes", "admin", "task", "+page.svelte"),
      "utf8",
    );
    expect(page).toContain("{item.title}");
    // id is excluded from the data columns (only appears in the action link)
    expect(page).not.toContain("<td>{item.id}</td>");
  });
});
