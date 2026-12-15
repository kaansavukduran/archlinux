import test from "node:test";
import assert from "node:assert/strict";
import {
  installerAction as act,
  initInstaller,
  installerChecks,
  installerView as view,
} from "../site/installer.mjs";

function visit(s, ...keys) {
  for (const value of keys) {
    if (value.startsWith(":")) act(s, "submit", value.slice(1));
    else if (value.startsWith("!")) act(s, value.slice(1));
    else {
      assert.ok(
        view(s).rows.some(([key]) => key === value),
        s.page + " -> " + value,
      );
      act(s, "click", value);
    }
  }
  return s;
}
const start = () => visit(initInstaller({}), "ok");
const disk = [
  "diskMenu",
  "layout",
  "auto",
  "/dev/nvme0n1",
  "!enter",
  "ext4",
  "no",
  "back",
];
const user = [
  "auth",
  "users",
  "username",
  ":ada",
  "example",
  "same",
  "yes",
  "auth",
  "back",
];
const plasma = [
  "profile",
  "type",
  "desktop",
  "Plasma",
  "!enter",
  "plasma-meta",
  "back",
];
test("Serbest kurucu bağlantı hatasından geri döner ve ana menünün 20 kalemini açar", () => {
  const s = initInstaller({}, { network: "wifi" });
  visit(s, "test", "retry");
  assert.equal(s.page, "offline");
  visit(s, "fix", "ok");
  assert.equal(view(s).rows.length, 20);
  for (const [key] of view(s).rows) {
    const copy = structuredClone(s);
    visit(copy, key);
    if (key === "confirm") assert.match(copy.message, /Disk configuration/);
    else assert.equal(copy.page, key);
  }
  visit(
    s,
    "zone",
    "Europe/Istanbul",
    "ntp",
    "no",
    "locale",
    "keymap",
    "trq",
    "lang",
    "tr_TR.UTF-8",
    "back",
    "pacman",
    "color",
    "yes",
    "back",
    "packages",
  );
  act(s, "filter", "tre");
  visit(s, "!mark", "!enter");
  assert.equal(s.config.zone, "Europe/Istanbul");
  assert.equal(s.config.ntp, false);
  assert.equal(s.config.keymap, "trq");
  assert.equal(s.config.locale, "tr_TR.UTF-8");
  assert.equal(s.config.color, true);
  assert.deepEqual(s.config.packages, ["tree"]);
});
test("Serbest kurucuda imleç ile işaretli disk farklıdır, çoklu yanlış seçim ve boş hedef geri alınabilir", () => {
  const s = visit(start(), "diskMenu", "layout", "auto", "!enter");
  assert.match(s.message, /fotoğraf/);
  visit(s, "/dev/sdb", "/dev/nvme0n1", "!enter");
  assert.match(s.message, /Birden çok/);
  assert.equal(s.config.disk, "");
  visit(s, "/dev/sdb", "!enter");
  assert.equal(s.page, "fs");
  visit(s, "!back");
  act(s, "focus", "/dev/nvme0n1");
  visit(s, "!enter", "btrfs", "yes", "Use compression");
  assert.equal(s.config.disk, "/dev/nvme0n1");
  assert.equal(s.config.subvol, true);
  assert.equal(s.config.compression, true);
});
test("Serbest kurucu gerçek parola istemez, sudo eksikliğini uyarıdan ayırır", () => {
  const s = visit(start(), ...disk, "auth", "users", "username", ":Ada");
  assert.match(s.message, /invalid/);
  visit(s, ":ada", "example", "different");
  assert.match(s.message, /eşleş|farklı/);
  assert.equal(view(s).input, undefined);
  visit(s, "example", "same", "no", "auth", "back", "confirm");
  assert.match(s.message, /sudo/);
  visit(s, "auth", "users", "edit", "sudo", "auth", "back");
  const checks = installerChecks(s.config);
  assert.equal(checks.errors.length, 0);
  assert.ok(checks.warnings.some((x) => x.includes("network")));
  visit(s, "confirm", "no");
  assert.equal(s.page, "main");
  assert.equal(s.config.user, "ada");
});
test("Serbest kurucuda KDE, zram, ağ, JSON özeti, No ve yarıda kesilen sayaç", () => {
  const s = visit(
    start(),
    ...plasma,
    ...user,
    ...disk,
    "swap",
    "yes",
    "zstd",
    "network",
    "nm",
    "apps",
    "audio",
    "PipeWire",
    "back",
    "confirm",
  );
  assert.equal(s.config.flavor, "plasma-meta");
  assert.equal(s.config.greeter, "plasma-login-manager");
  assert.equal(s.config.network, "nm");
  assert.match(view(s).log, /"wipe": true/);
  visit(s, "no", "confirm", "yes", "!tick", "!back", "yes");
  assert.equal(s.page, "main");
  visit(s, "confirm", "yes");
  const t = initInstaller(JSON.parse(JSON.stringify(s)));
  assert.equal(t.page, "confirm");
  visit(t, "yes", "!tick", "!tick", "!tick", "!tick", "!tick", "reboot");
  assert.equal(t.page, "done");
  assert.equal(act(t, "click", "complete"), "complete");
  assert.equal(t.mode, "reboot");
});
test("Serbest kurucuda kaydı geri alıp metin oturumu ve chroot dönüşünü deneyebilirsin", () => {
  const s = visit(
    start(),
    ...disk,
    ...user,
    "save",
    "safe",
    "hostname",
    ":yeni",
    "save",
    "restore",
  );
  assert.equal(s.config.hostname, "archlinux");
  visit(
    s,
    "confirm",
    "yes",
    "!tick",
    "!tick",
    "!tick",
    "!tick",
    "!tick",
    "chroot",
    "exit",
  );
  assert.equal(s.mode, "exit");
  assert.equal(s.page, "done");
  visit(s, "again", "yes");
  assert.equal(s.page, "check");
  assert.equal(s.config.user, "");
  assert.equal(s.copy, undefined);
});
test("Serbest kurucuda boş çoklu seçimde Enter imleci kullanır, Esc geri alır", () => {
  const s = visit(start(), "packages");
  act(s, "filter", "fire");
  visit(s, "!enter");
  assert.deepEqual(s.config.packages, ["firefox"]);
  visit(s, "packages", "firefox", "!back");
  assert.deepEqual(s.config.packages, ["firefox"]);
});

