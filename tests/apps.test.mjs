import { test } from "node:test";
import assert from "node:assert/strict";
import { createApps, appAction } from "../site/apps.mjs";
function run(s, keys) {
  let completed;
  for (const key of keys.split(" ")) {
    completed = appAction(s, key);
    const d = s.data[s.active];
    assert.ok(!d.error, key + " → " + d.error);
  }
  return completed;
}
test("Varsayılanı koru, diğer tarayıcıyı kaldır ve doğrula", () => {
  const s = createApps();
  run(s, "install-firefox cancel");
  assert.deepEqual(s.data.web.installed, []);
  run(
    s,
    "install-firefox apply open-firefox preview default close install-chromium apply open-chromium preview tool-center",
  );
  appAction(s, "remove-firefox");
  assert.match(s.data.web.error, /varsayılan/);
  run(s, "remove-chromium apply tool-browser link");
  assert.deepEqual(s.data.web.installed, ["firefox"]);
  assert.ok(s.passed.web);
  run(s, "reset restart");
  assert.deepEqual(s.data.web.installed, []);
  assert.ok(s.passed.web);
  assert.ok(!s.data.web.done);
});
test("Editör çakışması ve iki ayrı AUR denetimi", () => {
  const s = createApps();
  run(s, "job-editor install-code apply open-code file tool-editor");
  appAction(s, "accept");
  assert.ok(!s.data.editor.reviewed);
  run(s, "reject tool-center install-yay apply");
  appAction(s, "install-vscode");
  assert.match(s.data.editor.error, /çakışması/);
  run(s, "remove-code apply");
  appAction(s, "install-vscode");
  assert.match(s.data.editor.error, /denetle/);
  run(
    s,
    "tool-editor review tool-center install-vscode apply open-vscode file",
  );
  assert.ok(s.passed.editor);
  assert.deepEqual(s.data.editor.installed, ["yay", "vscode"]);
});
test("Flathub kaynağı, ses ve kapalı mikrofon", () => {
  const s = createApps();
  run(s, "job-music install-flatpak apply");
  appAction(s, "install-spotify");
  assert.ok(!s.data.music.tx);
  run(s, "tool-source remote tool-center install-spotify apply open-spotify");
  appAction(s, "play");
  assert.ok(!s.passed.music);
  run(s, "play tool-audio output-speaker tool-center open-spotify play");
  assert.ok(s.passed.music);
  run(
    s,
    "job-call install-discord apply tool-radio bt pairing pair tool-audio output-bt input-usb tool-center open-discord",
  );
  appAction(s, "check");
  assert.ok(!s.passed.call);
  run(s, "mute check");
  assert.ok(s.passed.call);
});
test("İkinci ekran, görüntüyü geri al, güç ve çıktı denetimi", () => {
  for (const kind of ["desktop", "laptop"]) {
    const s = createApps({ kind });
    run(
      s,
      "job-office lang-tr relogin " +
        (kind === "laptop" ? "eco" : "balanced") +
        " tool-screens mode-extend rate-120 apply-screen",
    );
    assert.ok(s.data.office.black);
    run(
      s,
      "rollback apply-screen keep show tool-print size-a4 copies-one send",
    );
    assert.ok(!s.passed.office);
    run(s, "paper");
    assert.ok(s.passed.office);
  }
});
test("Vulkan sağlayıcısı donanıma uyumlu olmalı, iki oyun denemesi de gerekli", () => {
  for (const [graphics, family, pkg] of [
    ["hybrid", "recent", "nvidia-utils"],
    ["nvidia", "older", "vulkan-nouveau"],
    ["amd", null, "vulkan-radeon"],
    ["intel", null, "vulkan-intel"],
  ]) {
    const s = createApps({ graphics, family });
    run(s, "job-game tool-graphics detect tool-repo multi");
    appAction(
      s,
      pkg === "nvidia-utils" ? "lib32-vulkan-intel" : "lib32-nvidia-utils",
    );
    assert.ok(!s.data.game.provider);
    run(s, "lib32-" + pkg + " tool-center install-steam apply open-steam");
    appAction(s, "launch");
    assert.ok(!s.data.game.ranSteam);
    run(s, "proton launch tool-center install-wine apply open-wine");
    appAction(s, "unsafe");
    assert.ok(!s.passed.game);
    s.passed = {
      web: true,
      editor: true,
      music: true,
      call: true,
      office: true,
    };
    assert.equal(run(s, "trusted"), true);
    assert.equal(run(s, "trusted"), undefined);
  }
});
