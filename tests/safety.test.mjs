import { test } from "node:test";
import assert from "node:assert/strict";
import { choose, route, back, upgrade } from "../site/setup.mjs";
function at(id) {
  const f = { answers: { os: "win", network: "wired" }, index: 0 };
  f.index = route(f).findIndex((t) => t.id === id);
  return f;
}
test("yalnız onayla geri yükleme ve riskli disk geçilemez", () => {
  const f = at("backup");
  assert.ok(choose(f, "checked"));
  assert.ok(choose(f, "original"));
  choose(f, "external");
  choose(f, "photo");
  choose(f, "note");
  assert.ok(choose(f, "blue"));
  back(f);
  assert.equal(f.check, "photo");
  const c = at("confirm");
  assert.ok(choose(c, "yes"));
  assert.match(choose(c, "danger"), /fotoğraf/);
  for (const k of ["no", "unmark", "inspect", "identified", "no"])
    assert.equal(choose(c, k), "");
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
