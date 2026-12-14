import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { showAcademy } from "../site/academy.mjs";
import { version } from "../site/version.mjs";

test("Ders haritası, yerel dosyalar ve bütün modüller yayıma hazır", async () => {
  const dir = new URL("../site/", import.meta.url);
  const files = await readdir(dir);
  assert.equal(typeof showAcademy, "function");
  assert.match(version, /^\d+\.\d+/);
  const page = await readFile(new URL("index.html", dir), "utf8");
  for (const link of page.matchAll(/(?:src|href)="\.\/([^"]+)"/g))
    assert.ok(files.includes(link[1]), link[1]);
  for (const name of files.filter((f) => f.endsWith(".mjs"))) {
    const r = spawnSync(
      process.execPath,
      ["--check", fileURLToPath(new URL(name, dir))],
      { encoding: "utf8" },
    );
    assert.equal(r.status, 0, name + " " + r.stderr);
  }
  for (const key of ["welcome", "lsblk", "menu", "missing"]) {
    const data = await readFile(new URL("real-" + key + ".png", dir));
    assert.equal(data.readUInt32BE(16), 1280);
    assert.equal(data.readUInt32BE(20), 800);
  }
});
