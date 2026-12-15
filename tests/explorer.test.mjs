import test from "node:test";
import assert from "node:assert/strict";
import {
  explore,
  entries,
  locationOf,
  sandbox,
  labRun,
  escapeText,
} from "../site/explorer.mjs";

test("Kök, alt klasör ve dönüşler iki yönde çalışır", () => {
  const pc = sandbox({}),
    s = {};
  explore(s, pc, "run", "cd /");
  for (const key of ["home", "etc", "usr", "boot", "dev", "var", "proc", "tmp"])
    assert.ok(entries(pc).some((o) => o.name === key && o.dir));
  explore(s, pc, "open", "/etc");
  assert.equal(labRun(pc, "pwd"), "/etc");
  explore(s, pc, "open", "/etc/hostname");
  assert.ok(s.passed["/etc/hostname"]);
  explore(s, pc, "run", "cd ../var/log");
  assert.equal(locationOf(pc), "/var/log");
  assert.ok(entries(pc).some((e) => e.name === "pacman.log"));
  assert.match(labRun(pc, "ls"), /pacman.log/);
  assert.match(labRun(pc, "cat pacman.log"), /installed/);
});
test("Geçici dosya gider, ev dosyası ve izni korunur", () => {
  const pc = sandbox({}),
    s = {};
  explore(s, pc, "save", "ilk.txt", "evde");
  assert.ok(!s.passed["/home/ada"]);
  explore(s, pc, "run", "touch /tmp/prova.txt");
  assert.match(labRun(pc, "ls /tmp"), /prova.txt/);
  explore(s, pc, "restart");
  assert.doesNotMatch(labRun(pc, "ls /tmp"), /prova.txt/);
  assert.equal(labRun(pc, "cat ilk.txt"), "evde");
  labRun(pc, "chmod 000 ilk.txt");
  explore(s, pc, "run", "cat ~/ilk.txt");
  assert.ok(!s.passed["/home/ada"]);
  labRun(pc, "chmod 600 ilk.txt");
  explore(s, pc, "run", "cat ~/ilk.txt");
  assert.ok(s.passed["/home/ada"]);
});
test("Geçersiz isimler sistem dosyalarına ulaşamaz", () => {
  const pc = sandbox({}),
    s = {};
  for (const k of ["../etc/hostname", "__proto__", "/etc/hostname"]) {
    explore(s, pc, "save", k, "içerik");
    assert.ok(s.warning);
  }
  assert.equal(labRun(pc, "cat /etc/hostname"), "arch");
  assert.equal(escapeText("<img src=x>"), "&lt;img src=x&gt;");
});
