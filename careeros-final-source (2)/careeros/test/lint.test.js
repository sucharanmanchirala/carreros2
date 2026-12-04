import { expect, test } from "bun:test";
import { ESLint } from "eslint";
import { fileURLToPath } from "node:url";

const eslint = new ESLint({ cwd: fileURLToPath(new URL("..", import.meta.url)) });

async function rulesFor(code, filePath = "public/views.js") {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map(message => message.ruleId);
}

test("lint enforces undefined/unused bindings and rejects unsafe evaluation", async () => {
  expect(await rulesFor("missingFunction();\n")).toContain("no-undef");
  expect(await rulesFor("const unused = 1;\n")).toContain("no-unused-vars");
  expect(await rulesFor('eval("1");\n')).toContain("no-eval");
});

test("pure view/helper modules cannot access browser side effects or import the app shell", async () => {
  for (const name of ["document", "window", "location", "localStorage", "sessionStorage", "navigator", "fetch"]) {
    expect(await rulesFor(`${name};\n`)).toContain("no-restricted-globals");
  }
  expect(await rulesFor('import "./app.js";\n')).toContain("no-restricted-imports");
});

test("valid pure helper code passes while the original browser shell retains its DOM environment", async () => {
  expect(await rulesFor("export function label(state) { return state.student.name; }\n")).toEqual([]);
  expect(await rulesFor('document.querySelector("#app");\n', "public/app.js")).toEqual([]);
});

test("unused rest siblings stay scoped to the remote-context privacy filter", async () => {
  const filter = "((context) => { const { name, college, city, ...safeContext } = context; return safeContext; })({});\n";
  expect(await rulesFor(filter, "public/views.js")).toContain("no-unused-vars");
  expect(await rulesFor(filter, "public/agent-request.js")).not.toContain("no-unused-vars");
});

test("app-shell quote consistency stays enabled while static HTML template literals remain readable", async () => {
  expect(await rulesFor("const label = 'CareerOS';\n", "public/app.js")).toContain("quotes");
  expect(await rulesFor('const markup = `<button class="btn">Open</button>`;\n', "public/app.js")).not.toContain("quotes");
});
