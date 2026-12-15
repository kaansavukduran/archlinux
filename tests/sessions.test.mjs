import test from "node:test";
import assert from "node:assert/strict";
import {
  newSession,
  sessionAction,
  sessionGoal,
  hyprKey,
} from "../site/sessions.mjs";

const routes = {
  Plasma:
    "menu files max-files max-files move-files min-files task-files close-files",
  GNOME: "menu files documents note menu preview-files close-files close-note",
  Xfce: "menu files ws2 menu term pwd ws1 close-files",
  Hyprland: "term files left close ws2 ws1",
};
for (const [name, plan] of Object.entries(routes)) {
  test(name + " · her adımdan sürdürülebilen oturum", () => {
    let lab = newSession(name);
    for (const a of plan.split(" ")) {
      assert.equal(sessionGoal(lab).done, false, name + " erken bitti");
      sessionAction(lab, a);
      lab = JSON.parse(JSON.stringify(lab));
    }
    assert.ok(sessionGoal(lab).done);
  });
}
test("Küçültme açık pencereyi korur, yanlışlıkla kapatınca geri alınır", () => {
  const s = newSession("Plasma");
  for (const a of ["menu", "files", "min-files"]) sessionAction(s, a);
  assert.ok(s.desk.apps.files.min);
  sessionAction(s, "task-files");
  sessionAction(s, "close-files");
  assert.ok(!s.desk.apps.files);
  assert.ok(!sessionGoal(s).done);
  sessionAction(s, "undo");
  assert.equal(s.desk.apps.files.min, false);
  sessionAction(s, "move-files", [99, -25]);
  assert.deepEqual(s.desk.apps.files.pos, [1, 0]);
});
test("Hyprland · etkin pencereyi kapat, diğerini koru", () => {
  const s = newSession("Hyprland");
  for (const key of ["Q", "e", "ArrowLeft", "c"])
    sessionAction(s, hyprKey(key));
  assert.equal(s.desk.active, "files");
  assert.ok(!s.desk.apps.term);
  assert.equal(hyprKey("x"), undefined);
  assert.equal(hyprKey("ArrowUp"), hyprKey("ArrowLeft"));
  assert.equal(hyprKey("ArrowDown"), hyprKey("ArrowRight"));
  sessionAction(s, "ws2");
  assert.ok(!s.desk.active);
  assert.ok(s.desk.apps.files);
  sessionAction(s, "ws1");
  assert.ok(sessionGoal(s).done);
});
test("Sıralamayı karıştırmak görevi atlatmaz", () => {
  const s = newSession("GNOME");
  for (const a of [
    "menu",
    "files",
    "close-files",
    "menu",
    "files",
    "documents",
    "note",
    "menu",
    "preview-note",
    "close-note",
  ])
    sessionAction(s, a);
  assert.ok(!sessionGoal(s).done);
  for (const a of [
    "note",
    "menu",
    "preview-files",
    "close-files",
    "close-note",
  ])
    sessionAction(s, a);
  assert.ok(sessionGoal(s).done);
});
