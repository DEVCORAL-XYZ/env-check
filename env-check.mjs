#!/usr/bin/env node
// Compare a .env file with its .env.example. Values are never printed.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { parseEnv } from "node:util";

/** Sort the differences between two env file contents into groups of key names. */
export function compareEnv(envText, exampleText) {
  const env = parseEnv(envText);
  const example = parseEnv(exampleText);
  const exampleKeys = Object.keys(example);

  return {
    missing: exampleKeys.filter((key) => !Object.hasOwn(env, key)),
    // A key that is also empty in the example is treated as optional.
    empty: exampleKeys.filter((key) => env[key] === "" && example[key] !== ""),
    undocumented: Object.keys(env).filter((key) => !Object.hasOwn(example, key)),
  };
}

/** True when git is tracking the file, which would put its secrets in the repository. */
function isTrackedByGit(path) {
  const result = spawnSync("git", ["ls-files", "--error-unmatch", "--", basename(path)], {
    cwd: dirname(path),
  });
  return result.status === 0;
}

function readOrExit(path) {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    console.error(`Cannot read ${path}: ${error.code}`);
    process.exit(2);
  }
}

function main([envPath = ".env", examplePath = ".env.example"]) {
  const { missing, empty, undocumented } = compareEnv(readOrExit(envPath), readOrExit(examplePath));
  const tracked = isTrackedByGit(envPath);

  for (const key of missing) console.log(`MISSING       ${key}`);
  for (const key of empty) console.log(`EMPTY         ${key}`);
  for (const key of undocumented) console.log(`UNDOCUMENTED  ${key} (not in ${examplePath})`);
  if (tracked) console.log(`TRACKED       ${envPath} is committed to git. Untrack it and change its secrets.`);

  const failed = missing.length > 0 || empty.length > 0 || tracked;
  console.log(failed ? "Problems found" : "OK");
  process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
