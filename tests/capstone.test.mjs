import { test } from "node:test";
import assert from "node:assert/strict";
import {
  startChallenge,
  challengeAction as act,
  handover,
  objectives,
} from "../site/capstone.mjs";
import { installerAction } from "../site/installer.mjs";
import { drivers } from "../site/graphics.mjs";

const type = (s, ...lines) => lines.forEach((line) => act(s, "command", line));
const openUSB = (s) => {
  act(s, "usb");
  act(s, "medium");
};
function prepare(s) {
  openUSB(s);
  type(
    s,
    "timedatectl",
    "cat /sys/firmware/efi/fw_platform_size",
    "lsblk -o MODEL,NAME,SIZE",
  );
  if (s.profile === "laptop")
    type(
      s,
      "iwctl",
      "device list",
      "station wlan0 scan",
      "station wlan0 get-networks",
      "station wlan0 connect Atolye",
      "exit",
    );
  type(s, "timedatectl", "ping -c 3 archlinux.org", "archinstall");
  assert.equal(s.phase, "install");
  assert.equal(s.ai.hints, false);
}
function install(s, driver, mode = "reboot") {
  const machine = s.ai;
  const keys = [
    "ok",
    "profile",
    "type",
    "desktop",
    s.profile === "laptop" ? "GNOME" : "Plasma",
    "!enter",
    ...(s.profile === "desktop" ? ["plasma-meta"] : []),
    "driver",
    driver,
    "back",
    "diskMenu",
    "layout",
    "auto",
    "/dev/nvme0n1",
    "!enter",
    "ext4",
    "no",
    "back",
    "auth",
    "users",
    "username",
    ":ada",
    "example",
    "same",
    "yes",
    "auth",
    "back",
    "network",
    "nm",
    "zone",
    "Europe/Istanbul",
    "confirm",
    "yes",
    "!tick",
    "!tick",
    "!tick",
    "!tick",
    "!tick",
    mode,
  ];
  for (const key of keys) {
    if (key.startsWith("!")) installerAction(machine, key.slice(1));
    else if (key.startsWith(":"))
      installerAction(machine, "submit", key.slice(1));
    else installerAction(machine, "click", key);
  }
  assert.equal(machine.page, "done");
  handover(s);
}
test("USB ve canlı ortamda serbest sıra, Wi-Fi ve yanlış komutlar", () => {
  const s = {};
  startChallenge(s, "laptop");
  act(s, "blank");
  assert.equal(s.phase, "boot");
  openUSB(s);
  type(s, "archinstall", "ping -c 1 archlinux.org");
  assert.equal(s.phase, "live");
  assert.equal(s.live.ping, undefined);
  type(s, "iwctl station wlan0 connect gizli-parola");
  assert.ok(!JSON.stringify(s).includes("gizli-parola"));
  type(s, "iwctl station wlan0 connect Atolye", "ping -c 1 archlinux.org");
  assert.ok(s.live.ping);
  type(s, "lsblk", "timedatectl status");
  assert.equal(s.live.disk, undefined);
  type(s, "lsblk -o SIZE,NAME,MODEL", "cat /sys/firmware/efi/fw_platform_size");
  assert.ok(Object.values(s.live).every(Boolean));
});
test("Yazma onayından önce tur kaydı tek başına puan vermez", () => {
  const s = {};
  startChallenge(s, "laptop");
  prepare(s);
  handover(s);
  assert.equal(s.phase, "install");
  assert.deepEqual(s.passed, {});
  install(s, drivers.open);
  assert.equal(s.phase, "report");
  assert.ok(objectives(s).some((x) => !x[1]));
  act(s, "restore");
  assert.equal(s.phase, "live");
  assert.equal(s.ai.config.desktop, "GNOME");
  type(s, "archinstall");
  for (const k of [
    "profile",
    "driver",
    drivers.nvidia,
    "back",
    "confirm",
    "yes",
  ])
    installerAction(s.ai, "click", k);
  for (let i = 0; i < 5; i++) installerAction(s.ai, "tick");
  installerAction(s.ai, "click", "exit");
  handover(s);
  assert.equal(s.phase, "eject");
  type(s, "reboot");
  assert.equal(s.phase, "restart");
});
function finish(s) {
  act(s, "remove");
  act(s, "internal");
  act(s, "login");
  if (s.profile === "laptop") act(s, "join");
  type(
    s,
    "whoami",
    "findmnt /",
    "lspci -k -d ::03xx",
    "sudo pacman -S tree",
    "y",
    "pacman -Q tree",
  );
  type(s, "mkdir Proje", "touch Proje/kuruldu.txt", "ls Proje");
  return act(s, "deliver");
}
test("İki bağımsız makine, alıştırma sayılmaz, yeniden yükleme kazanımları korur", () => {
  let s = {};
  startChallenge(s, "desktop");
  prepare(s);
  install(s, drivers.amd);
  act(s, "assist");
  assert.equal(finish(s), undefined);
  assert.equal(s.phase, "result");
  assert.deepEqual(s.passed, {});
  startChallenge(s, "desktop");
  prepare(s);
  install(s, drivers.open);
  assert.equal(finish(s), undefined);
  assert.deepEqual(s.passed, { desktop: true });
  startChallenge(s, "laptop");
  prepare(s);
  install(s, drivers.nvidia);
  s = structuredClone(s);
  assert.equal(finish(s), "capstone");
  assert.equal(act(s, "deliver"), undefined);
  assert.deepEqual(s.passed, { desktop: true, laptop: true });
});
test("Sahte tamamlama ve yanlış klasör, yarım paket, kurulum USB'si", () => {
  const s = {};
  startChallenge(s, "desktop");
  prepare(s);
  install(s, drivers.amd);
  act(s, "internal");
  assert.equal(s.phase, "restart");
  act(s, "remove");
  act(s, "internal");
  act(s, "login");
  type(
    s,
    "whoami",
    "findmnt /",
    "lspci -k -d ::03xx",
    "touch kuruldu.txt",
    "ls",
    "sudo pacman -S tree",
    "n",
    "pacman -Q tree",
  );
  act(s, "deliver");
  assert.equal(s.phase, "session");
  assert.deepEqual(s.passed, {});
  type(
    s,
    "mkdir Proje",
    "cd Proje",
    "touch kuruldu.txt",
    "ls",
    "sudo pacman -S tree",
    "y",
    "pacman -Q tree",
  );
  type(s, "sudo pacman -R tree", "y");
  act(s, "deliver");
  assert.equal(s.phase, "session");
  type(s, "sudo pacman -S tree", "y", "pacman -Q tree");
  act(s, "deliver");
  assert.deepEqual(s.passed, { desktop: true });
});
