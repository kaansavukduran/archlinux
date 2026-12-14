import { mountBootlab } from "./bootlab.mjs";
import { mountReal } from "./real.mjs";
import { mountManual } from "./manual.mjs";
import { mountClinic } from "./clinic.mjs";
import { mountDaily } from "./daily.mjs";
import { version } from "./version.mjs";
import { route } from "./setup.mjs";
import { mountHardware } from "./hardware.mjs";
import { mountInstaller } from "./installer.mjs";
const tracks = {
  hardware: [
    mountHardware,
    "Bilgisayarımı tanı",
    "Windows, Mac veya Ubuntu içinde parçaları bul. Kendi hedefin için kurulum önerisini ve dört deneyi incele.",
  ],
  installer: [
    mountInstaller,
    "Archinstall 4.5 · Serbest prova",
    "Ağı denetle, diski işaretle, kullanıcı ve masaüstü seç. Menüde istediğin sırayla ilerle. F1 ile yardımı açabilirsin.",
  ],
  daily: [
    mountDaily,
    "Günlük kullanım",
    "Oturum değiştir. Plasma, GNOME ve Xfce ile belgelerini düzenle, sıkıştır ve yedekten aç. Paket kaynağı seç ve ayarlarını geri al.",
  ],
  clinic: [
    mountClinic,
    "Sorunu bul ve çöz",
    "Ağ, hizmetler, disk, yedek, güncelleme ve oturum sorunlarını çöz. Önce ipuçlarıyla çalış, sonra farklı bilgisayarda kendini dene.",
  ],
  manual: [
    mountManual,
    "Elle kurulum ve kurtarma",
    "ext4 veya Btrfs ile sistemi kur. Değişen disk adlarıyla tekrar dene. Bozulan bir açılış kaydını verileri silmeden onar.",
  ],
  real: [
    mountReal,
    "Gerçek Arch ekranları",
    "Kurulum kalıbında gördüğümüz dört ekranı büyüt. İlk komut satırını, disk adlarını, menüleri ve eksik ayarları bul.",
  ],
  bootlab: [
    mountBootlab,
    "Açılış ve Wi-Fi sorunları",
    "Farklı bir açılış tuşuyla USB’yi bul. Güvenli açılış uyarısında dur. UEFI ve kablosuz bağlantı sorunlarını beş örnekte çöz.",
  ],
};
function record(s, id, value) {
  s.learned ??= {};
  s.learned[id] = value;
}
function progress(s, id) {
  const n = Object.keys(s.learned || {}).filter(
    (k) => k === id || k.startsWith(id + "-"),
  ).length;
  if (id === "bootlab")
    return (
      (s.labs?.bootlab?.passed || []).filter(Boolean).length + " / 5 deney"
    );
  if (id === "real")
    return (s.labs?.real?.passed || []).filter(Boolean).length + " / 4 ekran";
  if (id === "manual")
    return [
      s.learned?.manual ? "✓ Kurulum" : "",
      s.learned?.rescue ? "✓ Kurtarma" : "",
    ]
      .filter(Boolean)
      .join(" · ");
  if (id === "hardware")
    return [
      s.learned?.hardware ? "Hedef incelendi" : "",
      (s.labs?.hardware?.passed || []).filter(Boolean).length + " / 4 deney",
    ]
      .filter(Boolean)
      .join(" · ");
  if (id === "installer") return n ? "✓ Prova tamamlandı" : "";
  if (id === "daily" || id === "clinic")
    return n + " / " + (id === "daily" ? 7 : 8) + " görev";
  return n ? n + " görev tamamlandı" : "";
}
export function showAcademy(s, save, render, desktop) {
  const name = s.lab;
  const desk = document.getElementById("desk");
  document.body.className = "setup studying";
  document.getElementById("bar").innerHTML = "";
  desk.setAttribute("aria-label", "Arch Atölyesi · Uygulamalı dersler");
  window.scrollTo(0, 0);
  s.labs ??= {};
  const answers = s.setup?.answers || s.configuration || {};
  const exit = () => {
    s.lab = s.returnMap ? "map" : "";
    delete s.returnMap;
    render();
  };
  if (Object.hasOwn(tracks, name)) {
    const state = (s.labs[name] ??= {});
    const complete = (result) => {
      if (name === "installer") {
        record(s, "installer", true);
        s.lastInstall = {
          desktop: result.desktop || "Minimal",
          fs: result.fs,
          network: result.network,
        };
        delete s.labs.installer;
        s.lab = "map";
        delete s.returnMap;
        return render();
      }
      if (name === "hardware") {
        s.suggested = { route: result.route, cpu: result.cpu, gpu: result.gpu };
        record(s, name, true);
      } else if (typeof result === "string") record(s, result, true);
      save();
    };
    const container = document.createElement("div");
    container.className = "labMount";
    desk.replaceChildren(container);
    tracks[name][0](container, { state, save, exit, complete, answers });
    save();
    return;
  }
  const current = s.setup ? route(s.setup)[s.setup.index] : null;
  const line = (n, name, text, link, flag = "") =>
    `<button class="lessonLink" data-destination="${link}"><b>${n}</b><span><strong>${name}</strong>${text}${flag ? "<em>" + flag + "</em>" : ""}</span><i aria-hidden="true">›</i></button>`;
  const item = (id) => [id, tracks[id]];
  const post = ["daily", "clinic", "manual"];
  const lesson = ([id, [, name, text]], n) =>
    line(n, name, text, id, progress(s, id));
  const here = current
    ? "Adım " + (s.setup.index + 1) + " · " + current.title
    : "Masaüstü · Ders " + (s.step + 1);
  const ready = s.lastInstall;
  desk.innerHTML = `<div class="studyMap"><div class="brand">Arch Atölyesi <small>Prova · ${version}</small></div><div class="mapBody"><h1 tabindex="-1">Ders haritası</h1>
 <p>İlk kez kuruyorsan rehberli yolu izle. Her ek alıştırma ayrı bir sanal bilgisayar kullanır. Ana dersindeki ayarların ve ilerlemen değişmez.</p>
 <button class="resumeCourse" data-destination="return">Kaldığım yere dön <span>${here} →</span></button>
 <h2>Kurulum ve ilk açılış</h2>
 ${lesson(item("hardware"), 1)}
 ${line(2, current ? "Rehberli kurulum" : "Kurulum kaydım", current ? "USB hazırlığından ilk oturuma kadar birlikte ilerleyelim." : "Kurulum tercihlerini gör veya yeni bir prova başlat.", current ? "return" : "install", current ? "" : "✓ İlk oturum açıldı")}
 ${lesson(item("bootlab"), 3)}
 ${lesson(item("real"), 4)}
 ${lesson(item("installer"), 5)}
 ${ready ? '<p class="labResult">Son serbest prova · ' + (["Plasma", "Xfce", "GNOME"].includes(ready.desktop) ? ready.desktop : "Metin ekranı") + " · " + (ready.fs === "btrfs" ? "Btrfs" : "ext4") + ". Bu prova ana kurulumunu değiştirmez.</p>" : ""}
 <h2>İlk oturumdan sonra</h2>
 ${current ? line(6, "Masaüstü derslerine hazırlan", "Önce rehberli kurulumu bitir. Ardından 9 derste notunu kaydet, terminalden bul ve sistemi güncelle.", "return", "Kuruluma dön →") : line(6, "Masaüstü dersleri", "Ağ, dosyalar, sistemin iç yapısı, terminal ve paket yönetimi.", "list")}
 ${post.map((t, i) => lesson(item(t), i + 7)).join("")}
 </div></div>`;
  desk.querySelector("h1").focus({ preventScroll: true });
  for (const b of desk.querySelectorAll("[data-destination]"))
    b.onclick = () => {
      const dest = b.dataset.destination;
      if (Object.hasOwn(tracks, dest)) {
        s.lab = dest;
        s.returnMap = true;
        render();
      } else {
        s.lab = "";
        delete s.returnMap;
        if (dest === "return") render();
        else desktop(dest);
      }
    };
}