test("serbest provada AMD işlemci NVIDIA seçimini engellemez", () => {
  const s = initInstaller(
    {},
    { hardware: "amd", graphics: "hybrid", family: "recent" },
  );
  const driver = "Nvidia (open kernel module for newer GPUs, Turing+)";
  visit(s, "ok", ...plasma, "profile", "driver", driver);
  assert.equal(s.config.driver, driver);
  visit(s, "back", "abort", "yes", "ok", ...plasma, "profile", "driver");
  assert.match(view(s).tip, /NVIDIA/);
  visit(s, driver);
  assert.equal(s.config.driver, driver);
  initInstaller(s, { hardware: "intel", graphics: "nvidia", family: "older" });
  visit(s, "driver", driver);
  assert.equal(s.page, "driver");
  assert.match(s.message, /Turing/);
  visit(s, "Nvidia (open-source nouveau driver)");
  assert.match(s.config.driver, /nouveau/);
});

test("Sınavda Türkçe etiketleri açmak yardım almaya sayılmaz", () => {
  const s = start();
  s.hints = false;
  visit(s, "language", "Türkçe");
  assert.equal(s.hints, false);
  assert.equal(view(s).rows.find((row) => row[0] === "language")[3], "Türkçe");
  act(s, "hints");
  assert.equal(s.hints, true);
  visit(s, "language", "English");
  assert.equal(s.hints, true);
});
