#!/usr/bin/env node
/**
 * Repository secret hygiene check.
 *
 * Scans tracked text files for high-confidence credential formats. It is a
 * complement to gitleaks (which runs in CI), not a replacement.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { basename, extname } from "node:path";

const PATTERNS = [
  { name: "Google API key", regex: /AIza[0-9A-Za-z_-]{35}/g },
  { name: "GitHub token", regex: /gh[pousr]_[A-Za-z0-9]{30,}/g },
  { name: "AWS access key", regex: /AKIA[0-9A-Z]{16}/g },
  { name: "Stripe live key", regex: /sk_live_[0-9A-Za-z]{20,}/g },
  { name: "Slack token", regex: /xox[baprs]-[0-9A-Za-z-]{10,}/g },
  { name: "sk-prefixed API key", regex: /sk-(?:proj-)?[A-Za-z0-9]{32,}/g },
  {
    name: "Private key block",
    regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
  },
];

const IGNORED_PATHS = [
  /^package-lock\.json$/,
  /\.env\.example$/,
  /^README\.md$/,
  /^docs\//,
  /\.(?:png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|eot|zip|gz)$/i,
];

const IGNORED_ENV = /^\.env(?:\.(?!example$).+)?$/;

function trackedFiles() {
  const output = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" });
  return output.split("\0").filter(Boolean);
}

let failed = false;
const files = trackedFiles();

for (const file of files) {
  if (IGNORED_PATHS.some((pattern) => pattern.test(file))) continue;

  if (IGNORED_ENV.test(basename(file)) || file.endsWith(".pem") || file.endsWith(".key")) {
    console.error(`✖ Environment or key material is tracked: ${file}`);
    failed = true;
    continue;
  }

  let stats;
  try {
    stats = statSync(file);
  } catch {
    continue;
  }
  if (!stats.isFile() || stats.size > 1_000_000) continue;

  const buffer = readFileSync(file);
  if (buffer.includes(0)) continue;
  const content = buffer.toString("utf8");

  for (const { name, regex } of PATTERNS) {
    regex.lastIndex = 0;
    const match = regex.exec(content);
    if (!match) continue;
    const line = content.slice(0, match.index).split("\n").length;
    console.error(`✖ Possible ${name} at ${file}:${line}`);
    failed = true;
  }
}

if (failed) {
  console.error("\nSecret hygiene check failed. Remove credentials from tracked files.");
  process.exit(1);
}

console.log(`✔ Secret hygiene check passed (${files.length} tracked files scanned).`);
