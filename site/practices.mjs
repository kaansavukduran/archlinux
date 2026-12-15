// Each simulator has its own saved state. A shortcut never advances the main installation.
import { mountFirmware } from "./firmware.mjs";

export const practices = {
  firmware: {
    mount: mountFirmware,
    title: "UEFI ve Secure Boot",
    summary:
      "Açılış tuşunu bul, USB’yi başlat ve değişiklikleri kaydetmeden geri al. Şifreli bir bilgisayarda ne zaman durman gerektiğini dene.",
    hash: "uefi",
    steps: ["power", "boot"],
    shortcut: "USB açılmadı mı? UEFI ayarlarını dene",
    progress: (state) =>
      Object.keys(state?.passed || {}).length + " / 2 bilgisayar",
  },
};
export function practiceLinks(step, done) {
  return Object.entries(practices)
    .filter(([, p]) => p.steps?.includes(step))
    .map(
      ([id, p]) =>
        `<button class="labLink" data-act="lab:${id}">${done?.[id] ? "✓ " : ""}${p.shortcut} →</button>`,
    )
    .join("");
}
export function bookmark(hash) {
  return Object.keys(practices).find((id) => hash === "#" + practices[id].hash);
}
