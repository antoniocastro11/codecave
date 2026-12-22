import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { contentDirs, listDirs, readEnv, save } from "./settings.mjs";

test("save and resolve settings", () => {
  const root = mkdtempSync(join(tmpdir(), "cave-"));
  process.env.BROWSE_ROOT = root;
  process.env.ENV_FILE = join(root, ".env");
  writeFileSync(process.env.ENV_FILE, "PORT=1\nCAVE_DWELLER=old");
  mkdirSync(join(root, "minhas notas"));
  mkdirSync(join(root, "ex"));

  save("CAVE_DWELLER", "astro<3 $&");
  save("NOTES_DIR", join(root, "minhas notas"));
  save("GYM_DIR", join(root, "ex"));
  assert.equal(readEnv().CAVE_DWELLER, "astro<3 $&");
  assert.match(readFileSync(process.env.ENV_FILE, "utf8"), /^PORT=1\n/);
  assert.equal(contentDirs().study, join(root, "minhas notas"));
  assert.equal(contentDirs().gym, join(root, "ex"));
  assert.equal(contentDirs().boards, join(root, "minhas notas", "whiteboards"));
  save("WHITEBOARDS_DIR", join(root, "ex"));
  assert.equal(contentDirs().boards, join(root, "ex"));
  assert.deepEqual(listDirs(root).dirs, ["ex", "minhas notas"]);

  assert.throws(() => save("NOTES_DIR", "/"));
  assert.throws(() => save("NOTES_DIR", root));
  assert.throws(() => save("PATH", "x"));
  assert.throws(() => save("CAVE_DWELLER", "a\nNOTES_DIR=/"));
  assert.throws(() => listDirs(join(root, "..")));
});
