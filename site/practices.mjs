// Each simulator has its own saved state. A shortcut never advances the main installation.
import { mountFirmware } from "./firmware.mjs";
import { mountGpulab } from "./gpulab.mjs";
import { mountDual } from "./dual.mjs";
import { mountSessions } from "./sessions.mjs";
import { mountDevices } from "./devices.mjs";
import { mountRecovery } from "./recovery.mjs";
import { mountCapstone } from "./capstone.mjs";
import { mountBasics } from "./basics.mjs";
import { mountMachine } from "./machine.mjs";
import { mountBios } from "./bios.mjs";
import { mountLayout } from "./layout.mjs";
import { mountExplorer } from "./explorer.mjs";
import { mountConsolelab } from "./consolelab.mjs";
import { mountApps } from "./apps.mjs";
import { mountCustom } from "./custom.mjs";
import { mountGraduation } from "./graduation.mjs";
import { mountDiagnose } from "./diagnose.mjs";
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
  gpulab: {
    mount: mountGpulab,
    title: "NVIDIA ve siyah ekran",
    summary:
      "RTX 4060, GTX 1060 ve çift kartlı bir dizüstünde etkin sürücüyü bul, siyah ekranı incele ve sonucu doğrula.",
    hash: "nvidia",
    steps: ["gpu", "services"],
    shortcut: "NVIDIA ile görüntü gelmezse ne yaparım?",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 3 vaka",
  },
  dual: {
    mount: mountDual,
    title: "Windows’u koruyarak Arch kur",
    summary:
      "Disk Yönetimi’nde Windows’a ayrılan alanı küçült. Boş alana Arch kur, iki sistemi de başlat ve Windows dosyanı kontrol et.",
    hash: "cift-acilis",
    steps: ["backup", "partition", "disk"],
    shortcut: "Windows’u korumak için ayrı prova aç",
    progress: (state) => (state?.step ? "Devam et" : "Başla"),
  },
  sessions: {
    mount: mountSessions,
    title: "Dört masaüstünü dene",
    summary:
      "KDE Plasma, GNOME, Xfce ve Hyprland oturumlarında uygulamaları aç, pencereleri yerleştir ve çalışma alanlarını değiştir.",
    hash: "oturumlar",
    steps: ["desktop"],
    shortcut: "Seçmeden önce masaüstlerini dene",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 4 oturum",
  },
  devices: {
    mount: mountDevices,
    title: "Oyun, kayıt ve aygıtlar",
    summary:
      "Steam’de Proton’u ayarla, OBS ile pencere kaydet, Bluetooth eşleşmesini kontrol et ve yazıcıdan deneme sayfası al.",
    hash: "aygitlar",
    steps: ["audio"],
    shortcut: "Oyun, ekran kaydı ve aygıtları dene",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 4 görev",
  },
  recovery: {
    mount: mountRecovery,
    title: "Güncelleme ve sistem onarımı",
    summary:
      "İndirme hatasını düzelt, sorunlu paketin önceki sürümünü dene ve açılmayan sistemi USB’den onar. Sonra çalıştığını doğrula.",
    hash: "kurtarma",
    steps: ["reboot"],
    shortcut: "Güncellemeden sonra sistem açılmazsa ne yaparım?",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 3 arıza",
  },
  graduation: {
    mount: mountGraduation,
    title: "Mezuniyet · Bakım ve kurtarma",
    summary:
      "Notunu ayrı diske yedekle. Arch’ı güncelle, çalışan çekirdeği doğrula ve bozulan notu geri getir.",
    hash: "mezuniyet",
    steps: [],
    shortcut: "",
    progress: (s) =>
      s?.won
        ? "✓ Bakım tamamlandı · Ustalık sınavını bitir"
        : s?.trained
          ? "✓ Prova tamamlandı · Yardımsız dene"
          : s?.attempt
            ? "Kaldığın yerden devam et"
            : "Rehberle başla",
  },
  capstone: {
    mount: mountCapstone,
    title: "Kurulum pratiği ve ustalık sınavı",
    summary:
      "Önce yardımla kur, sonra iki bilgisayarda pratik yap. Sınavda diskleri seri numarasıyla ayırt et, arızayı gider ve ilk oturumu doğrula.",
    hash: "final",
    steps: [],
    shortcut: "",
    progress: (state) => {
      const count = (marks) =>
        [marks?.desktop, marks?.laptop].filter(Boolean).length;
      return (
        "Pratik " +
        count(state?.passed) +
        "/2 · Ustalık " +
        count(state?.masters) +
        "/2"
      );
    },
  },
  basics: {
    mount: mountBasics,
    title: "Bilgisayar nasıl çalışır?",
    summary:
      "Parçaları seçerek bilgisayarı başlat. Windows, Ubuntu ve Arch’ı karşılaştır. Kaydetmeden kapattığında notuna ne olduğunu gör.",
    hash: "temeller",
    steps: [],
    shortcut: "",
    progress: (state) => (state?.n || 0) + " / 13 adım",
  },
  machine: {
    mount: mountMachine,
    title: "Kendi bilgisayarını oluştur",
    summary:
      "İşlemci, ekran kartı, bellek, anakart, bağlantı ve disklerini seç. Mevcut dosyalara göre hangi noktada durman gerektiğini gör.",
    hash: "bilgisayar",
    steps: [],
    shortcut: "",
    progress: (state) =>
      state?.draft ? "Düzenlemeye devam et" : "Profil oluştur",
  },
  bios: {
    mount: mountBios,
    title: "Anakart menüleri ve açılış sorunları",
    summary:
      "ASUS, MSI ve Gigabyte örneklerinde USB’yi bul. Açılış sırasını, güvenlik uyarısını, görünmeyen SSD’yi ve Wi-Fi kartını incele.",
    hash: "bios",
    steps: ["key"],
    shortcut: "Menüm farklı · Anakartıma göre dene",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 5 arıza",
  },
  layout: {
    mount: mountLayout,
    title: "Diski böl ve dosyaları yerleştir",
    summary:
      "Bir diskte kök ve ev alanını ayır, sonra ev klasörünü ikinci diske taşı. Açılışta hangi dosyanın nereden okunduğunu kontrol et.",
    hash: "diskler",
    steps: ["lsblk", "partition"],
    shortcut: "Disklerimi şemada düzenle",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 2 düzen",
  },
  explorer: {
    mount: mountExplorer,
    title: "Linux klasörlerini keşfet",
    summary:
      "Dosya yöneticisini ve terminali birlikte kullan. Bir klasöre tıkla, yolunu oku, notunu terminalden düzenle ve dosyadaki değişikliği gör.",
    hash: "klasorler",
    steps: [],
    shortcut: "",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 8 keşif",
  },
  consolelab: {
    mount: mountConsolelab,
    title: "Terminalde çalış",
    summary:
      "Bash ve Zsh’de dosyaları düzenle, izinleri kontrol et, komutları birbirine bağla. Süreçleri, hizmetleri ve tam sistem güncellemesini dene.",
    hash: "terminal",
    steps: [],
    shortcut: "",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length +
      " / 7 çalışma",
  },
  apps: {
    mount: mountApps,
    title: "Arch ile bir gün",
    summary:
      "Tarayıcı, kod editörü, müzik ve sohbet uygulamalarını kur. AUR tarifini incele, Flatpak’i dene, sunum yap ve oyunları çalıştır.",
    hash: "gunluk-isler",
    steps: [],
    shortcut: "",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 6 görev",
  },
  custom: {
    mount: mountCustom,
    title: "Masaüstünü kişiselleştir",
    summary:
      "KDE, GNOME ve Hyprland’ı özelleştir. Wayland, X11, terminal, kısayollar, başlangıç uygulamaları, LTS çekirdeği ve bellek kullanımını dene.",
    hash: "kisisellestir",
    steps: [],
    shortcut: "",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 8 deney",
  },
  diagnose: {
    mount: mountDiagnose,
    title: "Arızanın nedenini bul",
    summary:
      "Belirtileri incele, günlüklerden kanıt topla. Nedeni belirle, güvenli onarımı seç ve sonucu doğrula.",
    hash: "ariza",
    steps: [],
    shortcut: "",
    progress: (state) =>
      Object.values(state?.passed || {}).filter(Boolean).length + " / 10 arıza",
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
