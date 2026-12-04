import { describe, expect, test } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  createStaticReleasePlan,
  inspectStaticRelease,
  writeStaticRelease
} from "../scripts/static-release.js";

const inputs = (app = "export const app = true;\n") => ({
  assets: [
    { name: "z-last.js", content: Buffer.from("export const last = true;\n") },
    { name: "app.js", content: Buffer.from(app) },
    { name: "styles.css", content: Buffer.from("body { color: black; }\n") },
    { name: "logo.svg", content: Buffer.from("<svg></svg>\n") },
    { name: "notes.txt", content: Buffer.from("not a published asset") }
  ],
  indexHtml: '<link href="./styles.css"><link href="./logo.svg"><script src="./app.js"></script>\n',
  routes: Buffer.from('{"routes":[{"path":"/"}]}\n')
});

async function inTemporaryDirectory(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "careeros-static-release-"));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

describe("deterministic static release plan", () => {
  test("same inputs produce the same sorted hash, manifest, replacements, and output bytes", async () => {
    const first = createStaticReleasePlan(inputs());
    const second = createStaticReleasePlan(inputs());

    expect(first.version).toBe(second.version);
    expect(first.assets).toEqual(["app.js", "logo.svg", "styles.css", "z-last.js"]);
    expect([...first.files.keys()]).toEqual([...second.files.keys()]);
    for (const [relativePath, content] of first.files) {
      expect(content.equals(second.files.get(relativePath))).toBe(true);
    }

    const html = first.files.get("index.html").toString();
    expect(html).toContain(`href="./${first.assetDir}/styles.css"`);
    expect(html).toContain(`href="./${first.assetDir}/logo.svg"`);
    expect(html).toContain(`src="./${first.assetDir}/app.js"`);
    expect(JSON.parse(first.files.get("release.json").toString())).toEqual({
      version: first.version,
      mode: "local-deterministic",
      source: "public/",
      assets: first.assets
    });
  });

  test("a fresh output passes and missing, extra, stale, or inconsistent files fail read-only validation", async () => {
    await inTemporaryDirectory(async directory => {
      const output = path.join(directory, "site");
      const plan = createStaticReleasePlan(inputs());
      await writeStaticRelease(plan, output);
      expect(await inspectStaticRelease(plan, output)).toEqual({ ok: true, errors: [] });

      const requiredAsset = path.join(output, plan.assetDir, "app.js");
      const originalAsset = await readFile(requiredAsset);
      await rm(requiredAsset);
      let result = await inspectStaticRelease(plan, output);
      expect(result.ok).toBe(false);
      expect(result.errors).toContain(`Missing release file: ${plan.assetDir}/app.js`);
      await writeFile(requiredAsset, originalAsset);

      const extraAsset = path.join(output, "assets/old-version/old.js");
      await (await import("node:fs/promises")).mkdir(path.dirname(extraAsset), { recursive: true });
      await writeFile(extraAsset, "stale asset");
      result = await inspectStaticRelease(plan, output);
      expect(result.errors).toContain("Unexpected release file: assets/old-version/old.js");
      await rm(path.dirname(extraAsset), { recursive: true, force: true });

      await writeFile(path.join(output, "index.html"), "stale index");
      await writeFile(path.join(output, "manus-routes.json"), "stale routes");
      await writeFile(path.join(output, "release.json"), "{}\n");
      result = await inspectStaticRelease(plan, output);
      expect(result.errors).toContain("Release file is stale or inconsistent: index.html");
      expect(result.errors).toContain("Release file is stale or inconsistent: manus-routes.json");
      expect(result.errors).toContain("Release file is stale or inconsistent: release.json");
    });
  });

  test("an output built from older public sources is stale after the asset hash changes", async () => {
    await inTemporaryDirectory(async directory => {
      const output = path.join(directory, "site");
      const previousPlan = createStaticReleasePlan(inputs());
      const currentPlan = createStaticReleasePlan(inputs("export const app = false;\n"));
      await writeStaticRelease(previousPlan, output);

      const result = await inspectStaticRelease(currentPlan, output);
      expect(result.ok).toBe(false);
      expect(result.errors).toContain(`Missing release file: ${currentPlan.assetDir}/app.js`);
      expect(result.errors).toContain(`Unexpected release file: ${previousPlan.assetDir}/app.js`);
      expect(result.errors).toContain("Release file is stale or inconsistent: index.html");
      expect(result.errors).toContain("Release file is stale or inconsistent: release.json");
    });
  });
});
