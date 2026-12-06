import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone", "frontend");

if (!existsSync(standalone)) {
  console.error("Standalone build not found. Run `npm run build` first.");
  process.exit(1);
}

const staticSource = join(root, ".next", "static");
const staticTarget = join(standalone, ".next", "static");
if (existsSync(staticSource)) {
  cpSync(staticSource, staticTarget, { recursive: true });
}

const publicSource = join(root, "public");
const publicTarget = join(standalone, "public");
if (existsSync(publicSource)) {
  cpSync(publicSource, publicTarget, { recursive: true });
}

console.log("Standalone assets prepared.");
