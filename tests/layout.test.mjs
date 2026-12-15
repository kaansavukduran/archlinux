import test from "node:test";
import assert from "node:assert/strict";
import { newLayout, sections, layoutAction as act } from "../site/layout.mjs";

function run(s, keys) {
  for (const k of keys.split(" ")) {
    assert.equal(act(s, k), undefined, k + " · " + s.stage);
    for (let n = 0; n < s.disks.length; n++) {
      const parts = sections(s, n);
      assert.equal(
        parts.reduce((a, b) => a + b.size, 0),
        s.disks[n].size,
      );
      assert.ok(parts.every((p) => p.size > 0));
    }
  }
}
test("Dolu veya kimliği belirsiz hedef korunur. Örnek diski eklemek profile yazmaz", () => {
  const machine = {
    disks: [
      { name: "sda", size: 64, content: "linux" },
      { name: "sdb", size: 64, content: "files" },
      { name: "nvme1n1", size: 64, content: "??" },
      { name: "sdc", size: 16, content: "empty" },
      { name: "<x>", size: 44, content: "empty" },
    ],
  };
  const before = JSON.stringify(machine);
  const s = newLayout(machine);
  assert.equal(s.disks.length, 4);
  for (const k of ["drive-0", "drive-1", "drive-2", "drive-3", "next", "apply"])
    assert.ok(act(s, k));
  assert.equal(s.target, null);
  run(s, "add drive-4 next");
  assert.equal(JSON.stringify(machine), before);
  assert.equal(s.disks[4].name, "nvme2n1");
});
test("Sanal diskte aynı dosya sistemi üzerinde ev ve şifreli takas uyarısı", () => {
  const s = newLayout();
  run(s, "drive-1 next mbr");
  assert.match(act(s, "next"), /GPT/);
  run(s, "gpt next ext");
  assert.match(act(s, "next"), /FAT32/);
  run(s, "fat next ext4 lock next shared next swap");
  assert.match(act(s, "next"), /şifresiz/);
  run(s, "zram next apply start");
  assert.equal(s.stage, "unlock");
  assert.ok(act(s, "nvme0n1p2"));
  run(s, "unlock nvme0n1p2");
  assert.deepEqual(s.passed, { single: true });
  assert.equal(sections(s, 1).length, 2);
});
test("Oran, takas ve boş yer yeniden hesaplanır. Hatalı taslak incelemeden yazılamaz", () => {
  const s = newLayout({ disks: [{ name: "sdb", size: 40, content: "empty" }] });
  run(s, "drive-0 next gpt next fat next ext4 plain next local ratio-80");
  assert.match(act(s, "next"), /24 GiB/);
  run(s, "ratio-35 next swap next");
  assert.match(act(s, "apply"), /24 GiB/);
  assert.equal(s.stage, "home");
  run(s, "ratio-20 next swap next apply start");
  assert.deepEqual(
    sections(s, 0).map((p) => p.size),
    [1, 28, 7, 4],
  );
  assert.ok(act(s, "sdb3"));
  run(s, "sdb2");
  assert.equal(s.passed.single, true);
});
test("Btrfs kökü ile ikinci diskteki /home bağımsızdır", () => {
  const s = newLayout(
    {
      disks: [
        { name: "sda", size: 100, content: "empty" },
        { name: "sdb", size: 500, content: "empty" },
      ],
    },
    "split",
  );
  run(s, "drive-0 next gpt next fat next btrfs plain next local");
  assert.match(act(s, "next"), /ikinci|başka/);
  run(s, "other drive-1 next zram next");
  assert.equal(sections(s, 1)[0].device, "sdb1");
  run(s, "edit drive-1 next next next next");
  assert.equal(s.second, null);
  run(s, "drive-0 next next apply start");
  const copy = JSON.parse(JSON.stringify(s));
  assert.ok(act(copy, "sdb2"));
  run(copy, "sda1");
  assert.deepEqual(copy.passed, { split: true });
});
test("Kayıtlı 32 GiB profilde uyarı sonraki turda da kalır", () => {
  const s = newLayout({
    errors: ["Ön koşulu doğrula"],
    disks: [{ name: "sda", size: 32, content: "empty" }],
  });
  assert.ok(s.caution);
  run(
    s,
    "drive-0 next gpt next fat next ext4 plain next shared next zram next apply start sda2 nextTask",
  );
  assert.ok(s.caution);
  assert.equal(s.disks[0].size, 32);
});
