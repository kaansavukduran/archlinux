import assert from "node:assert/strict";
import test from "node:test";
import { fresh, lessons } from "../site/model.mjs";
import {
  progressSummary,
  readSummary,
  mergeSummary,
} from "../site/transfer.mjs";
test("İlerleme yalnızca izinli başarıları ve güvenli adımı taşır", () => {
  const s = {
    ...fresh(),
    learned: {
      hardware: true,
      "clinic-route": true,
      installer: false,
      bilinmeyen: true,
    },
    step: 7,
    connected: true,
    draft: "Özel",
    history: ["Özel"],
    files: { "notum.txt": "Özel" },
    labs: { exam: { name: "Özel" } },
  };
  const report = progressSummary(s, lessons);
  assert.deepEqual(report.labs, ["hardware", "clinic-route"]);
  assert.deepEqual(report.desktop, [1, 3]);
  assert.equal(report.current, "Masaüstü · Ders 8");
  assert.ok(!JSON.stringify(report).includes("Özel"));
  assert.deepEqual(readSummary(JSON.stringify(report)), report);
  s.setup = { index: 22, answers: { private: "Özel" } };
  assert.equal(
    progressSummary(s, lessons).current,
    "Rehberli kurulum · Adım 23",
  );
});
test("Yabancı, fazla alanlı, bozuk ve aşırı büyük özetler reddedilir", () => {
  const r = progressSummary(fresh(), lessons);
  for (const patch of [
    { labs: ["__proto__"] },
    { labs: ["hardware", "hardware"] },
    { desktop: [0] },
    { desktop: ["1"] },
    { format: "other" },
    { current: "<div>" },
    { history: [] },
    { ["__proto__"]: {} },
    { labs: 42 },
  ])
    assert.throws(() => readSummary(JSON.stringify({ ...r, ...patch })));
  for (const txt of ["[]", "null", "[", "x".repeat(8200)])
    assert.throws(() => readSummary(txt));
});
test("Birleştirme yalnızca ayrı aktarım kaydını etkiler", () => {
  const s = { ...fresh(), step: 2, learned: { hardware: true }, draft: "Not" };
  const source = structuredClone(s);
  const a = {
    ...progressSummary(s, lessons),
    labs: ["exam-master"],
    desktop: [4, 8],
  };
  const b = { ...a, labs: ["installer"], desktop: [8, 9] };
  mergeSummary(s, a);
  mergeSummary(s, b);
  mergeSummary(s, b);
  assert.deepEqual(s.transferred.labs, ["installer", "exam-master"]);
  assert.deepEqual(s.transferred.desktop, [4, 8, 9]);
  assert.deepEqual(
    progressSummary(s, lessons),
    progressSummary(source, lessons),
  );
  const { transferred, ...rest } = s;
  assert.deepEqual(rest, source);
});
test("Pratik ve ustalık başarıları ayrı aktarılır", () => {
  const s = { ...fresh(), learned: { mastery: true } };
  assert.deepEqual(progressSummary(s, lessons).labs, ["mastery"]);
  s.learned.capstone = true;
  const data = JSON.stringify(progressSummary(s, lessons));
  assert.deepEqual(readSummary(data).labs, ["capstone", "mastery"]);
});
