import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, run, save, install, boot, lessons } from "../site/model.mjs";
test("not, disk ve terminal aynı dosyayı okur", () => {
  const s = fresh();
  assert.equal(save(s, ""), false);
  assert.equal(save(s, "merhaba"), true);
  s.draft = "kaydedilmedi";
  boot(s);
  assert.equal(run(s, "cat notum.txt"), "merhaba");
  assert.equal(s.draft, "merhaba");
  assert.match(run(s, "ls"), /notum.txt/);
});
test("korunan disk ve ISO değişmez, boş disk seçimi kalıcıdır", () => {
  let s = fresh();
  s.cpu = "AMD";
  for (const disk of ["sda", "sdb", null]) {
    assert.equal(install(s, disk), false);
    assert.equal(s.installed, false);
  }
  assert.equal(install(s, "nvme0n1"), true);
  boot(s);
  assert.equal(s.installed, true);
  assert.equal(s.online, false);
});
test("yetki ve onay gereklidir, iptalde paket kurulmaz", () => {
  const s = fresh();
  assert.match(run(s, "pacman -S tree"), /root/);
  run(s, "sudo pacman -S tree");
  run(s, "n");
  assert.match(run(s, "pacman -Q tree"), /not found/);
  run(s, "sudo pacman -S tree");
  run(s, "y");
  assert.match(run(s, "pacman -Q tree"), /^tree /);
});
test("tam güncelleme bağlantı ve onay gerektirir", () => {
  const s = fresh();
  run(s, "sudo pacman -Sy");
  assert.equal(s.pending, null);
  s.online = false;
  run(s, "sudo pacman -Syu");
  assert.equal(s.pending, null);
  s.online = true;
  run(s, "sudo pacman -Syu");
  run(s, "n");
  assert.equal(s.updated, false);
  run(s, "sudo pacman -Syu");
  run(s, "y");
  assert.equal(s.updated, true);
});
test("desteklenmeyen girdi etkisizdir", () => {
  const s = fresh(),
    before = structuredClone(s);
  run(s, "ls && test");
  assert.deepEqual(s, before);
});
test("tüm görevlerin kanıtı başlangıçta eksik", () => {
  const s = fresh();
  assert.ok(lessons.length >= 8);
  assert.ok(lessons.every((l) => !l.done(s)));
});
test("değişiklik yapılmadan yeniden açmak bellek dersini geçirmez", () => {
  const s = fresh();
  save(s, "Not");
  boot(s);
  s.read = true;
  assert.ok(!lessons[1].done(s));
});
test("bir dosya başka klasöre taşınmadan kopyalanabilir", () => {
  const s = fresh();
  save(s, "Kalıcı");
  run(s, "mkdir Projeler");
  run(s, "cp notum.txt Projeler/");
  run(s, "cd Projeler");
  assert.equal(run(s, "cat notum.txt"), "Kalıcı");
  assert.equal(run(s, "cat ../notum.txt"), "Kalıcı");
  assert.equal(s.practice, true);
});
