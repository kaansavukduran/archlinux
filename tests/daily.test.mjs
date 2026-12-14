import test from "node:test";
import assert from "node:assert/strict";
import { dailyAction, newDailyTask, dailyCommand } from "../site/daily.mjs";
for (const [id, t] of [
  ["daily-plasma", "14:30"],
  ["daily-gnome", "11.15"],
  ["daily-xfce", "20.45"],
]) {
  test(id + " PDF, belge, arşiv ve tekrar takılan sürücüdeki kopya", () => {
    let s = newDailyTask();
    const act = (k, i) => dailyAction(id, s, k, i);
    assert.notEqual(act("save", t), true);
    assert.equal(s.saved, undefined);
    act("download");
    act("pdf");
    act("edit");
    act("save", t);
    act("zip");
    act("copy");
    act("folder-2");
    act("paste");
    assert.notEqual(act("verify"), true);
    act("eject");
    act("attach");
    if (id === "daily-gnome") {
      assert.notEqual(act("verify"), true);
      act("space");
      act("space");
    }
    s = JSON.parse(JSON.stringify(s));
    act("inspect");
    assert.equal(act("verify"), true);
    act("save", "Saat " + t);
    assert.notEqual(act("verify"), true);
  });
}
test("kaynaklar incelenmeden kurulum yok, iptal paket eklemez", () => {
  const s = newDailyTask();
  const act = (k) => dailyAction("daily-sources", s, k);
  act("repo");
  act("install");
  assert.equal(s.installed, undefined);
  for (const n of [0, 1, 2]) {
    act("catalog-" + n);
    act("review-" + n);
  }
  act("repo");
  act("cancel");
  act("install");
  assert.equal(s.installed, undefined);
  act("repo");
  assert.equal(act("install"), true);
});
test("iki satırı bul, çalıştığını doğrula ve zamanlayıcıyı durdur", () => {
  const s = newDailyTask();
  const run = (c) => dailyCommand(s, c);
  const ctl = (c) => run("systemctl --user " + c);
  run("journalctl --user -b | grep hata");
  assert.equal(s.filtered, undefined);
  run("journalctl --user -b|grep -i hata");
  assert.equal(s.filtered, true);
  dailyAction("daily-pipe", s, "prepare");
  ctl("daemon-reload");
  ctl("enable --now ozet.timer");
  ctl("list-timers");
  dailyAction("daily-pipe", s, "tick");
  run("journalctl --user -u ozet.service");
  assert.notEqual(ctl("is-active ozet.timer"), true);
  ctl("disable --now ozet.timer");
  assert.equal(ctl("is-active ozet.timer"), true);
});
test("tek ekran uyumsuzluğu, yedek, geri dönüş ve belge denetimi", () => {
  const s = newDailyTask();
  const act = (k) => dailyAction("daily-settings", s, k);
  act("backup");
  act("theme");
  act("monitors");
  act("apply");
  assert.equal(s.targetTheme, "light");
  act("monitors");
  act("apply");
  assert.equal(s.targetTheme, "dark");
  act("restore");
  assert.equal(act("read"), true);
});
for (const dm of ["gdm", "lightdm"]) {
  test(
    dm + " • oturum kapatma, aynı hesap ve ikinci masaüstünde kayıtlı not",
    () => {
      let s = newDailyTask();
      const a = (k) => dailyAction("daily-session", s, k);
      a("dm-" + dm);
      a("lock");
      a("resume");
      a("switch");
      a("resume");
      assert.equal(s.changed, true);
      assert.equal(s.running, "GNOME");
      a("logout");
      a("discard");
      a("ada");
      a("choose-session");
      a("use-Xfce");
      a("enter-session");
      assert.notEqual(a("open-text"), true);
      a("redo-edit");
      a("logout");
      a("abort-logout");
      a("save-text");
      a("logout");
      a("logout-now");
      assert.equal(s.running, null);
      assert.equal(s.fileOpen, false);
      a("wrong-account");
      assert.equal(s.loginStep, "user");
      a("ada");
      a("choose-session");
      a("use-Xfce");
      s = structuredClone(s);
      a("enter-session");
      assert.equal(s.running, "Xfce");
      assert.equal(a("open-text"), true);
    },
  );
}
