import { latestMachine } from "./maintenance.mjs";
import { matchProfile } from "./machine.mjs";
import { practices } from "./practices.mjs";
import { mountTune } from "./tune.mjs";
import { mountStorage } from "./storage.mjs";
import { lessons } from "./model.mjs";
import { mountTransfer } from "./transfer.mjs";
import { mountExam } from "./exam.mjs";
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
  ...Object.fromEntries(
    Object.entries(practices).map(([id, p]) => [
      id,
      [p.mount, p.title, p.summary],
    ]),
  ),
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
  exam: [
    mountExam,
    "Genel sınav · 28 görev",
    "Bir dizüstü ve bir masaüstü bilgisayarda 28’er görevi yardım almadan tamamla. Her iki turda da dosyaları koru ve arızayı çöz.",
  ],
  transfer: [
    mountTransfer,
    "İlerleme özetim",
    "Tamamladığın görevleri yazdır veya kişisel özetini başka cihaza taşı. Notlar ve özel bilgiler dosyada yer almaz.",
  ],
  storage: [
    mountStorage,
    "Şifreleme, yedek ve çift açılış",
    "Şifreli diski örnek anahtarla aç. Anlık görüntü ile ayrı yedeği karşılaştır. Windows ve açılış bölümlerini koru.",
  ],
  tune: [
    mountTune,
    "Bilgisayarına ince ayar yap",
    "Ekran, kulaklık, mikrofon, güç ve bellek ayarlarını dene. Önceki durumla karşılaştır ve değişikliği geri al.",
  ],
};
function record(s, id, value) {
  s.learned ??= {};
  s.learned[id] = value;
}
function progress(s, id) {
  if (Object.hasOwn(practices, id))
    return id !== "capstone" && s.learned?.[id]
      ? "✓ Tamamlandı"
      : practices[id].progress?.(s.labs?.[id]) || "";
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
  if (id === "tune")
    return (
      Object.values(s.labs?.tune?.passed || {}).filter(Boolean).length +
      " / 4 deney"
    );
  if (id === "storage") return (s.labs?.storage?.passed || 0) + " / 3 görev";
  if (id === "exam")
    return s.learned?.["exam-master"]
      ? "✓ İki sınavı da geçtin"
      : [s.learned?.["exam-laptop"], s.learned?.["exam-desktop"]].filter(
          Boolean,
        ).length + " / 2 sınav";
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
  const currentAnswers = s.setup?.answers || s.configuration || {};
  const answers = { ...currentAnswers };
  if (!answers.hardware && s.machine) matchProfile(answers, s.machine);
  const applyMachine = (machine) => {
    s.machine = machine;
    if (s.setup && s.setup.index <= 1) matchProfile(s.setup.answers, machine);
  };
  const exit = () => {
    if (s.returnMap) s.lastLab = name;
    s.lab = s.returnMap ? "map" : "";
    delete s.returnMap;
    render();
  };
  const visit = (id) => {
    s.lab = id;
    s.returnMap = true;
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
        s.lastLab = "installer";
        s.lab = "map";
        delete s.returnMap;
        return render();
      }
      if (name === "hardware") {
        s.suggested = { route: result.route, cpu: result.cpu, gpu: result.gpu };
        record(s, name, true);
      } else if (typeof result === "string") {
        record(s, result, true);
        if (result === "mastery") s.graduateSource = latestMachine(state);
        if (s.learned.mastery && s.learned.maintenance)
          record(s, "graduation", true);
      }
      save();
    };
    const container = document.createElement("div");
    container.className = "labMount";
    desk.replaceChildren(container);
    if (name === "transfer")
      mountTransfer(container, { s, save, exit, lessons });
    else
      tracks[name][0](container, {
        state,
        save,
        exit,
        complete,
        answers,
        machine: s.machine,
        machineLabel: latestMachine(s.labs.capstone) || s.graduateSource,
        mastery: !!s.learned?.mastery,
        visit,
        applyMachine,
        workspace: (s.sandbox ??= {}),
      });
    save();
    return;
  }
  const current = s.setup ? route(s.setup)[s.setup.index] : null;
  const line = (n, name, text, link, flag = "") =>
    `<button class="lessonLink" data-destination="${link}"><b>${n}</b><span><strong>${name}</strong>${text}${flag ? "<em>" + flag + "</em>" : ""}</span><i aria-hidden="true">›</i></button>`;
  let number = 0;
  const lesson = (id) => {
    const [, name, text] = tracks[id];
    return line(
      id === "transfer" ? "↓" : ++number,
      name,
      text,
      id,
      progress(s, id),
    );
  };
  const here = current
    ? "Adım " + (s.setup.index + 1) + " · " + current.title
    : "Masaüstü · Ders " + (s.step + 1);
  const ready = s.lastInstall;
  const desktopDone = lessons.filter((l) => l.done(s)).length;
  const nextLesson = lessons.findIndex((l) => !l.done(s));
  const status = current
    ? "Adım " + (s.setup.index + 1) + " / " + route(s.setup).length
    : "✓ İlk oturum açıldı";

  desk.innerHTML = `<div class="studyMap"><div class="brand">Arch Atölyesi <small>Prova · ${version}</small></div><div class="mapBody"><h1 tabindex="-1">Ders haritası</h1>
 <p>İlk kez başlıyorsan önce bilgisayarın içini incele. Profilini oluşturup rehberli kuruluma geç. Ek alıştırmalarda çalışırken kurulum adımın korunur.</p>
 <button class="resumeCourse" data-destination="return">Kaldığım yere dön <span>${here} →</span></button>
 <div class="mapJumps" aria-label="Ders bölümleri"><button data-group="install">Kurulum</button><button data-group="desktop">İlk oturum</button><button data-group="advanced">İleri</button><button data-group="exam">Sınavlar</button></div>
 <label class="mapFind">Derslerde ara<input type="search" autocomplete="off" maxlength="64" placeholder="Örn. NVIDIA, disk, Steam" /></label>
 <div class="mapMatches" role="status"></div>
 <h2 tabindex="-1" id="group-install">Kurulum ve ilk açılış</h2>
 ${lesson("basics")}
 ${lesson("hardware")}
 ${lesson("machine")}
 ${line(++number, current ? "Rehberli kurulum" : "Kurulum kaydım", current ? "USB hazırlığından ilk oturuma kadar birlikte ilerleyelim." : "Kurulum tercihlerini gör veya yeni bir prova başlat.", current ? "return" : "install", status)}
 ${lesson("firmware")}
 ${lesson("bios")}
 ${lesson("bootlab")}
 ${lesson("real")}
 ${lesson("layout")}
 ${lesson("dual")}
 ${lesson("installer")}
 ${ready ? '<p class="labResult">Son serbest prova · ' + (["Plasma", "Xfce", "GNOME"].includes(ready.desktop) ? ready.desktop : "Metin ekranı") + " · " + (ready.fs === "btrfs" ? "Btrfs" : "ext4") + ". Bu prova ana kurulumunu değiştirmez.</p>" : ""}
 <h2 tabindex="-1" id="group-desktop">İlk oturumdan sonra</h2>
 ${current ? line(++number, "Masaüstü derslerine hazırlan", "Önce rehberli kurulumu bitir. Ardından 9 derste notunu kaydet, terminalden bul ve sistemi güncelle.", "return", "Kuruluma dön →") : line(++number, "Masaüstü dersleri", nextLesson >= 0 ? "Sırada · " + lessons[nextLesson].name : "Ağ, dosyalar, sistemin iç yapısı, terminal ve paket yönetimi.", "list", desktopDone + " / 9 ders")}
 ${lesson("explorer")}
 ${lesson("consolelab")}
 ${lesson("daily")}
 ${lesson("sessions")}
 ${lesson("devices")}
 ${lesson("apps")}
 ${lesson("clinic")}
 ${lesson("gpulab")}
 <h2 tabindex="-1" id="group-advanced">İleri alıştırmalar</h2>
 ${lesson("manual")}
 ${lesson("tune")}
 ${lesson("custom")}
 ${lesson("storage")}
 ${lesson("recovery")}
 ${lesson("diagnose")}
 <h2 tabindex="-1" id="group-exam">Kendi başına dene</h2>
 ${lesson("exam")}
 ${lesson("capstone")}
 ${lesson("graduation")}
 <p class="mapNote">Gerçek Arch’ı denemek için Kurulum pratiği ve ustalık sınavı → Gerçek Arch’a geçiş → VirtualBox rehberi yolunu izle. Yalnızca yeni ve boş bir sanal disk kullan.</p>
 ${lesson("transfer")}
 </div></div>`;
  wireSearch(desk);
  for (const jump of desk.querySelectorAll("[data-group]"))
    jump.onclick = () => {
      const search = desk.querySelector(".mapFind input");
      search.value = "";
      search.oninput();
      const heading = desk.querySelector("#group-" + jump.dataset.group);
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
    };
  const returning = desk.querySelector(
    '[data-destination="' +
      (Object.hasOwn(tracks, s.lastLab) ? s.lastLab : "-") +
      '"]',
  );
  if (returning) {
    returning.focus({ preventScroll: true });
    returning.scrollIntoView({ block: "center" });
  } else desk.querySelector("h1").focus({ preventScroll: true });
  delete s.lastLab;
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

