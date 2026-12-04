import path from "node:path";
import {
  createStaticReleasePlan,
  inspectStaticRelease,
  readStaticReleaseInputs
} from "./static-release.js";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "public");
const outputDir = path.join(root, "site");
const plan = createStaticReleasePlan(await readStaticReleaseInputs(sourceDir));
const result = await inspectStaticRelease(plan, outputDir);

if (result.ok) {
  console.log(`PASS: static release matches public sources (${plan.assetDir}, ${plan.assets.length} assets).`);
} else {
  console.error("FAIL: static release does not match public sources:");
  for (const error of result.errors) console.error(`- ${error}`);
  process.exitCode = 1;
}
