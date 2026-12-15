import { profile, sampleMachine, matchProfile } from "../site/machine.mjs";
import { run } from "../site/model.mjs";
import { readings } from "../site/teaching.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, save } from "../site/model.mjs";
import {
  start,
  route,
  choose,
  back,
  applySetup,
  upgrade,
} from "../site/setup.mjs";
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
      if (item.id === "backup" && answers.backup === "erase") {
        assert.equal(choose(flow, "erase"), "");
        continue;
      }
      const keys =
        item.id === "backup"
          ? [
              "backup",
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
    if (item.id === "hardware") {
      flow.answers.graphics = answers.graphics || "intel";
      if (answers.family) flow.answers.family = answers.family;
    }
    const value =
      (flow.pickPlasma ? answers.flavor : answers[item.id]) ??
      item.command ??
      item.options.find((x) => !x[2])[0];
    assert.equal(choose(flow, value), "", item.id);
  }
  assert.fail("route did not end");
}
test("iki yedek tercihi de oturuma ulaşır ve özette doğru görünür", () => {
  for (const backup of ["erase", "checked"]) {
    const f = start();
    advance(f, "summary", { backup });
    const summary = route(f)[f.index].sample;
    assert.match(
      summary,
      backup === "erase" ? /Yedek alınmayacak/ : /Kopya kontrol edildi/,
    );
    advance(f, "done");
    const s = fresh();
    assert.equal(applySetup(f, s), true);
    assert.equal(s.configuration.backup, backup);
    f.answers.backup = "backup";
    assert.equal(applySetup(f, fresh()), false);
  }
});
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

test("işlemci, ekran kartı ve yedek kararı tüm kombinasyonlarda bağımsız", () => {
  for (const hardware of ["amd", "intel"])
    for (const graphics of ["amd", "intel", "nvidia", "hybrid"])
      for (const backup of ["erase", "checked"]) {
        const f = start(),
          s = fresh();
        const nvidia = ["nvidia", "hybrid"].includes(graphics);
        const gpu = nvidia ? "nvidia" : "open";
        const profile = {
          hardware,
          graphics,
          backup,
          gpu,
          family: nvidia ? "demo" : "",
        };
        advance(f, "gpu", profile);
        assert.ok(choose(f, nvidia ? "open" : "nvidia"));
        assert.equal(choose(f, gpu), "");
        advance(f, "summary");
        const summary = route(f)[f.index].sample;
        assert.match(
          summary,
          hardware === "intel" ? /Intel x86-64/ : /AMD x86-64/,
        );
        if (nvidia) assert.match(summary, /RTX 4060/);
        const resumed = structuredClone(f);
        advance(resumed, "done");
        assert.ok(applySetup(resumed, s));
        assert.equal(s.configuration.backup, backup);
        assert.equal(
          s.gpu,
          { amd: "AMD", intel: "Intel", nvidia: "NVIDIA", hybrid: "Hibrit" }[
            graphics
          ],
        );
        assert.equal(s.packages.includes("nvidia-open"), nvidia);
        assert.equal(s.packages.includes("nvidia-utils"), nvidia);
        assert.ok(s.packages.includes("pciutils"));
      }
});
test("eski kartta Turing+ önerilmez, belirsiz donanımda tahmin yapılmaz", () => {
  const f = start();
  advance(f, "hardware");
  assert.ok(choose(f, "amd"));
  f.answers.graphics = "nvidia";
  assert.ok(choose(f, "amd"));
  f.answers.family = "older";
  assert.equal(choose(f, "amd"), "");
  advance(f, "gpu");
  assert.match(choose(f, "nvidia"), /Turing/);
  assert.equal(choose(f, "nouveau"), "");
  advance(f, "done");
  const s = fresh();
  assert.ok(applySetup(f, s));
  assert.ok(!s.packages.includes("nvidia-open"));
});
test("beta 1 sürücü ekranında yenileme ve NVIDIA'ya geçiş ilerlemeyi korur", () => {
  const f = start();
  advance(f, "gpu", { hardware: "amd", graphics: "amd" });
  delete f.answers.graphics;
  const s = { setupVersion: 3, setup: f };
  const index = f.index;
  upgrade(s);
  assert.equal(f.answers.graphics, "amd");
  f.answers.graphics = "nvidia";
  f.answers.family = "recent";
  upgrade(s);
  assert.equal(f.index, index);
  assert.equal(choose(f, "nvidia"), "");
  assert.equal(f.answers.hardware, "amd");
});

test("Plasma paket seçimi yenileme, geri dönüş ve yeni seçimle uyumlu", () => {
  const f = start();
  advance(f, "desktop");
  const previous = f.index;
  assert.equal(choose(f, "Plasma"), "");
  assert.equal(f.index, previous);
  assert.equal(route(f)[f.index].options[0][0], "plasma-meta");
  back(f);
  assert.equal(route(f)[f.index].options[0][0], "Plasma");
  choose(f, "Plasma");
  const copy = structuredClone(f);
  assert.equal(choose(copy, "plasma-meta"), "");
  assert.equal(route(copy)[copy.index].id, "gpu");
  assert.equal(copy.answers.desktop, "Plasma");
  back(copy);
  assert.equal(choose(copy, "GNOME"), "");
  assert.equal(copy.answers.flavor, undefined);
  assert.equal(route(copy)[copy.index].id, "gpu");
});
test("canlı USB'de geçici Türkçe Q klavye açılabilir", () => {
  const f = start();
  advance(f, "uefi");
  assert.equal(choose(f, "loadkeys trq"), "");
  assert.equal(route(f)[f.index].id, "uefi");
  assert.equal(f.keymap, "trq");
  assert.equal(f.answers.locale, undefined);
  assert.equal(choose(f, route(f)[f.index].command), "");
  assert.equal(f.reading, "uefi");
});

test("İlk oturumda kişisel bellek ve ekran kartı görünür", () => {
  const f = start();
  const machine = profile({ ...sampleMachine(), card: "gtx16", ram: 24 });
  matchProfile(f.answers, machine);
  advance(f, "done", {
    hardware: "amd",
    graphics: "nvidia",
    family: "recent",
    gpu: "nvidia",
    backup: "erase",
  });
  const s = fresh();
  assert.equal(applySetup(f, s), true);
  assert.equal(s.ram, "24 GiB");
  assert.match(run(s, "lspci -k -d ::03xx"), /GTX 1660/);
});