const terms = {
  basics: "RAM SSD Linux bilgisayarın içi çekirdek güç",
  machine: "profil anakart CPU GPU NVIDIA Intel AMD RAM SSD HDD",
  return: "USB Rufus Etcher Windows Mac Ubuntu yedek",
  bios: "MSI ASUS Gigabyte BIOS Legacy güvenli açılış",
  layout:
    "disk bölümleme GPT MBR LUKS şifreleme EFI /boot /home Btrfs ext4 zram swap",
  explorer:
    "dizin dosya sistemi /home /etc /usr /dev /var /proc /tmp ls pwd cat",
  consolelab:
    "nano sudo pacman chmod kullanıcı izinler süreçler ps systemctl systemd boru yönlendirme",
  apps: "Firefox Chromium Discord Spotify VS Code yay Steam Proton Wine Bluetooth mikrofon yazıcı monitör oyun Türkçe",
  devices: "Steam OBS CUPS bluetooth oyun ekran kaydı Proton",
  sessions: "KDE Plasma GNOME Xfce Hyprland",
  custom:
    "KDE Plasma GNOME Hyprland LTS çekirdek otomatik başlatma bellek RAM tema panel",
  recovery: "paket geri alma pacman açılmıyor arıza initramfs chroot",
  gpulab: "sürücü ekran kartı GTX RTX nouveau PRIME hibrit",
  diagnose:
    "arıza siyah ekran internet paket çakışması disk dolu GDM NVIDIA geri yükleme yedek günlük",
  exam: "sanal makine",
  graduation:
    "mezuniyet güncelleme çekirdek yedekten geri yükleme pacman -Syu uname cp kurtarma",
  capstone:
    "öğreniyorum pratik yapıyorum final VirtualBox sanal makine Archinstall değişken donanım",
};
const fold = (value) =>
  value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");
function wireSearch(desk) {
  const search = desk.querySelector(".mapFind input");
  const result = desk.querySelector(".mapMatches");
  const rows = [...desk.querySelectorAll(".lessonLink")].map((row) => [
    row,
    fold(row.textContent + " " + (terms[row.dataset.destination] || "")),
  ]);
  search.oninput = () => {
    const words = fold(search.value.trim()).split(/\s+/);
    let count = 0;
    for (const [row, text] of rows) {
      row.hidden = !words.every((word) => text.includes(word));
      if (!row.hidden) count++;
    }
    for (const element of desk.querySelectorAll(
      ".mapBody h2,.mapBody .mapNote,.mapBody .labResult",
    ))
      element.hidden = !!words[0];
    result.textContent = !words[0]
      ? ""
      : count
        ? count + " sonuç"
        : "Bu konuda ders bulunamadı. Daha kısa bir kelime dene.";
  };
}
