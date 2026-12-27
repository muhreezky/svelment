import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { scaffold } from "./scaffold.ts";
import fs from "fs";
import path from "path";
import os from "os";

const tmpRoot = path.join(os.tmpdir(), "svelment-test-XXXXXX");
let origCwd: string;
let tmpDir: string;

describe("scaffold", () => {
  beforeEach(() => {
    origCwd = process.cwd();
    tmpDir = fs.mkdtempSync(tmpRoot);
    fs.mkdirSync(path.join(tmpDir, "src", "routes", "admin"), {
      recursive: true,
    });
    process.chdir(tmpDir);
  });

  afterEach(() => {
    process.chdir(origCwd);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("creates the entity file under src/shared/entities by default", async () => {
    await scaffold({ entityName: "Task" });

    const entityFile = path.join(
      tmpDir,
      "src",
      "shared",
      "entities",
      "Task.ts",
    );
    expect(fs.existsSync(entityFile)).toBe(true);
    const content = fs.readFileSync(entityFile, "utf8");
    expect(content).toContain("@Entity<Task>");
    expect(content).toContain("export class Task");
  });

  it("generates CRUD route files under the (panel) route group", async () => {
    await scaffold({ entityName: "Task" });

    const base = path.join(tmpDir, "src", "routes", "(panel)", "admin", "task");
    expect(fs.existsSync(path.join(base, "+page.server.ts"))).toBe(true);
    expect(fs.existsSync(path.join(base, "+page.svelte"))).toBe(true);
    expect(fs.existsSync(path.join(base, "new", "+page.server.ts"))).toBe(true);
    expect(fs.existsSync(path.join(base, "new", "+page.svelte"))).toBe(true);
    expect(fs.existsSync(path.join(base, "[id]", "+page.server.ts"))).toBe(
      true,
    );
    expect(fs.existsSync(path.join(base, "[id]", "+page.svelte"))).toBe(true);
  });

  it("imports the entity with the correct relative path", async () => {
    await scaffold({ entityName: "Task" });

    const server = fs.readFileSync(
      path.join(
        tmpDir,
        "src",
        "routes",
        "(panel)",
        "admin",
        "task",
        "+page.server.ts",
      ),
      "utf8",
    );
    expect(server).toContain(
      'import { Task } from "../../../../shared/entities/Task";',
    );
  });

  it("uses CrudForm component for the form page", async () => {
    await scaffold({ entityName: "Task" });

    const form = fs.readFileSync(
      path.join(
        tmpDir,
        "src",
        "routes",
        "(panel)",
        "admin",
        "task",
        "new",
        "+page.svelte",
      ),
      "utf8",
    );
    expect(form).toContain("import { CrudForm");
    expect(form).toContain("crud-form");
    expect(form).toContain("<CrudForm");
    expect(form).toContain('action="Create"');
    expect(form).toContain('entityName="Task"');
    expect(form).toContain('resource="task"');
    // id and timestamps are excluded from the form fields
    expect(form).not.toContain("name: 'id'");
    expect(form).not.toContain("createdAt");
  });

  it("renders schema-driven fields with Remult validation messages", async () => {
    // Pre-create a Task entity with validators so the schema derives messages.
    fs.mkdirSync(path.join(tmpDir, "src", "shared", "entities"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(tmpDir, "src", "shared", "entities", "Task.ts"),
      `import { Entity, Fields } from "remult";

@Entity<Task>("tasks", { allowApiCrud: true })
export class Task {
  @Fields.string({ required: true, minLength: 1, maxLength: 100 })
  title = "";

  @Fields.string({ required: false })
  description = "";

  @Fields.boolean({ required: true, defaultValue: () => false })
  completed = false;
}
`,
    );

    await scaffold({ entityName: "Task" });

    const form = fs.readFileSync(
      path.join(
        tmpDir,
        "src",
        "routes",
        "(panel)",
        "admin",
        "task",
        "new",
        "+page.svelte",
      ),
      "utf8",
    );
    // schema-derived fields include label, inputType, messages
    expect(form).toContain('"label":');
    expect(form).toContain('"inputType":');
    expect(form).toContain('"messages":');
    // title is required with minLength/maxLength -> validation messages present
    expect(form).toContain("Title is required.");
    expect(form).toContain("Title must be at least 1 characters.");
    expect(form).toContain("Title must be at most 100 characters.");
    // completed is boolean -> checkbox inputType
    expect(form).toContain('"inputType": "checkbox"');
    // description is optional -> no "required" message
    expect(form).not.toContain("Description is required.");
  });

  it("uses CrudList component for the list page", async () => {
    await scaffold({ entityName: "Task" });

    const page = fs.readFileSync(
      path.join(
        tmpDir,
        "src",
        "routes",
        "(panel)",
        "admin",
        "task",
        "+page.svelte",
      ),
      "utf8",
    );
    expect(page).toContain("import { CrudList");
    expect(page).toContain("crud-list");
    expect(page).toContain("<CrudList");
    expect(page).toContain('entityName="Task"');
    expect(page).toContain('resource="task"');
    // id is excluded from the list columns
    expect(page).not.toContain("key: 'id'");
  });

  it("registers the entity in src/server/api.ts", async () => {
    fs.mkdirSync(path.join(tmpDir, "src", "server"), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, "src", "server", "api.ts"),
      `import { remultApi } from "remult/remult-sveltekit";
export const api = remultApi({
  dataProvider: undefined,
  modules: [],
  entities: []
});
`,
    );

    await scaffold({ entityName: "Task" });

    const api = fs.readFileSync(
      path.join(tmpDir, "src", "server", "api.ts"),
      "utf8",
    );
    expect(api).toContain(
      'import { Task } from "../shared/entities/Task";',
    );
    expect(api).toContain("entities: [Task]");
  });

  it("is idempotent when registering an already-registered entity", async () => {
    fs.mkdirSync(path.join(tmpDir, "src", "server"), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, "src", "server", "api.ts"),
      `import { remultApi } from "remult/remult-sveltekit";
import { Task } from "../shared/entities/Task";
export const api = remultApi({
  dataProvider: undefined,
  modules: [],
  entities: [Task]
});
`,
    );

    await scaffold({ entityName: "Task" });

    const api = fs.readFileSync(
      path.join(tmpDir, "src", "server", "api.ts"),
      "utf8",
    );
    const importCount = (api.match(/import \{ Task \} from/g) || []).length;
    expect(importCount).toBe(1);
    expect(api).toContain("entities: [Task]");
  });

  it("appends to a non-empty entities array", async () => {
    fs.mkdirSync(path.join(tmpDir, "src", "server"), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, "src", "server", "api.ts"),
      `import { remultApi } from "remult/remult-sveltekit";
import { Post } from "../shared/entities/Post";
export const api = remultApi({
  dataProvider: undefined,
  modules: [],
  entities: [Post]
});
`,
    );

    await scaffold({ entityName: "Task" });

    const api = fs.readFileSync(
      path.join(tmpDir, "src", "server", "api.ts"),
      "utf8",
    );
    expect(api).toContain("entities: [Post, Task]");
  });

  it("does nothing when src/server/api.ts does not exist", async () => {
    await scaffold({ entityName: "Task" });
    expect(
      fs.existsSync(path.join(tmpDir, "src", "server", "api.ts")),
    ).toBe(false);
  });
});
