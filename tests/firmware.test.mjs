import test from "node:test";
import assert from "node:assert/strict";
import {
  firmwareAction as act,
  firmwareScreen,
  newFirmware,
} from "../site/firmware.mjs";
function walk(state, actions) {
  for (const id of actions.split(" ")) {
    const v = firmwareScreen(state);
    assert.ok(
      v.rows.some(([key]) => key === id),
      state.page + " → " + id,
    );
    act(state, id);
  }
  return state;
}
test("USB için yalnız UEFI ile ve kaydedilen değişiklikle açılır", () => {
  const s = walk(
    newFirmware(),
    "menu usb setup security toggle disable save no",
  );
  assert.equal(s.secure, true);
  assert.equal(s.draft, false);
  walk(s, "exit discard menu usb");
  assert.equal(s.page, "blocked");
  const restored = structuredClone(s);
  walk(restored, "setup security toggle disable save yes menu disk");
  assert.equal(restored.secure, false);
  assert.equal(restored.page, "empty");
  walk(restored, "menu legacy menu usb linux check");
  assert.equal(restored.page, "success");
  assert.equal(restored.passed.empty, true);
  assert.equal(restored.passed.windows, undefined);
});
test("Kurtarma anahtarı yokken ayar değişmez. İki örnek bağımsızdır.", () => {
  const s = walk(
    newFirmware(),
    "setup security toggle disable save yes menu usb linux check next",
  );
  assert.equal(s.machine, "windows");
  assert.equal(s.secure, true);
  walk(s, "menu usb setup security toggle");
  assert.match(s.message, /BitLocker/);
  assert.equal(s.draft, true);
  walk(s, "exit discard menu disk change");
  assert.equal(s.page, "windows");
  assert.equal(s.secure, true);
  walk(s, "stop");
  assert.equal(s.page, "success");
  assert.ok(s.passed.windows && s.passed.empty);
  walk(s, "retry");
  assert.equal(s.secure, true);
  assert.equal(s.machine, "windows");
});
test("Devre dışı komut veya eski onay işlem yapamaz", () => {
  const s = newFirmware();
  for (const action of ["stop", "yes", "check", "disable", "usb", "next"]) {
    act(s, action);
    assert.equal(s.page, "post");
    assert.deepEqual(s.passed, {});
  }
  walk(s, "setup boot usbInfo");
  assert.match(s.message, /F12/);
  walk(s, "security keys");
  assert.equal(s.secure, true);
  assert.equal(s.draft, true);
});
