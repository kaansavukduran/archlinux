import { test } from "node:test";
import assert from "node:assert/strict";
import { choose, route, back, upgrade } from "../site/setup.mjs";
import { safeguard } from "../site/safety.mjs";
function at(id) {
  const f = { answers: { os: "win", network: "wired" }, index: 0 };
  f.index = route(f).findIndex((t) => t.id === id);
  return f;
}
test("yedeksiz kurulum ilk seçimdir, geri dönülüp tercih değiştirilebilir", () => {
  for (const os of ["win", "mac", "ubuntu"]) {
    const f = at("backup");
    f.answers.os = os;
    const initial = f.index;
    const options = safeguard("backup", f)[2];
    assert.deepEqual(
      options.map(([k]) => k),
      ["erase", "backup"],
    );
    assert.match(options[0][1], /Yedek almadan.*sil ve kur/);
    assert.equal(f.answers.backup, undefined);
    assert.equal(choose(f, "erase"), "");
    assert.equal(f.answers.backup, "erase");
    assert.equal(route(f)[f.index].id, "download");
    back(f);
    assert.equal(f.index, initial);
    assert.equal(f.answers.backup, undefined);
    assert.equal(choose(f, "backup"), "");
    assert.equal(f.index, initial);
    assert.equal(f.answers.backup, undefined);
    assert.ok(choose(f, "erase"));
    back(f);
    assert.equal(choose(f, "erase"), "");
  }
});
test("yedek seçilirse geri yükleme adımı korunur", () => {
  const f = at("backup");
  assert.ok(choose(f, "checked"));
  assert.ok(choose(f, "external"));
  assert.equal(choose(f, "backup"), "");
  assert.ok(choose(f, "original"));
  assert.ok(choose(f, "checked"));
  choose(f, "external");
  choose(f, "photo");
  choose(f, "note");
  assert.ok(choose(f, "blue"));
  back(f);
  assert.equal(f.check, "photo");
  const restored = { ...at("backup"), check: "external" };
  assert.match(safeguard("backup", restored)[0], /Kopyayı aç/);
  back(restored);
  assert.equal(restored.check, "backup");
  for (const k of [
    "external",
    "photo",
    "note",
    "red",
    "restore",
    "compare",
    "checked",
  ])
    assert.equal(choose(restored, k), "");
  assert.equal(restored.answers.backup, "checked");
  assert.equal(route(restored)[restored.index].id, "download");
});
test("yedeksiz kurulum da yanlış hedefi reddeder ve son onayı ister", () => {
  const disk = at("disk");
  disk.answers.backup = "erase";
  for (const name of ["sda", "sdb"]) assert.ok(choose(disk, name));
  assert.equal(route(disk)[disk.index].id, "disk");
  const c = at("confirm");
  c.answers.backup = "erase";
  assert.ok(choose(c, "yes"));
  assert.match(choose(c, "danger"), /fotoğraf/);
  for (const k of ["no", "unmark", "inspect", "identified"])
    assert.equal(choose(c, k), "");
  const [, message, , config] = safeguard("confirm", c);
  assert.match(message, /Yedek almadan.*128 GB BOS-SSD/);
  assert.doesNotMatch(config, /sda/);
  assert.match(config, /nvme0n1/);
  assert.equal(choose(c, "no"), "");
  assert.ok(choose(c, "yes"));
  for (const k of ["unmark", "inspect", "identified", "yes"])
    assert.equal(choose(c, k), "");
  assert.equal(route(c)[c.index].id, "mount");
});
test("eski menü kayıtları doğru alana ulaşır", () => {
  const s = { setupVersion: 2, setup: at("confirm") };
  s.setup.index = 46;
  upgrade(s);
  assert.equal(route(s.setup)[s.setup.index].id, "confirm");
  assert.equal(s.setup.answers.ntp, "sync");
  upgrade(s);
  assert.equal(route(s.setup)[s.setup.index].id, "confirm");
});
test("lsblk sütun sırası değişebilir", () => {
  const f = at("lsblk");
  assert.equal(choose(f, "lsblk -o MODEL,SIZE,NAME"), "");
  assert.deepEqual(f.order, [2, 1, 0]);
  assert.equal(choose(f, "nvme0n1"), "");
});
