import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const ASSET_PATTERN = /\.(js|css|svg)$/;

/**
 * Build a deterministic static-release file map from already-read source inputs.
 * This function has no filesystem side effects, so builds and checks share the
 * exact same hash, HTML rewrites, and manifest serialization.
 */
export function createStaticReleasePlan({ assets, indexHtml, routes }) {
  const selectedAssets = [...assets]
    .filter(({ name }) => ASSET_PATTERN.test(name))
    .sort((left, right) => left.name < right.name ? -1 : left.name > right.name ? 1 : 0);
  const hash = createHash("sha256");

  for (const { name, content } of selectedAssets) {
    hash.update(name);
    hash.update(content);
  }

  const version = hash.digest("hex").slice(0, 16);
  const assetDir = `assets/${version}`;
  const names = selectedAssets.map(({ name }) => name);
  const files = new Map();

  for (const { name, content } of selectedAssets) {
    files.set(`${assetDir}/${name}`, Buffer.from(content));
  }

  const rewrittenHtml = indexHtml
    .replaceAll('href="./styles.css"', `href="./${assetDir}/styles.css"`)
    .replaceAll('href="./logo.svg"', `href="./${assetDir}/logo.svg"`)
    .replaceAll('src="./app.js"', `src="./${assetDir}/app.js"`);
  files.set("index.html", Buffer.from(rewrittenHtml));
  files.set("manus-routes.json", Buffer.from(routes));
  files.set(
    "release.json",
    Buffer.from(`${JSON.stringify({ version, mode: "local-deterministic", source: "public/", assets: names }, null, 2)}\n`)
  );

  return { version, assetDir, assets: names, files };
}

export async function readStaticReleaseInputs(sourceDir) {
  const names = (await readdir(sourceDir)).filter(name => ASSET_PATTERN.test(name)).sort();
  const assets = await Promise.all(names.map(async name => ({
    name,
    content: await readFile(path.join(sourceDir, name))
  })));

  return {
    assets,
    indexHtml: await readFile(path.join(sourceDir, "index.html"), "utf8"),
    routes: await readFile(path.join(sourceDir, "manus-routes.json"))
  };
}

export async function writeStaticRelease(plan, outputDir) {
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(path.join(outputDir, plan.assetDir), { recursive: true });

  for (const [relativePath, content] of plan.files) {
    const destination = path.join(outputDir, relativePath);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, content);
  }
}

async function collectReleaseFiles(directory, baseDir, errors) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT" && directory === baseDir) {
      errors.push(`Release output directory is missing: ${baseDir}`);
      return [];
    }
    throw error;
  }

  const collected = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    const relativePath = path.relative(baseDir, fullPath).split(path.sep).join("/");
    if (entry.isDirectory()) {
      collected.push(...await collectReleaseFiles(fullPath, baseDir, errors));
    } else if (entry.isFile()) {
      collected.push(relativePath);
    } else {
      errors.push(`Unexpected non-file release entry: ${relativePath}`);
    }
  }
  return collected;
}

/** Read-only comparison of a release directory with the shared expected plan. */
export async function inspectStaticRelease(plan, outputDir) {
  const errors = [];
  const actualPaths = await collectReleaseFiles(outputDir, outputDir, errors);
  const actualSet = new Set(actualPaths);
  const expectedSet = new Set(plan.files.keys());

  for (const relativePath of expectedSet) {
    if (!actualSet.has(relativePath)) errors.push(`Missing release file: ${relativePath}`);
  }
  for (const relativePath of actualSet) {
    if (!expectedSet.has(relativePath)) errors.push(`Unexpected release file: ${relativePath}`);
  }

  for (const [relativePath, expectedContent] of plan.files) {
    if (!actualSet.has(relativePath)) continue;
    const fullPath = path.join(outputDir, relativePath);
    const metadata = await lstat(fullPath);
    if (!metadata.isFile()) {
      errors.push(`Release path is not a regular file: ${relativePath}`);
      continue;
    }
    const actualContent = await readFile(fullPath);
    if (!actualContent.equals(expectedContent)) errors.push(`Release file is stale or inconsistent: ${relativePath}`);
  }

  return { ok: errors.length === 0, errors };
}
