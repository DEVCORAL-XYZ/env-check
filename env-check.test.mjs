import assert from "node:assert/strict";
import { test } from "node:test";
import { compareEnv } from "./env-check.mjs";

test("groups missing, empty and undocumented keys", () => {
  const env = 'PORT=3000\nAPI_KEY=\nOPTIONAL=\nEXTRA="a # b"\n';
  const example = "# settings\nPORT=8080\nAPI_KEY=changeme\nOPTIONAL=\nDB_URL=postgres://\n";

  assert.deepEqual(compareEnv(env, example), {
    missing: ["DB_URL"],
    empty: ["API_KEY"],
    undocumented: ["EXTRA"],
  });
});

test("reports nothing when the files match", () => {
  assert.deepEqual(compareEnv("A=1", "A=2"), { missing: [], empty: [], undocumented: [] });
});
