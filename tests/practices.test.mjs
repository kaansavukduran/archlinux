import { test } from "node:test";
import assert from "node:assert/strict";
import { practices, practiceLinks, bookmark } from "../site/practices.mjs";
import { progressSummary, readSummary } from "../site/transfer.mjs";

test("Each practice has a unique direct link and can resume before setup", () => {
  for (const [id, practice] of Object.entries(practices)) {
    assert.equal(bookmark("#" + practice.hash), id);
    assert.equal(typeof practice.mount, "function");
    assert.ok(practice.progress(undefined));
    for (const step of practice.steps) {
      assert.ok(practice.shortcut);
      assert.ok(practiceLinks(step).includes('data-act="lab:' + id + '"'));
      assert.ok(
        practiceLinks(step, { [id]: true }).includes("✓ " + practice.shortcut),
      );
    }
  }
  assert.equal(bookmark("#dersler"), undefined);
  assert.equal(bookmark("#unknown"), undefined);
});

test("Additional achievements survive summary export without leaking lab state", () => {
  const ids = Object.keys(practices);
  const state = {
    learned: Object.fromEntries(ids.map((id) => [id, true])),
    labs: Object.fromEntries(ids.map((id) => [id, { draft: "private" }])),
  };
  const text = JSON.stringify(progressSummary(state, []));
  assert.ok(!text.includes("private"));
  assert.deepEqual(readSummary(text).labs, ids);
});
