import test from "node:test";
import assert from "node:assert/strict";
import { initGpuLab, gpuView, gpuAction } from "../site/gpulab.mjs";

const act = (s, ...keys) => {
  for (const key of keys) {
    const before = s.steps[s.active];
    gpuAction(s, key);
    assert.equal(s.steps[s.active], before + 1, key);
  }
};
const pci = "lspci -k -d ::03xx";
test("Donanım önerisi, kaldığın yer ve örnek komut gizliliği", () => {
  const s = initGpuLab(
    {},
    { hardware: "amd", graphics: "hybrid", family: "recent" },
  );
  assert.equal(s.active, "hybrid");
  gpuAction(s, "kayıt edilmemeli");
  assert.doesNotMatch(JSON.stringify(s), /kayıt edilmemeli/);
  assert.deepEqual(s.passed, {});
  act(s, pci);
  assert.match(gpuView(s).output, /amdgpu/);
  gpuAction(s, "case-rtx");
  act(s, "tty");
  const restored = initGpuLab(JSON.parse(JSON.stringify(s)), {});
  assert.equal(restored.active, "rtx");
  assert.equal(restored.steps.rtx, 1);
  gpuAction(restored, "case-hybrid");
  assert.equal(restored.steps.hybrid, 1);
});
test("Siyah ekran tek başına sürücüyü kanıtlamaz, iptal ve doğrulama ayrı", () => {
  const s = initGpuLab({});
  assert.ok(gpuAction(s, "install"));
  assert.ok(gpuAction(s, "format"));
  act(
    s,
    "tty",
    "login",
    pci,
    "uname -r",
    "modinfo nvidia",
    "pacman -Q linux nvidia-open nvidia-utils",
  );
  assert.ok(gpuAction(s, "legacy"));
  act(s, "module", "sudo pacman -Syu nvidia-open nvidia-utils");
  assert.ok(gpuAction(s, "cancel"));
  assert.equal(gpuView(s).command, "sudo pacman -Syu nvidia-open nvidia-utils");
  act(
    s,
    "sudo pacman -Syu nvidia-open nvidia-utils",
    "approve",
    "systemctl reboot",
    "open",
    pci,
  );
  assert.match(gpuView(s).output, /Kernel driver in use: nvidia/);
  assert.deepEqual(s.passed, {});
  act(s, "driver");
  assert.deepEqual(s.passed, { rtx: true });
  gpuAction(s, "replay");
  assert.equal(s.steps.rtx, 0);
  assert.deepEqual(s.passed, { rtx: true });
});
test("Geçici ve kalıcı açılış ayarları, hibrit doğrulaması ve üç örnek", () => {
  const s = initGpuLab({}, { graphics: "nvidia", family: "older" });
  assert.equal(s.active, "gtx");
  act(s, "tty", "login", pci, "cat /proc/cmdline");
  assert.ok(gpuAction(s, "new"));
  act(s, "kms", "menu", "edit");
  assert.ok(gpuAction(s, "root"));
  act(s, "remove", "boot", pci);
  assert.match(gpuView(s).output, /Kernel driver in use: nouveau/);
  assert.ok(!s.passed.gtx);
  act(s, "persist", "save", "check", "cat /proc/cmdline", "clear");
  assert.ok(s.passed.gtx);
  gpuAction(s, "case-hybrid");
  act(s, pci, "glxinfo -B");
  assert.match(gpuView(s).output, /Intel/);
  act(s, "integrated", "prime-run glxinfo -B");
  assert.ok(gpuAction(s, "always"));
  assert.equal(gpuAction(s, "app"), "");
  s.passed.rtx = true;
  gpuAction(s, "replay");
  act(s, pci, "glxinfo -B", "integrated", "prime-run glxinfo -B");
  assert.equal(gpuAction(s, "app"), "gpulab");
  assert.equal(gpuAction(s, "app") === "gpulab", false);
});
