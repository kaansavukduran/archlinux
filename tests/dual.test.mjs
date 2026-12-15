import test from "node:test";
import assert from "node:assert/strict";
import { startDual, dualAct, resumeDual, diskLayout } from "../site/dual.mjs";
const run = (s, actions) =>
  actions.split(" ").forEach((token) => {
    const [key, value] = token.split("=");
    assert.equal(dualAct(s, key, value), "", token);
  });
const before = "stop power win shrink";
const after = "leave uefi free root esp systemd";
test("Kurtarma kaydı belirsizse işlem yok, yanlış bölüme izin yok", () => {
  const s = startDual();
  assert.match(dualAct(s, "risk"), /anahtar/);
  assert.ok(dualAct(s, "apply"));
  assert.equal(s.step, "guard");
  run(s, "stop power");
  for (const id of ["efi", "msr", "recovery"]) assert.ok(dualAct(s, id));
  run(s, "win");
  assert.match(dualAct(s, "remove"), /Windows/);
  assert.equal(s.size, 0);
});
test("Küçültme sınırı ve korunmuş bölümler, gerçek adres sırası", () => {
  for (const size of [65536, 98304, 163840]) {
    const s = startDual();
    run(s, before);
    for (const bad of [
      0,
      128,
      32768,
      999999,
      99999,
      NaN,
      "-98304",
      [98304],
      "96 GiB",
    ])
      assert.ok(dualAct(s, "resize", bad));
    run(s, "resize=" + size);
    const parts = diskLayout(s);
    assert.equal(
      parts.reduce((sum, p) => sum + p.mib, 0),
      512 * 1024,
    );
    assert.deepEqual(
      parts.map((p) => p.mib),
      [1024, 16, 510 * 1024 - size, size, 1008],
    );
    assert.equal(parts[3].id, "free");
    assert.ok(dualAct(s, "back"));
    run(s, "leave");
    assert.match(dualAct(s, "legacy"), /UEFI/);
    run(s, "uefi");
    assert.match(dualAct(s, "win"), /Windows/);
    run(s, "free root");
    assert.match(dualAct(s, "format"), /EFI/);
    run(s, "esp");
    assert.ok(dualAct(s, "bios"));
    run(s, "systemd");
    assert.equal(s.applied, false);
    run(s, "edit root esp systemd apply");
    assert.equal(s.applied, true);
    assert.equal(diskLayout(s)[3].id, "linux");
    assert.ok(dualAct(s, "back"));
  }
});
test("Her iki sırada yalnızca iki başlangıç kanıtı başarı sayılır", () => {
  for (const verify of [
    "arch p5 restart windows document",
    "windows document restart arch p5",
  ]) {
    let s = startDual();
    for (const token of (
      before +
      " resize=98304 " +
      after +
      " apply linuxBoot " +
      verify
    ).split(" ")) {
      assert.notEqual(s.step, "done");
      if (s.step === "arch") assert.ok(dualAct(s, "p1"));
      if (s.step === "windows") assert.ok(dualAct(s, "desktop"));
      run(s, token);
      s = resumeDual(structuredClone(s));
    }
    assert.equal(s.step, "done");
    assert.ok(s.arch && s.windows);
    run(s, "retry");
    assert.equal(s.step, "guard");
  }
});
test("Yarım kayıtta geçersiz işlem yapılmaz, son geçerli adım ve düzeltme korunur", () => {
  const s = startDual();
  run(s, before + " resize=98304 leave uefi free root");
  run(s, "back");
  assert.equal(s.step, "mount");
  const copy = resumeDual({
    ...s,
    path: [...s.path, ["apply"], ["<script>"]],
    size: 1234,
  });
  assert.equal(copy.step, "mount");
  assert.equal(copy.size, 98304);
  assert.equal(copy.applied, false);
});
