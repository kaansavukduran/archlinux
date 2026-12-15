import test from "node:test";
import assert from "node:assert/strict";
import { newBios, biosAction as act, biosView as view } from "../site/bios.mjs";
function steps(s, sequence) {
  let res;
  for (const key of sequence.split(" ")) {
    if (
      !key.startsWith("case-") &&
      !key.startsWith("board-") &&
      key !== "retry"
    )
      assert.ok(
        view(s).actions.some(([id]) => key === id),
        key + " on " + view(s).title,
      );
    res = act(s, key);
  }
  return res;
}
function setup(s, issue) {
  steps(
    s,
    "case-" +
      issue +
      " " +
      { priority: "restart", security: "review safe", disk: "check restart" }[
        issue
      ] +
      " setup",
  );
  if (s.brand !== "other") steps(s, "advanced");
  for (let i = 0; i < 4 && view(s).actions.some(([id]) => id === "open"); i++)
    steps(s, "open");
}
test("USB çoklayıcıdan kasaya bağlanmadan listelenmez", () => {
  const s = newBios();
  steps(s, "menu");
  act(s, "usb");
  assert.ok(!s.passed.usb);
  steps(s, "off hub direct restart menu usb");
  assert.ok(s.passed.usb);
  steps(s, "board-msi");
  assert.equal(view(s).actions[0][1], "F11   Boot Menu");
  steps(s, "board-asus");
  assert.ok(view(s).layout === "success");
});
test("Dört anakartta menü yolları, taslak, iptal ve kalıcı açılış", () => {
  for (const [brand, key] of Object.entries({
    asus: "F8",
    msi: "F11",
    gigabyte: "F12",
    other: "F11",
  })) {
    const s = newBios({ brand, secure: true });
    assert.equal(view(s).actions[0][1], key + "   Boot Menu");
    setup(s, "priority");
    steps(s, "edit change save no back back");
    assert.ok(!s.passed.priority);
    steps(s, "save yes");
    assert.ok(s.passed.priority);
    setup(s, "security");
    assert.match(view(s).heading, brand === "asus" ? /OS Type/ : /Secure Boot/);
    steps(s, "keys edit change");
    const restored = JSON.parse(JSON.stringify(s));
    assert.ok(!restored.passed.security);
    steps(restored, "save yes");
    assert.ok(restored.passed.security);
  }
});
test("İki aşamada SSD yoksa doğru sonuç hiç yazmadan durmak", () => {
  const s = newBios();
  setup(s, "disk");
  steps(s, "flip");
  act(s, "yes");
  assert.ok(!s.passed.disk);
  steps(s, "stop");
  assert.ok(s.passed.disk);
});
test("Wi-Fi profilini kullan, donanım ile interneti ayrı ayrı doğrula", () => {
  for (const wifi of ["intel", "realtek", "usb", "none"]) {
    const s = newBios({ wifi });
    steps(s, "case-wifi inspect");
    if (wifi === "none") steps(s, "cable");
    else {
      steps(s, "logs fresh");
      assert.match(view(s).text, wifi === "usb" ? /wlan1/ : /wlan0/);
      steps(s, "scan near join");
    }
    assert.ok(!s.passed.wifi);
    steps(s, "probe");
    assert.ok(s.passed.wifi);
  }
});
test("Birlikte beş örnek bir kez tamamlanır", () => {
  const s = newBios();
  steps(s, "menu off direct restart menu usb");
  setup(s, "priority");
  steps(s, "edit change save yes");
  setup(s, "security");
  steps(s, "edit change save yes");
  setup(s, "disk");
  steps(s, "stop next");
  assert.equal(steps(s, "inspect logs cable probe"), "bios");
  assert.equal(steps(s, "retry inspect logs cable probe"), undefined);
});
