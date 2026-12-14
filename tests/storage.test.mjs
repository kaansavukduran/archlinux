import test from "node:test";
import assert from "node:assert/strict";
import { startStorage, storageAct } from "../site/storage.mjs";
test("Şifreli disk kurtarma, bağımsız kopya ve çift açılış", () => {
  let s = startStorage();
  const run = (actions) => {
    let r;
    for (const key of actions.split(" ")) {
      r = storageAct(s, key);
      assert.equal(r.error, undefined);
    }
    return r;
  };
  assert.ok(storageAct(s, "new").error);
  run("recover unlock readonly extract");
  assert.ok(storageAct(s, "busy").error);
  assert.ok(s.mounted);
  run("release snapshot backup unplug");
  s = JSON.parse(JSON.stringify(s));
  assert.ok(s.backup && !s.snapshot && !s.file);
  assert.ok(storageAct(s, "offline").error);
  run("restore verify");
  assert.ok(s.verified);
  assert.ok(storageAct(s, "auto").error);
  run("stop check");
  assert.ok(storageAct(s, "ntfs").error);
  run("free");
  assert.ok(storageAct(s, "wipe").error);
  assert.equal(s.efi, "Var olan EFI");
  assert.ok(run("preserve both").done);
  assert.equal(s.passed, 3);
  assert.ok(s.both);
});
