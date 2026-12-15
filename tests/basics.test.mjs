import test from "node:test";
import assert from "node:assert/strict";
import { bootAction as go } from "../site/basics.mjs";
test("Boş diskten açılamaz, üç sistem karşılaştırılır ve RAM’deki ek kaybolur", () => {
  const s = { n: 0 };
  const run = (keys) => keys.split(" ").map((k) => go(s, k));
  run("power uefi ssd");
  assert.equal(s.n, 2);
  assert.match(s.feedback, /No bootable/);
  run("usb cpu gpu login ubuntu arch compare");
  assert.equal(s.n, 6);
  run("win compare only");
  assert.equal(s.n, 7);
  run("both write ram");
  assert.equal(s.n, 9);
  run("ssd edit off changed");
  assert.equal(s.n, 12);
  assert.equal(go(s, "saved"), true);
});
