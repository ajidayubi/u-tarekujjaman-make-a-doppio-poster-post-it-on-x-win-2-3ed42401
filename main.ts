// main.ts — publish the Doppio X post address for the make.fun entry.
//
// The poster is doppio-poster.png and the post that carries it lives on X;
// POST.json names that post. This program hands the address to the harness:
// it copies POST.json byte-for-byte into the output folder as POST.json,
// after checking the file parses and holds a non-empty `url` string.
//
// Run it from anywhere:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Both variables are optional. Without them the program reads the POST.json
// sitting next to this file and writes into an `out` folder next to it, so
// launching from another directory still works.
//
// Node 22, standard library only — no network, no dependencies.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Folder holding this file: the repository root, whatever the caller's
// working directory happens to be.
const scriptFolder = dirname(fileURLToPath(import.meta.url));

// Resolve a directory setting. An absolute value is used as given, a
// relative one is read against the repository root, and an unset one
// falls back to the supplied default.
function resolveFolder(value: string | undefined, fallback: string): string {
  if (value === undefined || value === "") {
    return fallback;
  }
  return isAbsolute(value) ? value : resolve(scriptFolder, value);
}

const botFolder = resolveFolder(process.env.MAKEFUN_BOT_DIR, scriptFolder);
const outputFolder = resolveFolder(
  process.env.MAKEFUN_OUTPUT_DIR,
  join(scriptFolder, "out"),
);

const sourceFile = join(botFolder, "POST.json");
const targetFile = join(outputFolder, "POST.json");

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

let rawText: string;
try {
  rawText = readFileSync(sourceFile, "utf8");
} catch {
  fail(`cannot read ${sourceFile}`);
}

let record: unknown;
try {
  record = JSON.parse(rawText);
} catch {
  fail(`${sourceFile} is not valid JSON`);
}

const postUrl =
  typeof record === "object" &&
  record !== null &&
  "url" in record
    ? (record as { url?: unknown }).url
    : undefined;

if (typeof postUrl !== "string" || postUrl.trim() === "") {
  fail(`${sourceFile} must hold a non-empty string "url" field`);
}

mkdirSync(outputFolder, { recursive: true });
copyFileSync(sourceFile, targetFile);

console.log(`Copied post ${postUrl} to ${targetFile}`);
