import test from "node:test";
import assert from "node:assert/strict";
import { route, choose, back } from "../site/setup.mjs";
import { lessonNotes, readings } from "../site/teaching.mjs";

function at(id) {
  const f = {
    answers: { os: "win", hardware: "amd", network: "wired" },
    index: 0,
  };
  f.index = route(f).findIndex((i) => i.id === id);
  return f;
}
test("Her kurulum adımında uygulama içi açıklama var", () => {
  for (const os of ["win", "mac", "ubuntu"]) {
    const answers = { os, network: "wifi", desktop: "GNOME" };
    for (const i of route({ answers })) {
      const note = lessonNotes(i, answers);
      assert.ok(
        note.length && note.every(([k, v]) => k && v.length > 15),
        i.id,
      );
      if (i.command && i.id !== "archinstall") assert.ok(readings[i.id], i.id);
    }
  }
});
test("23. adımda komut çalışınca diskler okunmadan kurucu açılmaz", () => {
  let f = at("lsblk");
  assert.equal(f.index, 22);
  assert.ok(choose(f, "lsblk"));
  assert.equal(choose(f, "lsblk -o NAME,SIZE,MODEL"), "");
  assert.equal(f.index, 22);
  assert.equal(f.reading, "lsblk");
  assert.equal(f.answers.lsblk, undefined);
  f = structuredClone(f);
  assert.match(choose(f, "sda"), /fotoğraf/i);
  assert.match(choose(f, "sdb"), /USB/);
  assert.equal(f.index, 22);
  assert.equal(choose(f, "nvme0n1"), "");
  assert.equal(f.answers.lsblk, "lsblk -o NAME,SIZE,MODEL");
  assert.equal(route(f)[f.index].id, "archinstall");
  assert.equal(f.reading, undefined);
});
test("UEFI çıktısından geri dönülebilir, yanlış yorum ilerletmez", () => {
  const f = at("uefi");
  const i = f.index,
    line = route(f)[i].command;
  choose(f, line);
  back(f);
  assert.equal(f.index, i);
  assert.equal(f.reading, undefined);
  choose(f, line);
  assert.ok(choose(f, "size"));
  assert.equal(f.index, i);
  assert.equal(choose(f, "bits"), "");
  assert.equal(f.index, i + 1);
});
