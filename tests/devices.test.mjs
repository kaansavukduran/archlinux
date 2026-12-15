import test from "node:test";
import assert from "node:assert/strict";
import {
  newDevices,
  deviceAction as act,
  deviceView as view,
} from "../site/devices.mjs";
function run(s, actions) {
  let result;
  for (const k of actions.split(" ")) {
    result = k === "@" ? act(s, "run", view(s).cmd) : act(s, k);
    assert.equal(typeof result === "string", false, k + " · " + result);
  }
  return result;
}
const start = "edit line1 line2 save @";
const apps = {
  game: start + " green yes props compat force experimental close play",
  obs: "@ launch add capture window share mute record stop show open",
  blue: "@ @ @ enable add visible phone deny phone accept confirm",
  print: "@ @ web admin new ipp uri next model test refill resume verify",
};
test("Steam'de iki satır da gerekir ve sağlayıcı donanıma bağlıdır", () => {
  for (const [graphics, gpu, provider] of [
    ["amd", "open", "red"],
    ["intel", "intel", "intel"],
    ["nvidia", "nvidia", "green"],
    ["hybrid", "nvidia", "green"],
    ["nvidia", "nouveau", "nvk"],
  ]) {
    const s = newDevices({ graphics, gpu });
    assert.ok(act(s, "play"));
    run(s, "edit line2");
    assert.match(act(s, "save"), /İki/);
    run(s, "line1 save");
    assert.match(act(s, "run", "sudo pacman -Sy steam"), /güncelle/);
    run(s, "@");
    assert.ok(act(s, provider === "green" ? "red" : "green"));
    run(s, provider + " yes props compat force experimental close play");
    assert.ok(s.passed.game);
  }
});
test("OBS'de alanı daralt, kayıttan önce mikrofonu kontrol et", () => {
  const s = newDevices();
  run(s, "tab-obs @ launch add capture display share");
  assert.match(act(s, "record"), /bildirim/);
  run(s, "mute change window share unmute");
  assert.match(act(s, "record"), /mikrofon/i);
  run(s, "mute record stop show open");
  assert.ok(s.passed.obs);
});
test("Kod eşleşmeyince telefon bağlanmaz ve tekrar denenir", () => {
  const s = newDevices();
  run(s, "tab-blue @ @ @ enable add");
  assert.ok(act(s, "phone"));
  run(s, "visible phone");
  assert.match(act(s, "accept"), /farklı/i);
  run(s, "deny phone accept");
  assert.ok(!s.passed.blue);
  run(s, "confirm");
  assert.ok(s.passed.blue);
});
test("Yazdırma işi beklemedeyken yeniden yazdırma, doğru URI ve çıktı denetimi", () => {
  const s = newDevices();
  run(s, "tab-print @ @ web admin new ipp");
  assert.ok(act(s, "other"));
  run(s, "uri next model test");
  assert.ok(act(s, "resume"));
  run(s, "refill resume verify");
  assert.ok(s.passed.print);
});
test("Bölümler bağımsız olarak saklanır ve yalnız son görevden sonra ödül verilir", () => {
  let s = newDevices({ graphics: "nvidia", gpu: "nvidia" });
  run(s, "edit line1 tab-blue @ tab-game");
  assert.ok(act(s, "save"));
  run(
    s,
    "back line1 line2 save @ green yes props compat force experimental close play",
  );
  s = structuredClone(s);
  assert.equal(view(s).done, true);
  run(s, "tab-obs " + apps.obs);
  run(s, "tab-blue reset " + apps.blue);
  assert.equal(run(s, "tab-print " + apps.print), true);
  assert.ok(s.awarded);
  assert.notEqual(run(s, "reset " + apps.print), true);
});
