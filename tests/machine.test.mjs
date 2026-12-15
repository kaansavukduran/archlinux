import { test } from "node:test";
import assert from "node:assert/strict";
import {
  profile,
  sampleMachine,
  matchProfile,
  hintsForMachine,
} from "../site/machine.mjs";
test("Profil, aygıt adlarını ayrı sayar ve veri bulunan tek diskte durur", () => {
  const d = sampleMachine(true);
  const m = profile(d);
  assert.equal(m.errors.length, 2);
  assert.match(hintsForMachine(m, "backup"), /Windows/);
  d.disks.push(
    { type: "nvme", size: 512, content: "empty" },
    { type: "hdd", size: 256, content: "files" },
  );
  assert.deepEqual(
    profile(d).disks.map((d) => d.name),
    ["nvme0n1", "nvme1n1", "sda"],
  );
  d.disks[0].size = -12;
  assert.equal(profile(d), null);
});
test("Seçimler bağımsızdır, ARM bir Intel bilgisayara dönüştürülmez", () => {
  const d = sampleMachine();
  const a = { os: "mac" };
  assert.ok(matchProfile(a, profile(d)));
  assert.deepEqual(a, {
    os: "mac",
    hardware: "amd",
    graphics: "nvidia",
    family: "demo",
    cpuName: profile(d).cpuName,
    gpuName: profile(d).gpuName,
    ram: 8,
  });
  d.card = "arc";
  matchProfile(a, profile(d));
  assert.equal(a.family, undefined);
  d.processor = "snap";
  assert.equal(matchProfile({}, profile(d)), false);
});
