import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clinicLessons,
  createCase,
  clinicStage,
  actCase,
} from "../site/clinic.mjs";
function next(c) {
  const { step } = clinicStage(c);
  if (step.command) return { command: step.command };
  if (step.key === "login") return { button: c.variant ? "plasma" : "gnome" };
  if (step.key === "updated") return { button: "y" };
  if (step.key === "merge")
    return { button: "merge", parallel: c.variant ? "4" : "5", color: true };
  return { button: step.buttons[0][0] };
}
function reach(c, key) {
  for (let i = 0; i < 14 && !c.passed; i++) {
    if (clinicStage(c).step.key === key) return;
    assert.equal(actCase(c, next(c)), "");
  }
  assert.equal(c.passed, true);
}
test("Sekiz vaka hem ilk hem farklı örnekte tamamlanır, ara kayıt okunabilir", () => {
  assert.equal(new Set(clinicLessons.map((l) => l.id)).size, 8);
  for (const { id } of clinicLessons)
    for (const v of [0, 1]) {
      const c = createCase(id, v, !!v);
      assert.equal(actCase(c, next(c)), "");
      const saved = JSON.parse(JSON.stringify(c));
      reach(saved);
      const s = clinicStage(saved);
      assert.equal(s.count, s.total);
      assert.equal(saved.passed, true);
      assert.equal(c.passed, false);
    }
});
test("DNS öncesi ad çözülmez. Parola veya kişisel metin komut geçmişine girmez", () => {
  const c = createCase("clinic-dns");
  actCase(c, { command: "getent hosts archlinux.org" });
  assert.equal(c.history.at(-1).silent, true);
  assert.ok(actCase(c, { command: "gizli-bir-deger" }));
  assert.ok(!JSON.stringify(c).includes("gizli-bir-deger"));
  reach(c);
  assert.match(c.history.at(-1).out, /archlinux.org/);
});
test("Şimdi çalıştırmak açılışa eklemez. enable --now ikisini de yapar", () => {
  for (const together of [false, true]) {
    const c = createCase("clinic-service");
    reach(c, "started");
    actCase(c, {
      command:
        "sudo systemctl " +
        (together ? "enable --now" : "start") +
        " NetworkManager.service",
    });
    assert.equal(c.flags.started, true);
    assert.equal(!!c.flags.enabled, together);
    actCase(c, { command: "systemctl is-enabled NetworkManager" });
    assert.equal(c.history.at(-1).out, together ? "enabled" : "disabled");
    reach(c);
  }
});
test("Güncelleme vazgeçme ve hatalı birleştirme güvenle tekrar edilir", () => {
  const c = createCase("clinic-maintenance");
  assert.ok(actCase(c, { command: "sudo pacman -Sy" }));
  reach(c, "updated");
  actCase(c, { button: "n" });
  assert.equal(clinicStage(c).step.key, "pending");
  reach(c, "merge");
  assert.ok(actCase(c, { button: "merge", color: false, parallel: "5" }));
  assert.ok(actCase(c, { button: "merge", color: true, parallel: "2" }));
  assert.equal(clinicStage(c).step.key, "merge");
  reach(c);
});
test("Kayıp canlandırması ancak kopyayı doğruladıktan sonra açılır", () => {
  const c = createCase("clinic-backup");
  assert.ok(actCase(c, { button: "loss" }));
  assert.equal(c.flags.lost, undefined);
  reach(c, "restored");
  actCase(c, { command: "cat notum.txt" });
  assert.match(c.history.at(-1).out, /No such file/);
  reach(c);
  assert.equal(c.history.at(-1).out, c.history[0].out);
});
test("Eski oturum geri döndürür, kurulu masaüstü açılır", () => {
  const c = createCase("clinic-session");
  reach(c, "login");
  actCase(c, { button: "plasma" });
  assert.equal(clinicStage(c).step.key, "login");
  reach(c);
  assert.equal(c.history.at(-1).out, "GNOME");
});
test("Farklı ağ arızaları farklı bulgu verir, salt okuma sorunu düzeltmez", () => {
  for (const fault of ["wifi", "route", "dns"]) {
    const c = createCase("clinic-" + fault);
    actCase(c, { command: "ping -c 3 1.1.1.1" });
    assert.match(
      c.history.at(-1).out,
      fault === "dns" ? /3 received/ : /unreachable/,
    );
    actCase(c, { command: "nmcli device status" });
    assert.match(
      c.history.at(-1).out,
      fault === "wifi" ? /unavailable/ : /connected/,
    );
    assert.equal(c.passed, false);
    reach(c);
    assert.equal(c.flags.connected, true);
  }
});
