import { access, readFile, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries
    .filter(entry => entry.name !== "node_modules" && entry.name !== ".git")
    .map(entry => {
      const fullPath = path.join(directory, entry.name);
      return entry.isDirectory() ? collectFiles(fullPath) : [fullPath];
    }));
  return nested.flat();
}

function assertJavaScriptSyntax(files) {
  for (const file of files.filter(file => file.endsWith(".js"))) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) {
      const detail = (result.stderr || result.stdout || "").trim();
      throw new Error(`JavaScript syntax check failed for ${path.relative(root, file)}${detail ? `:\n${detail}` : "."}`);
    }
  }
}

async function assertHtmlEntryAssets() {
  const htmlPath = path.join(root, "public/index.html");
  const html = await readFile(htmlPath, "utf8");
  const assets = [...html.matchAll(/(?:src|href)="\.\/([^"#]+)"/g)].map(([, asset]) => asset);

  for (const asset of assets) {
    const assetPath = path.join(root, "public", asset);
    try {
      await access(assetPath);
    } catch {
      throw new Error(`HTML entry asset is missing: public/index.html references "./${asset}".`);
    }
  }
}

async function assertRootRoute() {
  const routePath = path.join(root, "public/manus-routes.json");
  let manifest;
  try {
    manifest = JSON.parse(await readFile(routePath, "utf8"));
  } catch (error) {
    throw new Error(`Could not read public route manifest: ${error.message}`, { cause: error });
  }

  if (!Array.isArray(manifest.routes) || !manifest.routes.some(route => route?.path === "/")) {
    throw new Error("public/manus-routes.json must contain a root route with path \"/\".");
  }
}

async function assertNoPublicCredentialPatterns(files) {
  const publicFiles = files.filter(file => {
    const relative = path.relative(root, file).split(path.sep).join("/");
    return relative.startsWith("public/") && /\.(js|html|json)$/.test(relative);
  });
  const credentialPatterns = [/sk-(?:proj-)?[A-Za-z0-9_-]{30,}/, /Bearer\s+[A-Za-z0-9_-]{30,}/];

  for (const file of publicFiles) {
    const contents = await readFile(file, "utf8");
    if (credentialPatterns.some(pattern => pattern.test(contents))) {
      throw new Error(`Possible private credential pattern found in ${path.relative(root, file)}.`);
    }
  }
}

async function main() {
  const files = await collectFiles(root);
  assertJavaScriptSyntax(files);
  await assertHtmlEntryAssets();
  await assertRootRoute();
  await assertNoPublicCredentialPatterns(files);
  console.log("PASS: JavaScript syntax, HTML entry assets, route manifest, and public credential-pattern checks.");
}

main().catch(error => {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
});
