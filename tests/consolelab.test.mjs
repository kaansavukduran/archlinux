import { test } from "node:test";
import assert from "node:assert/strict";
import {
  execute,
  initConsole,
  restartConsole,
  saveNote,
  tabComplete,
} from "../site/consolelab.mjs";
import { explore, labRun } from "../site/explorer.mjs";

function setup() {
  const s = {},
    workspace = {},
    pc = initConsole(s, workspace);
  const send = (...cmds) => cmds.map((cmd) => execute(s, pc, cmd)).at(-1);
  return { pc, workspace, s, send };
}
test("Tamamlama yalnız görünen adları önerir. Zsh kabuğu alt süreçtir", () => {
  const { pc, s, send } = setup();
  assert.equal(tabComplete(pc, "ca").line, "cat ");
  assert.equal(tabComplete(pc, "cd Bel").line, "cd Belgeler/");
  assert.equal(tabComplete(pc, "cat /etc/host").line, "cat /etc/hostname ");
  assert.equal(
    tabComplete(pc, "systemctl status bl").line,
    "systemctl status bluetooth ",
  );
  assert.equal(send("zsh", "echo $SHELL"), "/bin/bash");
  assert.equal(send("echo $0"), "zsh");
  send("exit");
  assert.ok(s.passed.shells);
  assert.equal(send("echo $0"), "bash");
  assert.match(send("history"), /echo \$0/);
});
test("Farklı hesap ve dosya sahibi izinleri ayrı", () => {
  const { send, s } = setup();
  send("id", "echo içerik > ozel.txt", "chmod 644 ozel.txt");
  assert.equal(send("sudo -u ece cat ozel.txt"), "içerik");
  send("chmod 600 ozel.txt", "ls -l ozel.txt");
  assert.match(send("sudo -u ece cat ozel.txt"), /Permission denied/);
  assert.equal(send("cat ozel.txt"), "içerik");
  assert.ok(s.passed.users);
  send("chmod 400 ozel.txt");
  assert.match(send("echo yanlış > ozel.txt"), /Permission denied/);
  assert.equal(send("cat ozel.txt"), "içerik");
});
test("Düzenleyici taslağı, kayıt ve iki görünüm", () => {
  const { pc, workspace, s, send } = setup();
  send("nano satirlar.txt");
  s.editor.text = "Bir\nİki";
  assert.equal(pc.files["satirlar.txt"], undefined);
  const state = structuredClone(s);
  assert.match(saveNote(state, pc), /Kaydedildi/);
  state.editor = null;
  execute(state, pc, "cat satirlar.txt");
  assert.ok(state.passed.editor);
  const e = {};
  explore(e, workspace.pc, "open", "/home/ada/satirlar.txt");
  assert.equal(e.log.at(-1)[1], "Bir\nİki");
});
test("Boru ve yönlendirmede tırnaklar, yazma ve hatalı komut", () => {
  const { send, s, pc } = setup();
  send("echo 'örnek > |' > örnek");
  assert.equal(send("cat örnek"), "örnek > |");
  send(
    "echo Mavi > renkler.txt",
    "echo Mor >> renkler.txt",
    "echo Mavi >> renkler.txt",
  );
  assert.equal(send("cat renkler.txt | grep -i mavi | wc -l"), "2");
  send("cat renkler.txt | sort | uniq > liste.txt");
  assert.equal(send("wc -l liste.txt"), "2 liste.txt");
  assert.ok(s.passed.pipe);
  assert.match(send("echo yok > /etc/hostname"), /Permission/);
  assert.match(send("echo deneme | > liste.txt"), /Eksik/);
  assert.equal(pc.files["liste.txt"], "Mavi\nMor");
  send("cat kayıp > liste.txt");
  assert.equal(pc.files["liste.txt"], "Mavi\nMor");
  assert.equal(labRun(pc, "cat /etc/hostname"), "arch");
});
test("Süreçler ve hizmet başlangıcı birbirinden bağımsızdır", () => {
  const { send, s } = setup();
  assert.match(send("kill 1"), /yok/);
  send("sleep 300 &", "ps", "kill 2401", "ps");
  assert.ok(s.passed.process);
  assert.match(send("systemctl start bluetooth"), /denied/);
  assert.equal(
    send("sudo systemctl start bluetooth", "systemctl is-enabled bluetooth"),
    "disabled",
  );
  assert.equal(send("systemctl is-active bluetooth"), "active");
  send(
    "sudo systemctl enable bluetooth",
    "journalctl -u bluetooth",
    "systemctl status bluetooth",
  );
  assert.ok(s.passed.service);
  assert.equal(
    send("sudo systemctl stop bluetooth", "systemctl is-enabled bluetooth"),
    "enabled",
  );
  assert.equal(send("systemctl is-active bluetooth"), "inactive");
});
test("Paket onayı diğer çalışmanın durumunu kilitlemez", () => {
  const { send, pc, s } = setup();
  send("sudo pacman -Syu");
  assert.ok(s.pending && !pc.pending);
  assert.equal(labRun(pc, "pwd"), "/home/ada");
  send("n", "pacman -Q linux");
  assert.ok(!s.passed.update);
  send("sudo pacman -Syu", "y", "pacman -Q linux");
  assert.ok(s.passed.update);
});

test("Çekirdek yeniden açılışta değişir, dosyalar ve açılış hizmetleri korunur", () => {
  const { s, pc, send } = setup();
  send("touch ~/kayit", "sudo systemctl enable bluetooth", "sudo pacman -Syu");
  assert.equal(restartConsole(s, pc), false);
  send("y");
  assert.match(send("uname -r"), /7.3.7/);
  assert.equal(restartConsole(s, pc), true);
  assert.match(send("uname -r"), /7.3.8/);
  assert.equal(s.services.bluetooth.on, true);
  assert.ok(Object.hasOwn(pc.files, "kayit"));
});
