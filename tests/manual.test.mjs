import { test } from "node:test";
import assert from "node:assert/strict";
import { newManual, manualTasks, manualAct } from "../site/manual.mjs";
function current(s) {
  return manualTasks(s)[s.step];
}
function proceed(s) {
  const t = current(s);
  const value = t.sample || t.line || t.choices.find((x) => !x[2])[0];
  const r = manualAct(s, value);
  assert.equal(r.error, undefined, t.id + " " + r.error);
  return r;
}
function advance(s, id) {
  for (let i = 0; i < 60; i++) {
    if (current(s)?.id === id) return;
    proceed(s);
  }
  assert.fail("unreachable step " + id);
}
for (const mode of ["start", "btrfs", "solo", "rescue"]) {
  test("Elle kurulum · " + mode + " → USB yokken oturum", () => {
    let s = newManual(mode),
      r;
    for (let i = 0; i < 60 && current(s); i++) {
      s = JSON.parse(JSON.stringify(s));
      r = proceed(s);
    }
    assert.ok(r.done);
    assert.equal(s.context, "installed");
    assert.equal(s.usb, false);
    assert.equal(s.fstab, 1);
    assert.equal(s.network, true);
    assert.equal(s.mounts.includes("/home"), mode === "btrfs");
    assert.ok(
      s.packages.includes(
        mode === "solo" || mode === "rescue" ? "amd-ucode" : "intel-ucode",
      ),
    );
    if (mode === "rescue") assert.match(r.output, /notum duruyor/);
  });
}
test("İzin kaydı olmadan ve yanlış diskte ilerleme yok", () => {
  const s = newManual();
  advance(s, "pause");
  assert.ok(manualAct(s, "blank").error);
  assert.equal(s.gpt, false);
  proceed(s);
  assert.ok(manualAct(s, "sda").error);
  assert.equal(s.gpt, false);
  assert.ok(manualAct(s, "sdb").error);
  assert.equal(s.target, undefined);
});
test("Hedef, bağlantılar ve alt birim denetimleri", () => {
  const s = newManual("btrfs");
  advance(s, "root");
  assert.ok(manualAct(s, "mount /dev/nvme0n1p1 /mnt/boot").error);
  assert.equal(s.mounts.length, 0);
  advance(s, "packages");
  assert.match(manualAct(s, "findmnt -R /mnt").output, /subvol|@home/);
  assert.ok(manualAct(s, "pacstrap -K /mnt base linux").error);
  assert.equal(s.packages.length, 0);
  const list = current(s).sample.split(" ");
  assert.ok(
    manualAct(s, list.slice(0, 3).concat(list.slice(3).reverse()).join(" "))
      .output,
  );
  assert.ok(s.packages.includes("btrfs-progs"));
});
test("fstab ikinci kez eklenirse önce hatayı düzelt", () => {
  const s = newManual("start");
  advance(s, "chroot");
  assert.ok(manualAct(s, "genfstab -U /mnt >> /mnt/etc/fstab").error);
  assert.equal(s.fstab, 2);
  proceed(s);
  assert.ok(manualAct(s, "valid").error);
  proceed(s);
  assert.equal(s.fstab, 1);
  assert.equal(current(s).id, "chroot");
});
test("Özel girişler kaydedilmez, yanlış kök kurtarma sayılmaz", () => {
  const s = newManual("rescue");
  advance(s, "fix");
  assert.ok(manualAct(s, "old").error);
  assert.ok(manualAct(s, "efiUUID").error);
  assert.equal(current(s).id, "fix");
  assert.ok(manualAct(s, "<script>örnek</script>").error);
  assert.doesNotMatch(JSON.stringify(s), /script>/);
  proceed(s);
  assert.notEqual(s.entry, "");
});
