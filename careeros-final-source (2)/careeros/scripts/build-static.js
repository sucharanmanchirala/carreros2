// Publish only generated browser files, never server source, tests, or credentials.
import path from "node:path";
import {
  createStaticReleasePlan,
  readStaticReleaseInputs,
  writeStaticRelease
} from "./static-release.js";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "public");
const outputDir = path.join(root, "site");
const plan = createStaticReleasePlan(await readStaticReleaseInputs(sourceDir));

await writeStaticRelease(plan, outputDir);
console.log(`Static release ready: site/ (${plan.assetDir}, ${plan.assets.length} assets)`);
