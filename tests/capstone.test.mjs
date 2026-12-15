import { test } from "node:test";
import assert from "node:assert/strict";
import {
  startChallenge,
  challengeAction as act,
  handover,
  objectives,
} from "../site/capstone.mjs";
import { part, diskReport, mountReport, diskMenu } from "../site/mastery.mjs";
import { installerAction } from "../site/installer.mjs";
import { profile, sampleMachine } from "../site/machine.mjs";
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
    s.scenario.desktop,
    "!enter",
    ...(s.scenario.desktop === "Plasma" ? ["plasma-meta"] : []),
    "driver",
    driver,
    "back",
    "diskMenu",
    "layout",
    "auto",
    "/dev/" + (s.scenario.storage?.target.name || "nvme0n1"),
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
test("Klasör ve dosya adlarını karıştıran öğrenci aynı oturumda düzeltebilir", () => {
  const s = {};
  startChallenge(s, "desktop");
  prepare(s);
  install(s, drivers.amd);
  for (const action of ["remove", "internal", "login"]) act(s, action);
  type(s, "touch ./Proje");
  assert.match(s.history.at(-1)[1], /mkdir/);
  assert.ok(!Object.hasOwn(s.pc.files, "Proje"));
  type(s, "mkdir Proje", "mkdir -p ~/Proje/kuruldu.txt");
  assert.match(s.history.at(-1)[1], /touch/);
  type(s, "cd Proje", "touch kuruldu.txt", "ls");
  assert.equal(s.proof.file, true);
});
test("Aynı adlı başka dosyayı listelemek hedef klasörü kanıtlamaz", () => {
  const s = {};
  startChallenge(s, "desktop", { mode: "master" });
  inspect(s);
  const { storage, file, gpu } = s.scenario;
  act(s, "archive-" + part(storage.reserve.name, 1));
  install(s, drivers[gpu]);
  for (const action of ["remove", "internal", "login"]) act(s, action);
  const [dir, leaf] = file.split("/");
  type(
    s,
    "sudo pacman -S tree",
    "y",
    "mkdir " + dir,
    "touch " + file,
    "mkdir -p Proje/" + dir,
    "touch Proje/" + file,
    "cd " + dir,
  );
  for (const cmd of [
    "tree ~/Proje",
    "ls ../Proje/" + dir,
    "ls ~/Proje/" + file,
  ]) {
    type(s, cmd);
    assert.ok(s.history.at(-1)[1].includes(leaf), cmd);
    assert.ok(!s.proof.file, cmd);
  }
  for (const cmd of ["ls -la", "ls ../" + dir + "/", "tree .", "tree ~"]) {
    const attempt = structuredClone(s);
    type(attempt, cmd);
    assert.equal(attempt.proof.file, true, cmd);
  }
});
test("Kısmi güncelleme uyarı verir, yalnızca onaylanan tam yükseltme sistemi günceller", () => {
  const s = {};
  startChallenge(s, "desktop");
  prepare(s);
  install(s, drivers.amd);
  for (const action of ["remove", "internal", "login"]) act(s, action);
  for (const cmd of [
    "pacman -Sy",
    "sudo pacman -Sy",
    "pacman -Sy tree",
    "sudo pacman -Sy tree",
  ]) {
    type(s, cmd);
    assert.match(
      s.history.at(-1)[1],
      /Kısmi yükseltme riski.*sudo pacman -Syu/,
    );
    assert.equal(s.pc.pending, null);
    assert.equal(s.pc.updated, false);
    assert.ok(!s.pc.packages.includes("tree"));
    assert.ok(!s.proof.tree);
  }
  type(s, "sudo pacman -Syu", "n");
  assert.equal(s.pc.updated, false);
  type(s, "sudo pacman -Syu tree", "y", "pacman -Q tree");
  assert.equal(s.pc.updated, true);
  assert.equal(s.proof.tree, true);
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

function inspect(s) {
  const m = s.scenario;
  openUSB(s);
  if (m.network === "wifi")
    type(s, "iwctl station " + m.nic + " connect " + m.ssid);
  else if (m.fault === "cable") {
    type(s, "ip link");
    act(s, "cable");
  }
  type(
    s,
    "timedatectl set-ntp true",
    "timedatectl",
    "ping -c 3 archlinux.org",
    "cat /sys/firmware/efi/fw_platform_size",
    "lsblk -o NAME,SIZE,MODEL,SERIAL",
    "archinstall",
  );
  assert.equal(s.phase, "live");
  type(s, "lsblk -f", "archinstall");
  assert.equal(s.phase, "identify");
}
function finishRandom(s) {
  const m = s.scenario;
  act(s, "archive-" + part(m.storage.reserve.name, 1));
  assert.equal(s.phase, "install");
  install(s, drivers[m.gpu]);
  assert.equal(s.phase, "restart", JSON.stringify(objectives(s)));
  act(s, "remove");
  act(s, "internal");
  act(s, "login");
  if (m.network === "wifi") act(s, "join");
  const dir = m.file.split("/")[0];
  type(
    s,
    "whoami",
    "findmnt /",
    "lspci -k -d ::03xx",
    "sudo pacman -S tree",
    "y",
    "pacman -Q tree",
    "mkdir " + dir,
    "touch " + m.file,
    "ls " + dir,
  );
  act(s, "deliver");
  assert.equal(s.phase, "verify", JSON.stringify(objectives(s)));
  const stamp = act(s, "root-" + part(m.storage.target.name, 2));
  assert.equal(s.phase, "result");
  return stamp;
}
test("64 farklı kurulumda hedef, korunan disk, sürücü, bağlama noktası ve başarı kanıtı tutarlı", () => {
  let seed = 654,
    s = { vm: 3, passed: { laptop: true } };
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
  const seen = new Set();
  for (let i = 0; i < 64; i++) {
    const last = s.previousTarget;
    startChallenge(s, i % 2 ? "desktop" : "laptop", { mode: "master", random });
    const m = s.scenario;
    const { target, reserve, usb, order } = m.storage;
    seen.add(m.gpu);
    seen.add(m.nic);
    seen.add(m.fault);
    seen.add(m.desktop);
    assert.notEqual(target.name, last);
    assert.notEqual(target.serial, reserve.serial);
    assert.equal(target.size, reserve.size);
    assert.equal(target.model, reserve.model);
    assert.equal(new Set(order).size, 3);
    assert.deepEqual(
      diskMenu(m.storage).map(([id]) => id),
      order.map((id) => "/dev/" + id),
    );
    assert.ok(
      diskReport(m.storage, "lsblk -f").includes(part(reserve.name, 1)),
    );
    assert.ok(!mountReport(m.storage, "lsblk -f").includes("ARCH_USB"));
    assert.equal(
      mountReport(m.storage, "findmnt -no SOURCE /"),
      "/dev/" + part(target.name, 2),
    );
    assert.ok(mountReport(m.storage, "df -h").includes(part(target.name, 1)));
    assert.ok(!mountReport(m.storage, "df -h").includes(part(usb.name, 1)));
    inspect(s);
    s = JSON.parse(JSON.stringify(s));
    assert.equal(finishRandom(s), i === 1 ? "mastery" : undefined);
  }
  for (const id of [
    "nouveau",
    "nvidia",
    "open",
    "wlan0",
    "wlan1",
    "wlan2",
    "ntp",
    "cable",
    "wifi",
    "Plasma",
    "Xfce",
    "GNOME",
  ])
    assert.ok(seen.has(id), id);
  assert.deepEqual(s.masters, { desktop: true, laptop: true });
  assert.deepEqual(s.passed, { laptop: true });
  assert.equal(s.vm, 3);
});
test("Rehber, yardım veya yanlış koruma seçimi yardımsız başarı sayılmaz", () => {
  const s = {};
  for (const reason of ["learn", "assist", "blocked"]) {
    startChallenge(s, "desktop", {
      mode: reason === "learn" ? "learn" : "master",
    });
    inspect(s);
    if (reason === "assist") act(s, "assist");
    if (reason === "blocked") {
      act(s, "archive-" + part(s.scenario.storage.usb.name, 1));
      assert.equal(s.phase, "blocked");
      assert.equal(s.ai, undefined);
      act(s, "review");
      type(s, "archinstall");
    }
    finishRandom(s);
    assert.equal(s.assisted, true);
    assert.deepEqual(s.masters, {});
    assert.deepEqual(s.passed, {});
  }
});
test("Kişisel profil yalnız alıştırmada kullanılır, özel veri taşınmaz", () => {
  const s = {};
  const machine = {
    hardware: "amd",
    graphics: "hybrid",
    family: "older",
    kind: "laptop",
    ram: 8,
    secret: "özel veri",
  };
  startChallenge(s, "laptop", { machine });
  assert.equal(s.scenario.gpu, "nouveau");
  assert.equal(s.scenario.ram, 8);
  assert.equal(s.assisted, true);
  assert.ok(!JSON.stringify(s).includes(machine.secret));
  startChallenge(s, "desktop", { mode: "master", machine });
  assert.equal(s.personal, false);
  assert.equal(s.assisted, false);
  assert.ok(s.scenario.storage);
});

test("Arşiv, USB ve çoklu işaretleme yazdırmadan durur", () => {
  const s = {};
  startChallenge(s, "desktop", { mode: "master" });
  inspect(s);
  const { target, reserve, usb } = s.scenario.storage;
  act(s, "archive-" + part(reserve.name, 1));
  const click = (k) => installerAction(s.ai, "click", k);
  for (const id of ["ok", "diskMenu", "layout", "auto"]) click(id);
  for (const d of [reserve, usb]) {
    click("/dev/" + d.name);
    installerAction(s.ai, "enter");
    assert.equal(s.ai.page, "disks");
    assert.equal(s.ai.unsafe, true);
    click("/dev/" + target.name);
    installerAction(s.ai, "enter");
    assert.equal(s.ai.page, "disks");
    assert.ok(!s.ai.config.disk);
    click("/dev/" + target.name);
    click("/dev/" + d.name);
  }
  click("/dev/" + target.name);
  installerAction(s.ai, "enter");
  assert.equal(s.ai.page, "fs");
});

test("Kişisel kurulumda GTX 1660, kablolu dizüstü ve tüm bellek seçenekleri korunur", () => {
  for (const ram of [2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128]) {
    const machine = profile({
      ...sampleMachine(true),
      processor: "i7",
      card: "gtx16",
      wifi: "none",
      ram,
    });
    const s = {};
    startChallenge(s, "laptop", { machine });
    assert.equal(s.scenario.ram, ram);
    assert.equal(s.scenario.network, "wired");
    assert.equal(s.online, true);
    assert.match(s.scenario.equipment, /i7-13620H.*GTX 1660.*Ethernet/);
    openUSB(s);
    type(s, "lspci -k");
    assert.match(s.history.at(-1)[1], /GTX 1660/);
    type(s, "archinstall");
    assert.equal(s.ai.ram, ram);
    assert.equal(s.ai.wifi, false);
  }
});
test("Kablosuz masaüstü kendi ağına bağlanır, profil adı yalnız bilinen modellerden alınır", () => {
  const machine = profile({ ...sampleMachine(), wifi: "usb", card: "apu" });
  machine.cpuName = "bilinmeyen özel metin";
  const s = {};
  startChallenge(s, "desktop", { machine });
  assert.ok(!JSON.stringify(s).includes(machine.cpuName));
  assert.equal(s.online, false);
  openUSB(s);
  type(
    s,
    "iwctl",
    "device list",
    "station wlan0 scan",
    "station wlan0 get-networks",
    "station wlan0 connect Atolye",
    "exit",
    "archinstall",
  );
  assert.equal(s.ai.wifi, true);
});
