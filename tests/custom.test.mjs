import { test } from "node:test";
import assert from "node:assert/strict";
import { customStart, customAct as act, reached } from "../site/custom.mjs";

function actions(s, ...items) {
  return items.map((item) =>
    Array.isArray(item) ? act(s, ...item) : act(s, item),
  );
}

test("Plasma preview, apply and undo do not affect other experiments", () => {
  const s = customStart();
  actions(s, ["edge", "top"], "dark", "float", ["height", 56]);
  assert.ok(!s.passed.plasma);
  act(s, "apply");
  assert.ok(s.passed.plasma);
  actions(s, "gnome", "extension");
  assert.ok(!s.runs.gnome.enabled);
  actions(s, "check", "extension", "menu", "files", "plasma", "undo");
  assert.ok(s.passed.gnome);
  assert.ok(!s.runs.plasma.applied);
  assert.equal(s.runs.plasma.height, 56);
  assert.ok(s.runs.gnome.files);
  assert.ok(s.passed.plasma);
});

test("Reject invalid or colliding Hyprland settings and restore the original safely", () => {
  const s = customStart();
  const edit = ["edit", { gap: "8", key: "T" }];
  actions(s, "hypr", edit);
  assert.equal(s.runs.hypr.key, "Q");
  actions(
    s,
    "backup",
    ["edit", { gap: "8", key: "E" }],
    ["edit", { gap: "18", key: "T" }],
  );
  assert.equal(s.runs.hypr.gap, 0);
  actions(s, edit, "tryQ");
  assert.ok(!s.passed.hypr);
  actions(s, "tryT", "restore");
  assert.ok(s.passed.hypr);
  assert.equal(s.runs.hypr.key, "Q");
  assert.ok(!s.runs.hypr.opened);
});

test("A running session check cannot be carried over to another session", () => {
  const s = customStart();
  actions(s, "display", "x11", "query", "wayland", "legacy", "query");
  assert.ok(s.runs.display.wayland);
  assert.ok(!s.passed.display);
  actions(s, "x11", "legacy", "query");
  assert.ok(s.passed.display);
  actions(s, "terminal", ["palette", "paper"], ["assign", "L"], "tryT");
  assert.ok(!s.passed.terminal);
  actions(s, ["assign", "K"], "tryK");
  assert.ok(s.passed.terminal);
});

test("Toggling autostart does not kill the current Kate instance", () => {
  const s = customStart();
  actions(s, "startup", "add", "login", "enable");
  assert.ok(s.runs.startup.running);
  assert.ok(!s.passed.startup);
  act(s, "login");
  assert.ok(!s.runs.startup.running);
  assert.ok(s.passed.startup);
});

test("Kernel choice needs a reboot and verification, physical memory stays unchanged", () => {
  const s = customStart({ ram: 16, graphics: "hybrid", family: "recent" });
  assert.ok(s.hybrid && s.nvidia);
  assert.ok(customStart({ graphics: "nvidia", family: "older" }).older);
  actions(s, "kernel", "plan", "install", "verify");
  assert.ok(!s.passed.kernel);
  actions(s, "restart", "lts");
  assert.ok(!s.passed.kernel);
  act(s, "verify");
  assert.ok(s.passed.kernel);
  actions(s, "ram", "close", "compress", "verify");
  assert.ok(!s.passed.ram);
  actions(s, "sample", "close", "sample", "compress", "verify");
  assert.equal(s.ram, 16);
  assert.ok(s.passed.ram);
});

test("Exactly one achievement per eight verified experiments with save and retry", () => {
  let s = customStart();
  const run = [
    "plasma",
    ["edge", "top"],
    "dark",
    "float",
    "apply",
    "gnome",
    "check",
    "extension",
    "menu",
    "files",
    "hypr",
    "backup",
    ["edit", { gap: "6", key: "T" }],
    "tryT",
    "display",
    "x11",
    "query",
    "legacy",
    "wayland",
    "query",
    "legacy",
    "terminal",
    ["palette", "paper"],
    ["assign", "T"],
    "tryT",
    "startup",
    "add",
    "login",
    "enable",
    "login",
    "kernel",
    "plan",
    "install",
    "restart",
    "lts",
    "verify",
    "ram",
    "sample",
    "close",
    "sample",
    "compress",
    "verify",
  ];
  const result = actions(s, ...run);
  assert.deepEqual(result.filter(Boolean), [true]);
  s = JSON.parse(JSON.stringify(s));
  assert.equal(Object.keys(s.passed).length, 8);
  for (const [id, r] of Object.entries(s.runs)) assert.ok(reached(id, r));
  assert.ok(!actions(s, "reset", "undo", "verify").some(Boolean));
});
test("The saved computer profile selects a matching example and memory capacity", () => {
  const arc = customStart({ graphics: "intel", gpuName: "Intel Arc", ram: 64 });
  assert.ok(arc.arc && arc.intel);
  assert.equal(arc.ram, 64);
  const gtx = customStart({
    graphics: "nvidia",
    gpuName: "NVIDIA GeForce GTX 1660",
    family: "recent",
  });
  assert.ok(gtx.gtx16 && gtx.nvidia);
  const mac = customStart({ graphics: "apple", supported: false });
  assert.ok(mac.generic);
  assert.ok(!mac.nvidia);
});
