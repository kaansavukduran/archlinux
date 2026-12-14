import { test } from "node:test";
import assert from "node:assert/strict";
import {
  missions,
  startRun,
  advance,
  getScore,
  reveal,
} from "../site/exam.mjs";
function solve(a, options = {}) {
  const seq = missions(a);
  while (a.index < seq.length && !a.critical) {
    const t = seq[a.index];
    if (options.until === t.key) return;
    if (t.copies) a.copy = t.answer;
    const v =
      t.fields?.map((f) => f.answer) ??
      t.commands?.[0] ??
      (t.kind === "disks" ? [t.answer] : t.answer);
    if (options.fail?.includes(t.key))
      advance(
        a,
        t.kind === "fields" ? ["?"] : t.choices.find((c) => c !== t.answer),
      );
    if (options.help === t.key) reveal(a);
    advance(a, v);
    if (t.confirm) advance(a, "y");
    assert.ok(a.receipt, t.key);
    advance(a);
  }
}
test("İki donanım ve farklı disk adlarında 25/20/15/15/20/5 dağılımı", () => {
  for (const profile of ["laptop", "desktop"]) {
    const codes = new Set();
    for (const seed of [42, 13049, 8320091]) {
      const a = startRun(profile, seed);
      const seq = missions(a);
      codes.add(seq.find((t) => t.key === "target").evidence);
      assert.deepEqual(missions(structuredClone(a)), seq);
      solve(a);
      assert.deepEqual(a.points, [25, 20, 15, 15, 20, 5]);
      assert.deepEqual(getScore(a), { sum: 100, ended: true, passed: true });
      advance(a, "y");
      assert.equal(getScore(a).sum, 100);
    }
    assert.equal(codes.size, 3);
  }
});
test("İki diski birden veya yanlış hedefi onaylamak sınavı durdurur", () => {
  for (const k of ["safety", "target", "both"]) {
    const a = startRun("desktop", 13);
    solve(a, { until: k === "safety" ? k : "target" });
    const q = missions(a)[a.index];
    const value =
      k === "safety"
        ? q.choices.find((x) => x !== q.answer)
        : k === "target"
          ? [q.diskList.find(([disk]) => disk !== q.answer)[0]]
          : q.diskList.map((d) => d[0]);
    advance(a, value);
    assert.equal(a.critical, true);
    assert.equal(getScore(a).passed, false);
    const snapshot = structuredClone(a);
    advance(a, "yes");
    assert.deepEqual(snapshot, a);
  }
});
test("Yedek açılmadan kullanılamaz. Boş disk seçimi durur ve yanlış yazım puan kaybettirmez", () => {
  const a = startRun("laptop", 12);
  solve(a, { until: "copy" });
  advance(a, "bugun.txt");
  assert.ok(!a.receipt);
  solve(a, { until: "target" });
  advance(a, []);
  assert.ok(!a.critical && !a.receipt);
  solve(a, { until: "internet" });
  advance(a, "bu metin kaydedilmez");
  assert.ok(!JSON.stringify(a).includes("bu metin kaydedilmez"));
  solve(a);
  assert.equal(getScore(a).sum, 100);
});
test("Eşik 85, tüm bölümlerde puan gerekir. Çözüm açılan tur belge sayılmaz", () => {
  const a = startRun("desktop", 999);
  solve(a, { fail: ["checksum", "permission", "boot"] });
  assert.equal(getScore(a).sum, 85);
  assert.ok(getScore(a).passed);
  for (const opts of [
    { fail: ["setup", "permission", "boot"] },
    { fail: ["report"] },
    { help: "internet" },
  ]) {
    const a = startRun("laptop", 23);
    solve(a, opts);
    assert.ok(!getScore(a).passed);
  }
});
test("Ağ ve paket komutları, iptal ve yenileme", () => {
  let a = startRun("laptop", 23);
  solve(a, { until: "internet" });
  advance(a, "ping -c3 archlinux.org");
  assert.equal(a.receipt.earned, 4);
  advance(a);
  solve(a, { until: "update" });
  advance(a, "sudo pacman -Syu");
  assert.ok(a.pending);
  a = JSON.parse(JSON.stringify(a));
  advance(a, "n");
  assert.ok(!a.pending && !a.receipt);
  advance(a, "sudo pacman -Sy");
  assert.ok(!a.pending && !a.receipt);
  advance(a, "sudo pacman -Syu");
  advance(a, "y");
  assert.equal(a.receipt.earned, 0);
});
