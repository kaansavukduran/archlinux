import test from "node:test";
import assert from "node:assert/strict";
import { newTune, tuneAction } from "../site/tune.mjs";
test("Ekran önizleme hem geri alma hem uygulama gerektirir", () => {
  const s = newTune(),
    a = (k, v) => tuneAction(s, k, v);
  a("layout", "extend");
  a("scale", "125");
  a("apply");
  assert.notEqual(a("keep"), true);
  a("expire");
  assert.equal(s.screen.scale, "100");
  a("layout", "extend");
  a("scale", "125");
  a("rate", "120");
  a("apply");
  assert.notEqual(a("keep"), true);
  a("rate", "60");
  a("apply");
  assert.equal(a("keep"), true);
});
test("Müzik modunda mikrofon çalışmaz", () => {
  const s = newTune(),
    a = (k, v) => tuneAction(s, k, v);
  s.active = "sound";
  a("radio");
  a("pair");
  a("mic", "headset");
  a("output", "headset");
  assert.notEqual(a("call"), true);
  a("profile", "call");
  assert.equal(a("call"), true);
});
test("Pil karşılaştırması yapmadan ve uyumadan geçilmez", () => {
  const s = newTune(),
    a = (k, v) => tuneAction(s, k, v);
  s.active = "power";
  a("mode", "save");
  a("measure");
  a("close");
  assert.notEqual(a("wake"), true);
  a("mode", "balanced");
  a("measure");
  a("mode", "save");
  a("measure");
  a("close");
  assert.notEqual(a("wake"), true);
  a("lid", "sleep");
  a("close");
  assert.equal(a("wake"), true);
});
test("Bekleyen zamanlayıcıdan sonra hizmet sonucu okunmalı", () => {
  const s = newTune(),
    a = (k) => tuneAction(s, k);
  s.active = "memory";
  a("compress");
  a("wrong");
  a("status");
  assert.notEqual(s.ram.inspected, true);
  a("same");
  a("status");
  a("enable");
  assert.notEqual(a("log"), true);
  a("tick");
  assert.equal(a("log"), true);
});
