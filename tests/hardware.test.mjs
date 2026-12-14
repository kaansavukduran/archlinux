import assert from "node:assert/strict";
import test from "node:test";
import {
  assessHardware,
  hardwareAdvice,
  hardwareLabAction,
} from "../site/hardware.mjs";
const demo = {
  arch: "x64",
  cpu: "intel",
  gpu: "hybrid",
  firmware: "uefi",
  secure: "off",
  disk: "empty",
  network: "wifi",
};
test("USB hazırlanan Mac başka bir PC’nin mimarisini belirlemez", () => {
  const p = assessHardware(demo, "mac");
  assert.equal(p.route, "eligible");
  assert.equal(p.os, "mac");
  assert.match(hardwareAdvice(p).flat().join(" "), /NVIDIA/);
});
test("Bilinmeyen, uyumsuz ve belirsiz hedefler fiziksel yola girmez", () => {
  assert.equal(assessHardware({}).route, "practice");
  for (const delta of [
    { arch: "arm" },
    { arch: "32" },
    { cpu: "apple" },
    { firmware: "legacy" },
    { disk: "locked" },
    { disk: "windows" },
    { disk: "multi" },
    { secure: "on" },
    { network: "unknown" },
  ]) {
    const p = assessHardware({ ...demo, ...delta }, "win");
    assert.equal(p.route, "practice");
    assert.ok(p.reasons.length);
  }
});
test("Ayarlar gözlem, karşılaştırma ve geri dönüş gerektirir", () => {
  const l = {
    scale: "100",
    mode: "balanced",
    output: "headset",
    input: "laptop",
  };
  const act = (k) => hardwareLabAction(l, k);
  assert.notEqual(act("display"), true);
  l.scale = "125";
  act("display");
  l.scale = "100";
  assert.equal(act("display"), true);
  assert.notEqual(act("test"), true);
  l.input = "headset";
  assert.equal(act("test"), true);
  act("measure");
  assert.notEqual(act("less"), true);
  l.mode = "save";
  act("measure");
  assert.equal(act("less"), true);
});
test("EFI ve Windows birlikte korunur, kurtarma anahtarı yokken durulur", () => {
  const l = { protected: ["win"] };
  assert.notEqual(hardwareLabAction(l, "keep"), true);
  assert.notEqual(hardwareLabAction(l, "stop"), true);
  l.protected.push("efi");
  hardwareLabAction(l, "keep");
  assert.notEqual(hardwareLabAction(l, "modify"), true);
  assert.equal(hardwareLabAction(l, "stop"), true);
});
