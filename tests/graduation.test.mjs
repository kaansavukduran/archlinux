import { test } from "node:test";
import assert from "node:assert/strict";
import {
  begin,
  step,
  act,
  latestMachine,
  finished,
} from "../site/maintenance.mjs";

const send = (s, ...commands) =>
  commands.forEach((line) => act(s, "command", line));
const source = { path: "Atolye18/not.txt", desktop: "Xfce" };
function backed(s) {
  send(s, "cat ~/" + s.path);
  act(s, "attach");
  send(s, "cp ~/" + s.path + " /mnt/yedek/", "cat /mnt/yedek/not.txt");
  act(s, "detach");
  act(s, "news");
}
function upgrade(s) {
  backed(s);
  send(s, "sudo pacman -Syu", "y", "pacman -Q linux", "uname -r");
  act(s, "reboot");
  send(s, "uname -r");
  act(s, "incident");
}
function restore(s) {
  act(s, "attach");
  send(
    s,
    "cat /mnt/yedek/not.txt",
    "cp /mnt/yedek/not.txt ~/" + s.path,
    "cat ~/" + s.path,
  );
  act(s, "detach");
}
test("Ustalık bilgisayarından yalnız ders dosyası ve masaüstü gelir", () => {
  const passed = {
    phase: "result",
    mode: "master",
    assisted: false,
    profile: "laptop",
    masters: { laptop: true, desktop: true },
    scenario: { file: source.path, desktop: "Xfce", hostname: "özel" },
  };
  assert.deepEqual(latestMachine(passed), source);
  for (const change of [
    { phase: "session" },
    { mode: "learn" },
    { assisted: true },
    { masters: {} },
    { scenario: { file: "../../özel", desktop: "Xfce" } },
  ])
    assert.equal(latestMachine({ ...passed, ...change }), undefined);
});
test("Kopyayı okumadan, diski ayırmadan ve haberleri incelemeden yükseltme yok", () => {
  const s = begin(false, source);
  send(
    s,
    "sudo pacman -Syu",
    "y",
    "cat ~/Atolye18/not.txt",
    "cp Atolye18/not.txt /mnt/yedek/not.txt",
  );
  assert.equal(s.pc.updated, false);
  assert.ok(!s.backup);
  act(s, "attach");
  send(s, "cp Atolye18/not.txt /mnt/yedek/not.txt");
  act(s, "detach");
  assert.ok(s.mounted);
  send(s, "cat /mnt/yedek/not.txt");
  act(s, "detach");
  send(s, "sudo pacman -Syu", "y");
  assert.equal(s.pc.updated, false);
  act(s, "news");
  send(s, "sudo pacman -Sy");
  assert.match(s.log.at(-1)[1], /Kısmi/);
  assert.equal(step(s), "update");
});
test("İptal, çevrimdışı onay ve yarım işlem başarı sayılmaz", () => {
  const s = begin(false);
  backed(s);
  send(s, "sudo pacman -Syu");
  act(s, "reboot");
  assert.ok(s.pc.pending);
  send(s, "n");
  assert.equal(step(s), "update");
  send(s, "sudo pacman -Syu");
  s.pc.online = false;
  send(s, "y");
  assert.equal(step(s), "update");
  s.pc.online = true;
  send(s, "uname -r", "pacman -Q linux", "sudo pacman -Syu", "y");
  act(s, "reboot");
  assert.ok(!s.pc.kernelUpgraded);
  send(s, "uname -r", "pacman -Q linux");
  assert.equal(step(s), "reboot");
  act(s, "reboot");
  assert.ok(s.pc.kernelUpgraded);
  act(s, "incident");
  assert.equal(step(s), "running");
});
test("Bozuk dosya yedeğin üzerine yazılamaz. Kaynak yerine geri gelen hedefi açmak gerekir", () => {
  const s = begin(false, source);
  upgrade(s);
  const saved = s.backup;
  act(s, "attach");
  send(s, "cp ~/Atolye18/not.txt /mnt/yedek/not.txt", "cat /mnt/yedek/not.txt");
  assert.ok(saved && saved !== s.pc.files[s.path]);
  assert.equal(s.backup, saved);
  send(s, "cp /mnt/yedek/not.txt ~/not.txt", "cat ~/not.txt");
  assert.equal(step(s), "restore");
  send(
    s,
    "cp /mnt/yedek/not.txt /home/ada/Atolye18/not.txt",
    "cat /mnt/yedek/not.txt",
  );
  assert.equal(step(s), "readBack");
  send(s, "cat Atolye18/not.txt");
  act(s, "detach");
  assert.equal(finished(s), true);
  s.pc.files[s.path] = "";
  assert.equal(finished(s), false);
});
test("Sekmeyi kapatma ve ipucu kullanma yardımsız sonuç üretmez", () => {
  let s = begin(false);
  backed(s);
  send(s, "sudo pacman -Syu");
  s = JSON.parse(JSON.stringify(s));
  assert.equal(step(s), "confirm");
  act(s, "hint");
  send(s, "y", "pacman -Q linux", "uname -r", "systemctl reboot", "uname -r");
  act(s, "incident");
  restore(s);
  assert.ok(finished(s));
  assert.ok(s.guided);
});
test("Yardımsız prova, yeni çekirdekle yeniden açılmayı ve aynı notun kurtarılmasını ister", () => {
  const s = begin(false);
  upgrade(s);
  restore(s);
  assert.ok(finished(s));
  assert.ok(!s.guided);
  assert.ok(s.pc.updated && s.pc.kernelUpgraded);
  assert.equal(s.pc.files[s.path], s.original);
  assert.ok(s.original);
});
test("Bağlı harici diskte göreli yollar, cmp farkı ve geri yükleme kanıtı", () => {
  const s = begin(true, source);
  const home = "~/" + s.path;
  send(s, "cat " + home);
  act(s, "attach");
  send(s, "cd /mnt/yedek", "pwd");
  assert.equal(s.log.at(-1)[1], "/mnt/yedek");
  send(s, "cp " + home + " .", "cmp " + home + " not.txt", "echo $?");
  assert.equal(s.log.at(-1)[1], "0");
  assert.equal(step(s), "verify");
  send(s, "cat not.txt");
  act(s, "detach");
  assert.equal(s.pc.cwd, "");
  act(s, "news");
  send(
    s,
    "sudo pacman -Syu",
    "y",
    "uname -r",
    "pacman -Q linux",
    "reboot",
    "uname -r",
  );
  act(s, "incident");
  act(s, "attach");
  send(s, "cmp " + home + " /mnt/yedek/not.txt", "echo $?");
  assert.equal(s.log.at(-1)[1], "1");
  assert.ok(!s.restored);
  send(
    s,
    "cat /mnt/yedek/not.txt",
    "cp /mnt/yedek/not.txt " + home,
    "cmp " + home + " /mnt/yedek/not.txt",
    "echo $?",
  );
  assert.equal(s.log.at(-1)[1], "0");
  assert.equal(step(s), "readBack");
  send(s, "cat " + home);
  act(s, "detach");
  assert.ok(finished(s));
});
