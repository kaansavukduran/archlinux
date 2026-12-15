import { test } from "node:test";
import assert from "node:assert/strict";
import {
  recoveryCases,
  recoveryView,
  recoveryStep,
} from "../site/recovery.mjs";

const start = (id = 0) => {
  const s = {};
  assert.equal(recoveryStep(s, "case", id), "");
  return s;
};
function solve(s) {
  for (let count = 0; count < 40; count++) {
    const v = recoveryView(s);
    if (!v.step) return;
    const { cmd, choices } = v.step;
    if (cmd) {
      const old = structuredClone(s);
      assert.ok(recoveryStep(s, "command", "pacman -Sy"));
      assert.ok(recoveryStep(s, "command", "mkfs.ext4 /dev/sda1"));
      assert.deepEqual(s, old);
      assert.equal(recoveryStep(s, "command", "  " + cmd + " "), "");
    } else {
      for (const [id, , error] of choices.filter((c) => c[2])) {
        const old = structuredClone(s);
        assert.equal(recoveryStep(s, "choose", id), error);
        assert.deepEqual(s, old);
      }
      assert.equal(
        recoveryStep(
          s,
          "choose",
          choices.find((c) => c[0] !== "cancel" && !c[2])[0],
        ),
        "",
      );
    }
    Object.assign(s, JSON.parse(JSON.stringify(s)));
  }
  assert.fail("route did not end");
}
test("Üç ayrı arızanın doğrulaması yapılmadan başarı kaydı yok", () => {
  const s = start();
  assert.equal(recoveryCases.length, 3);
  for (const [passed, id] of [1, 2, 0].entries()) {
    recoveryStep(s, "case", id);
    assert.equal(recoveryView(s).passed, passed);
    solve(s);
    assert.equal(recoveryView(s).step, undefined);
  }
  assert.equal(recoveryView(s).passed, 3);
  recoveryStep(s, "again");
  assert.ok(recoveryView(s).step);
  solve(s);
  assert.equal(recoveryView(s).passed, 3);
});
test("Hatalı komut, geri alma ve başka derse geçiş kayıtları korur", () => {
  const s = start(2);
  assert.ok(recoveryStep(s, "choose", "format"));
  assert.equal(recoveryStep(s, "choose", "usb"), "");
  assert.equal(recoveryStep(s, "command", "lsblk -f"), "");
  assert.equal(
    recoveryStep(s, "command", "mount /dev/sdb1 /mnt").includes("USB"),
    true,
  );
  recoveryStep(s, "list");
  recoveryStep(s, "case", 1);
  solve(s);
  recoveryStep(s, "case", 2);
  assert.equal(recoveryView(s).at, 2);
  assert.equal(recoveryStep(s, "back"), "");
  assert.equal(recoveryView(s).at, 1);
  assert.equal(recoveryView(s).passed, 1);
  assert.ok(recoveryStep(s, "choose", "usb"));
});
test("En son adımın sahtesi görev vermez, kısmi yükseltme engellenir", () => {
  const s = start(0);
  recoveryStep(s, "choose", "fetch");
  assert.match(recoveryStep(s, "command", "sudo pacman -Sy nano"), /kısmi/i);
  assert.ok(recoveryStep(s, "choose", "done"));
  assert.ok(recoveryStep(s, "case", 99));
  assert.equal(recoveryView(s).passed, 0);
});

test("Pacman işlemini iptal etmek onay vermez, işlem komutuna döner", () => {
  for (const [id, index] of [
    [0, 5],
    [1, 5],
    [1, 9],
  ]) {
    const s = { active: id, positions: { [id]: index } };
    assert.equal(
      recoveryStep(
        s,
        index === 9 ? "command" : "choose",
        index === 9 ? "n" : "cancel",
      ),
      "",
    );
    assert.equal(recoveryView(s).at, index - 1);
    assert.equal(recoveryView(s).passed, 0);
    solve(s);
    assert.equal(recoveryView(s).passed, 1);
  }
});
