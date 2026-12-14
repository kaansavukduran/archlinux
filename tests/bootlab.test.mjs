import test from "node:test";
import assert from "node:assert/strict";
import { bootScreen, bootAction, initBootlab } from "../site/bootlab.mjs";

function run(s, keys) {
  for (const key of keys.split(" ")) {
    assert.ok(
      key === "next"
        ? !bootScreen(s).screen
        : bootScreen(s).screen?.[3].some((row) => row[0] === key),
      key,
    );
    bootAction(s, key);
    assert.equal(s.feedback, "");
  }
}
test("Beş bağımsız açılış sorunu doğru sırayla tamamlanır ve tekrar çözme sayıyı artırmaz", () => {
  const s = initBootlab({});
  bootAction(s, "f12");
  assert.match(s.feedback, /ağdan/);
  run(s, "f11 usb next windows backup");
  bootAction(s, "try");
  assert.match(s.feedback, /anahtar/);
  run(
    s,
    "stop next read32 stop32 checkefi retryuefi next rfkill unblock iwctl list",
  );
  const restored = initBootlab(JSON.parse(JSON.stringify(s)));
  bootAction(restored, "wlan0");
  assert.match(restored.feedback, /Name/);
  run(restored, "wlp2s0 next scan networks connect old retry new status");
  assert.equal(bootAction(restored, "finish"), "bootlab");
  assert.equal(bootScreen(restored).count, 5);
  bootAction(restored, "replay");
  assert.equal(bootScreen(restored).count, 5);
  assert.ok(bootScreen(restored).screen);
});
test("Gerçek parola girişi yok, yanlış örnek geçerli sayılmaz ve erken bitirilemez", () => {
  const s = initBootlab({});
  s.index = 4;
  run(s, "scan networks connect old retry");
  bootAction(s, "again");
  assert.ok(s.feedback);
  run(s, "new status");
  assert.equal(bootAction(s, "finish"), undefined);
  assert.equal(bootScreen(s).count, 1);
});
