import { readings } from "../site/teaching.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, save } from "../site/model.mjs";
import { start, route, choose, back, applySetup } from "../site/setup.mjs";
function advance(flow, to, answers = {}) {
  for (let n = 0; n < 90; n++) {
    const item = route(flow)[flow.index];
    if (item?.id === to || (!item && to === "done")) return;
    assert.ok(item);
    if (flow.reading) {
      const options = readings[item.id].options;
      assert.equal(
        choose(flow, options?.find((o) => !o[2])[0] ?? "continue"),
        "",
      );
      continue;
    }
    if (item.id === "backup" || item.id === "confirm") {
      const keys =
        item.id === "backup"
          ? [
              "external",
              "photo",
              "note",
              "red",
              "restore",
              "compare",
              "checked",
            ]
          : ["no", "unmark", "inspect", "identified", "yes"];
      for (const k of keys) assert.equal(choose(flow, k), "");
      continue;
    }
    const value =
      answers[item.id] ?? item.command ?? item.options.find((x) => !x[2])[0];
    assert.equal(choose(flow, value), "", item.id);
  }
  assert.fail("route did not end");
}
test("boş bilgisayar sırasıyla USB, canlı ortam, kurucu, disk, oturum adımlarından geçer", () => {
  const f = start();
  const ids = route(f).map((x) => x.id);
  const expected = [
    "os",
    "hardware",
    "iso",
    "usb",
    "boot",
    "medium",
    "uefi",
    "network",
    "ping",
    "archinstall",
    "disk",
    "user",
    "desktop",
    "confirm",
    "reboot",
    "login",
  ];
  assert.deepEqual(
    ids.filter((x) => expected.includes(x)),
    expected,
  );
  assert.equal(applySetup(f, fresh()), false);
  advance(f, "disk");
  for (const d of ["sda", "sdb", "oops"]) {
    assert.ok(choose(f, d));
    assert.equal(route(f)[f.index].id, "disk");
  }
  advance(f, "confirm");
  assert.equal(applySetup(f, fresh()), false);
  assert.ok(choose(f, "login"));
  advance(f, "login");
  assert.equal(applySetup(f, fresh()), false);
});
test("Wi-Fi rotasında bağlantı zorunlu, komut hatası adımı geçirmez", () => {
  const f = start();
  advance(f, "network");
  choose(f, "wifi");
  assert.equal(route(f)[f.index].id, "iwctl");
  assert.ok(choose(f, "archinstall"));
  advance(f, "ping");
  assert.ok(choose(f, "pacman -Syu"));
  advance(f, "done");
});
test("geri dönüş ve sayfa yenilemesi doğru adımı getirir", () => {
  const f = start();
  advance(f, "usb");
  assert.ok(choose(f, "photos"));
  back(f);
  assert.equal(route(f)[f.index].id, "insert");
  advance(f, "desktop");
  choose(f, "GNOME");
  back(f);
  choose(f, "Xfce");
  const restored = JSON.parse(JSON.stringify(f));
  advance(restored, "done");
  const s = fresh();
  save(s, "kalıcı");
  assert.equal(applySetup(restored, s), true);
  assert.equal(s.desktop, "Xfce");
  assert.equal(s.files["notum.txt"], "kalıcı");
  assert.ok(s.booted && s.installed);
});
test("geri dönüşsüz onaydan sonra taslağa geri gidilmez, eski not ve paketler korunur", () => {
  const f = start(),
    s = fresh();
  s.packages.push("tree");
  s.updated = true;
  s.draft = "taslak";
  advance(f, "reboot", { desktop: "GNOME" });
  const before = f.index;
  back(f);
  assert.equal(f.index, before);
  advance(f, "done");
  applySetup(f, s);
  assert.equal(s.desktop, "GNOME");
  assert.ok(s.packages.includes("tree") && s.updated);
  assert.equal(s.draft, "taslak");
});
for (const [os, tool] of [
  ["win", "Rufus"],
  ["mac", "balenaEtcher"],
  ["ubuntu", "Disk Image Writer"],
]) {
  test(os + " doğru USB aracından geçer", () => {
    const flow = start();
    assert.equal(route(flow)[0].id, "os");
    advance(flow, "usb", { os });
    assert.ok(route(flow)[flow.index].screen.includes(tool));
    assert.ok(choose(flow, "photos"));
    advance(flow, "done");
    assert.equal(applySetup(flow, fresh()), true);
  });
}
test("yeni kurulumda öğrenci notu ve geçmişi kalır, makine durumu sıfırlanır", () => {
  const s = {
    ...fresh(),
    installed: true,
    connected: true,
    updated: true,
    kernelUpgraded: true,
    printed: true,
    cwd: "Belgeler",
    labs: { test: true },
    history: ["veri"],
    packages: ["base", "linux", "tree", "gnome-shell"],
  };
  const f = start();
  save(s, "ilk ders");
  advance(f, "done", { desktop: "Xfce" });
  assert.equal(applySetup(f, s), true);
  assert.equal(s.files["notum.txt"], "ilk ders");
  assert.deepEqual(s.previousResults, [1, 3]);
  assert.deepEqual(s.labs, { test: true });
  assert.ok(s.packages.includes("xfce4-panel"));
  assert.ok(
    !s.packages.includes("gnome-shell") && !s.packages.includes("tree"),
  );
  assert.ok(!s.updated && !s.connected && !s.kernelUpgraded && !s.printed);
  assert.equal(s.cwd, "");
  assert.deepEqual(s.history, []);
});
test("indirilen örnekte tek karakter farkını yakalamadan USB’ye geçilmez", () => {
  const f = start();
  advance(f, "verify");
  const sample = route(f)[f.index];
  const [bad, good] = sample.options.map((opt) => opt[1].replaceAll(" ", ""));
  assert.equal(good.length, 64);
  assert.equal([...good].filter((v, i) => v !== bad[i]).length, 1);
  assert.match(choose(f, "bad"), /Beşinci/);
  assert.equal(route(f)[f.index].id, "verify");
  assert.equal(choose(f, "match"), "");
});
