// main.ts — Doppio poster entry: carry the X post record to out/.
//
// The scored artefact of this bounty is the X post whose address lives
// in POST.json. This entrypoint only ferries that record into the
// harness output folder, byte for byte, so the grader can read it.
// It performs no network calls and never modifies the post itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Folder that holds this script: the repository root.
const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

// Name of the record file, at the source and at the destination alike.
const RECORD_NAME = "POST.json";

// Fallback output folder, used when MAKEFUN_OUTPUT_DIR is unset.
const DEFAULT_OUT_DIR = join(REPO_ROOT, "out");

/**
 * Turn an optional environment directory into an absolute path.
 * An absolute value is used as-is; a relative one is resolved against
 * the repository root; an absent or blank one falls back to `fallback`.
 */
function resolveDir(maybeValue: string | undefined, fallback: string): string {
  if (maybeValue === undefined || maybeValue.trim() === "") {
    return fallback;
  }
  return resolve(REPO_ROOT, maybeValue);
}

/** Print an error and stop the process with a non-zero exit code. */
function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

/** Read POST.json, check it, and copy it byte-for-byte to out/. */
function main(): void {
  const botDir = resolveDir(process.env.MAKEFUN_BOT_DIR, REPO_ROOT);
  const outDir = resolveDir(process.env.MAKEFUN_OUTPUT_DIR, DEFAULT_OUT_DIR);
  const sourcePath = join(botDir, RECORD_NAME);
  const destPath = join(outDir, RECORD_NAME);

  let raw: Buffer;
  try {
    raw = readFileSync(sourcePath);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    fail(`cannot read ${sourcePath} (${reason})`);
  }

  let record: unknown;
  try {
    record = JSON.parse(raw.toString("utf8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    fail(`${sourcePath} is not valid JSON (${reason})`);
  }

  if (typeof record !== "object" || record === null) {
    fail(`${sourcePath} must hold a JSON object with a non-empty "url" string`);
  }
  const urlValue = (record as { url?: unknown }).url;
  if (typeof urlValue !== "string" || urlValue.trim() === "") {
    fail(`${sourcePath} must hold a JSON object with a non-empty "url" string`);
  }

  mkdirSync(outDir, { recursive: true });
  writeFileSync(destPath, raw);

  console.log(`Copied post ${urlValue} to ${destPath}`);
}

main();
