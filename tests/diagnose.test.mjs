import test from "node:test";
import assert from "node:assert/strict";
import {
  newDiagnosis,
  diagnosisView as view,
  diagnoseAction as act,
} from "../site/diagnose.mjs";

function perform(s, commands) {
  let result;
  for (const cmd of commands.split(" ")) result = act(s, cmd);
  return result;
}
const solve = "pick1 pick0 diagnose pick0 pick0 apply verify pick0";
test("On gizemli bilgisayar farklı ve bütün aşamalar tamamlandığında tek başarı", () => {
  const s = newDiagnosis();
  const done = new Set();
  for (let i = 0; i < 10; i++) {
    const title = view(s).topic;
    assert.ok(!done.has(title));
    done.add(title);
    assert.equal(view(s).records.length, 1);
    assert.equal(perform(s, solve), i === 9 ? "diagnose" : undefined);
    assert.equal(view(s).phase, "Tamam");
    assert.equal(Object.keys(s.passed).length, i + 1);
    assert.equal(act(s, "pick0"), undefined);
    act(s, "next");
    assert.notEqual(view(s).topic, title);
  }
  assert.equal(done.size, 10);
  for (let i = 0; i < 10; i++) {
    assert.equal(perform(s, solve), undefined);
    act(s, "next");
  }
  assert.equal(Object.keys(s.passed).length, 10);
});
test("Tek kanıtı tekrarlamak veya yardımcı bilgi okumak tanıya yetmez", () => {
  const s = newDiagnosis();
  perform(s, "pick2 pick0 pick0 diagnose apply verify");
  assert.equal(view(s).phase, "İncele");
  assert.equal(view(s).reads, 1);
  assert.equal(view(s).records.length, 3);
  perform(s, "pick1 diagnose");
  assert.equal(view(s).phase, "Tanı koy");
});
test("Vazgeçme, yanlış müdahale ve doğrulamadan verilen karar ilerleme sağlamaz", () => {
  const s = newDiagnosis();
  perform(s, "pick0 pick1 diagnose pick1 pick2");
  assert.equal(view(s).phase, "Tanı koy");
  perform(s, "pick0 pick2 apply");
  assert.equal(view(s).phase, "Onar");
  perform(s, "pick0 cancel apply");
  assert.equal(view(s).phase, "Onar");
  perform(s, "pick0 apply pick0");
  assert.equal(view(s).phase, "Sına");
  assert.equal(view(s).records.length, 4);
  perform(s, "verify pick1");
  assert.equal(view(s).phase, "Yorumla");
  assert.deepEqual(s.passed, {});
  assert.equal(view(s).records.length, 5);
  act(s, "pick0");
  assert.equal(Object.keys(s.passed).length, 1);
});
test("Sonra çöz seçimi devam eden çalışmayı ve delil kayıtlarını saklar", () => {
  let s = newDiagnosis();
  perform(s, "pick0 pick1 diagnose pick0");
  const v = view(s);
  for (let i = 0; i < 10; i++) act(s, "later");
  s = JSON.parse(JSON.stringify(s));
  assert.deepEqual(view(s), v);
  perform(s, "pick0 apply verify pick0 next");
  assert.notEqual(view(s).topic, v.topic);
});
test("Farklı karıştırma sıraları ve yerel profil ilk bilgisayarı etkiler", () => {
  const early = newDiagnosis({}, () => 0);
  const late = newDiagnosis({}, () => 0.96);
  assert.notDeepEqual(early.deck, late.deck);
  const gpu = newDiagnosis({ kind: "desktop", graphics: "nvidia" }, () => 0.4);
  assert.equal(new Set(gpu.deck).size, 10);
  assert.notDeepEqual(view(early).keys, view(late).keys);
});
