import { profileParts } from "./machine.mjs";
import { diskMenu } from "./mastery.mjs";
import {
  cpus,
  cardName,
  cardError,
  drivers,
  driverError,
  driverHelp,
  hasNvidia,
} from "./graphics.mjs";
// Interactive rehearsal for the Arch 2026.12.01 ISO (archinstall 4.5-1).
// All effects are transitions in a local model. No shell, password or disk access.
const target = "/dev/nvme0n1";
const destination = (storage) =>
  storage ? "/dev/" + storage.target.name : target;
const disks = [
  [
    "/dev/sda",
    "ARSIV · 512 GiB",
    "sda1   ntfs    512 GiB\nFotoğrafların bulunduğu arşiv. Bunu seçersen otomatik düzen verilerini silebilir.",
  ],
  [
    "/dev/sdb",
    "ATOLYE USB · 16 GiB",
    "sdb1   iso9660\nsdb2   vfat\nBu, şu an çalıştığın kurulum belleği.",
  ],
  [
    target,
    "BOS-SSD · 128 GiB",
    "No partitions\nBu deneme bilgisayarında boş olduğunu önceden doğruladığımız iç disk. Gerçekte isim ve boyut tek başına yetmez.",
  ],
];
const desktops = { Plasma: "KDE Plasma", GNOME: "GNOME", Xfce: "Xfce4" };
const greeters = {
  Plasma: "plasma-login-manager",
  GNOME: "gdm",
  Xfce: "lightdm-gtk-greeter",
};
const languages = ["English", "Türkçe"];
const keys = ["us", "trq", "trf", "de", "fr"];
const locales = ["en_US.UTF-8", "tr_TR.UTF-8", "de_DE.UTF-8", "fr_FR.UTF-8"];
const available = [
  "btop",
  "chromium",
  "firefox",
  "git",
  "htop",
  "nano",
  "tree",
  "vim",
  "vlc",
];
const yesNo = [
  ["yes", "Yes", "Evet"],
  ["no", "No", "Hayır"],
];
const routes = [
  ["language", "Archinstall language", "Kurucunun dili"],
  ["locale", "Locales", "Klavye ve bölge"],
  ["mirror", "Mirrors and repositories", "İndirme sunucuları"],
  ["diskMenu", "Disk configuration", "Disk düzeni"],
  ["swap", "Swap", "Takas alanı"],
  ["loader", "Bootloader", "Açılış programı"],
  ["kernels", "Kernels", "Çekirdekler"],
  ["firmware", "Additional firmware", "Ek aygıt yazılımı"],
  ["hostname", "Hostname", "Bilgisayar adı"],
  ["auth", "Authentication", "Hesaplar ve yetkiler"],
  ["profile", "Profile", "Kurulum türü"],
  ["apps", "Applications", "Ses ve diğer hizmetler"],
  ["network", "Network configuration", "Kurulum sonrası ağ"],
  ["pacman", "Pacman", "Paket yöneticisi"],
  ["packages", "Additional packages", "Ek paketler"],
  ["zone", "Timezone", "Saat dilimi"],
  ["ntp", "Automatic time sync (NTP)", "Saat eşitleme"],
  ["save", "Save configuration", "Ayarları kaydet"],
  ["confirm", "Install", "Kurulumu denetle"],
  ["abort", "Abort", "Vazgeç"],
];
const routeTitle = (id) => routes.find((r) => r[0] === id)?.[1];
const desc = {
  language:
    "Kurucunun dili ile kurulan sistemin dili ayrı. Türkçe seçersen İngilizce menü satırlarının altında Türkçe karşılıkları görürsün. F1 ile ayrıca yardım açılır.",
  locale:
    "Türkçe Q için trq, Türkçe tarih ve metin için tr_TR.UTF-8 kullanabilirsin. Bunları birbirinden bağımsız seçersin.",
  mirror:
    "Bir ayna aynı paketleri sunan başka bir bilgisayardır. Başlangıç listesini koruyabilir veya bölge seçebilirsin.",
  diskMenu:
    "Partitioning, diski bölümlere ayırır. Yalnızca içeriğini kontrol ettiğin boş eğitim diskini kullan. USB ile arşivi koru.",
  swap: "RAM dolarken az kullanılan veriler sıkıştırılabilir. zram bunu yine RAM içinde yapar.",
  loader:
    "UEFI iç diskteki açılış programını bulur. Bu program Linux’u başlatır. Burada Systemd-boot hazır.",
  kernels:
    "Çekirdek, yazılım ile donanım arasında çalışır. linux standart seçim. linux-lts daha uzun süre desteklenen bir dal.",
  firmware:
    "Bazı donanımlar ek yazılım ister. Örnek bilgisayarın bunlara ihtiyacı yok.",
  hostname:
    "Bu bilgisayarı ağda tanıtan kısa ad. Kişinin kullanıcı adından bağımsızdır.",
  auth: "Günlük işler için User account üzerinden bir kullanıcı ekle. Yönetici işleri için sudo izni verebilirsin.",
  profile:
    "Pencereli bir sistem için Type → Desktop yolunu aç. Profil seçmeden devam edersen metinle oturum açarsın.",
  apps: "Mikrofon ve hoparlör için Audio bölümünde PipeWire seçebilirsin. Gerekmeyen hizmetleri kapalı bırakabilirsin.",
  network:
    "USB’deki ağ bağlantısı geçici. Masaüstünde bağlantıları yönetmek için Use Network Manager (default backend) seçebilirsin.",
  pacman:
    "Pacman uygulamaları kurar ve günceller. Ek programlar için ana menüdeki Additional packages satırı kullanılır.",
  packages:
    "Paket, bir program için gereken dosyaları içerir. Örneğin tree klasörleri dallanarak gösterir. Bu liste kısaltıldı.",
  zone: "İnternetten doğru zamanı almak ile yerel saati seçmek iki ayrı ayar. Türkiye için Europe/Istanbul.",
  ntp: "Bilgisayarın saatini güvenilir zaman sunucularıyla eşitler. Kapalıysa saatini kendin takip edersin.",
  save: "Seçimleri tekrar kullanmak üzere saklar. Gerçek kurucuda kullanıcı bilgilerini kaydetmek gizlilik riski taşır.",
  confirm:
    "Önce eksik ayarları ve uyarıları incele. Doğru diski gördüğünden emin değilsen No ile geri dön.",
  abort:
    "Kurucuyu kapatmak işletim sistemini kurmaz. Prova ayarlarını silmeden önce onay isteyeceğiz.",
};
const initial = () => ({
  hostname: "archlinux",
  keymap: "us",
  locale: "en_US.UTF-8",
  encoding: "UTF-8",
  font: "default",
  regions: [],
  repos: [],
  disk: "",
  fs: "",
  home: false,
  subvol: false,
  encrypt: false,
  zram: "zstd",
  bootloader: "Systemd-boot",
  uki: true,
  plymouth: false,
  kernels: ["linux"],
  firmware: [],
  user: "",
  sudo: false,
  root: false,
  desktop: "",
  greeter: "",
  driver: "",
  flavor: "",
  audio: "",
  bluetooth: false,
  print: false,
  power: "",
  firewall: "",
  fonts: [],
  network: "",
  color: false,
  packages: [],
  zone: "UTC",
  ntp: true,
});
export function initInstaller(s, answers = {}) {
  if (!s.config) {
    Object.assign(s, {
      config: initial(),
      page: "check",
      hints: true,
      hardware: "Intel",
      graphics: "intel",
      wifi: answers.network === "wifi",
      ...(answers.storage
        ? { storage: answers.storage, ssid: answers.ssid }
        : {}),
      ...(answers.ram ? { ram: answers.ram } : {}),
      history: {},
      cursor: 0,
      filter: "",
      marked: [],
      message: "",
    });
  }
  // A lab may have been opened before the learner chose a target PC.
  // A newer choice only invalidates incompatible driver settings.
  if (Object.hasOwn(cpus, answers.hardware) && !cardError(answers)) {
    s.hardware = answers.hardware === "amd" ? "AMD" : "Intel";
    s.graphics = answers.graphics;
    s.family = answers.family;
    const parts = profileParts(answers);
    s.cpuName = parts.cpuName;
    s.gpuName = parts.gpuName;
    if (parts.ram) s.ram = parts.ram;
  }
  if (!s.graphics) s.graphics = s.hardware === "AMD" ? "amd" : "intel";
  for (const config of [s.config, s.copy]) {
    if (!config?.desktop) continue;
    const key = Object.keys(drivers).find((k) => drivers[k] === config.driver);
    if (driverError(s, key, false)) {
      config.driver = drivers.open;
      s.message =
        "Ekran kartı değişti. Profile → Graphics driver altında sürücüyü yeniden kontrol et.";
    }
  }
  // Never resume an irreversible action when reopened.
  if (s.page === "countdown")
    go(
      s,
      "confirm",
      "Sayfayı yeniden açtın. Sayımı durdurduk. Kararını tekrar kontrol et.",
    );
  return s;
}
function go(s, id, msg = "") {
  s.history[s.page] = s.cursor;
  Object.assign(s, {
    page: id,
    filter: "",
    message: msg,
    cursor: s.history[id] || 0,
    marked: [],
  });
  const v = installerView(s);
  if (v.multi) s.marked = [...v.multi];
  if (v.preset !== undefined)
    s.cursor = Math.max(
      0,
      v.rows.findIndex((x) => x[0] === v.preset),
    );
  s.cursor = Math.min(s.cursor, Math.max(0, v.rows.length - 1));
}
const display = (v) =>
  Array.isArray(v)
    ? v.join(", ")
    : typeof v === "boolean"
      ? v
        ? "Yes"
        : "No"
      : v;
export function installerChecks(c, storage) {
  const errors = [],
    warnings = [];
  if (!c.disk) errors.push("Disk configuration · Kurulum diskini seç.");
  else if (c.disk !== destination(storage) || !c.fs)
    errors.push(
      "Disk configuration · Boş eğitim diskini ve dosya sistemini doğrula.",
    );
  if (!c.root && !(c.user && c.sudo))
    errors.push(
      "Authentication · root parolası veya sudo izni olan kullanıcı gerekiyor.",
    );
  if (!c.kernels.length) errors.push("Kernels · En az bir çekirdek seç.");
  if (!c.network)
    warnings.push(
      "No network configuration selected. Yeni sistemde ağı elle ayarlaman gerekecek.",
    );
  if (!c.desktop)
    warnings.push("Masaüstü seçilmedi. İlk giriş metin ekranında olacak.");
  if (c.desktop && !c.user)
    warnings.push("Grafik oturum için normal kullanıcı oluşturmalısın.");
  return { errors, warnings };
}
function preview(c, storage) {
  const { errors, warnings } = installerChecks(c, storage);
  return [
    errors.length
      ? "Missing configurations:\n" + errors.join("\n")
      : "Ready to install",
    warnings.length ? "Warnings:\n" + warnings.join("\n") : "",
    c.disk &&
      c.disk +
        " (wipe)\n/boot  FAT32  1 GiB\n/      " +
        c.fs +
        (c.home ? "\n/home  " + c.fs : "") +
        (c.subvol ? " · @, @home" : "") +
        (c.encrypt ? " · LUKS" : ""),
    "Bootloader   " + c.bootloader + (c.uki ? " · UKI" : ""),
    "Kernel       " + display(c.kernels),
    "Hostname     " + c.hostname,
    "User         " + (c.user || "—") + (c.sudo ? " · sudo" : ""),
    "Desktop      " + (desktops[c.desktop] || "—"),
    c.flavor,
    c.greeter,
    c.driver,
    "Network      " + (c.network || "—"),
    "Audio        " + (c.audio || "—"),
    "Packages     " + (display(c.packages) || "—"),
    "Locale       " + c.locale + " / " + c.keymap,
    "Timezone     " + c.zone + " · NTP " + display(c.ntp),
  ]
    .filter(Boolean)
    .join("\n");
}
function jsonPreview(c) {
  const partition = (mountpoint, fs_type) => ({ mountpoint, fs_type });
  return JSON.stringify(
    {
      disk_config: {
        config_type: "default_layout",
        device_modifications: [
          {
            device: c.disk,
            wipe: true,
            partitions: [
              partition("/boot", "fat32"),
              partition("/", c.fs),
              ...(c.home ? [partition("/home", c.fs)] : []),
            ],
          },
        ],
      },
      hostname: c.hostname,
      kernels: c.kernels,
      packages: c.packages,
      timezone: c.zone,
    },
    null,
    2,
  );
}
function mainValues(c, language = "English") {
  return {
    language,
    locale: c.locale,
    mirror: c.regions,
    diskMenu: c.disk,
    swap: c.zram || "No",
    loader: c.bootloader,
    kernels: c.kernels,
    firmware: c.firmware,
    hostname: c.hostname,
    auth: c.user || (c.root ? "root" : ""),
    profile: desktops[c.desktop],
    apps: c.audio,
    network: c.network,
    pacman: "Color " + display(c.color),
    packages: c.packages,
    zone: c.zone,
    ntp: c.ntp,
  };
}
const rowsOf = (items) =>
  items.map((x) => (typeof x === "string" ? [x, x] : x));
const back = ["back", "← Back", "Geri dön"];
// A screen holds labels plus a transient handler. Only plain state is ever persisted.
export function installerView(s) {
  const c = s.config,
    id = s.page;
  const units = s.storage ? diskMenu(s.storage) : disks;
  const open = (id, msg) => go(s, id, msg);
  const info = (msg) => {
    s.message = msg;
  };
  const set = (field, v, up = "main") => {
    c[field] = v;
    open(up);
  };
  const page = (title, up, tip, choices, select, extra = {}) => ({
    title,
    up,
    tip,
    rows: rowsOf(choices),
    select,
    ...extra,
  });
  const pick = (title, up, field, choices, tip = desc[id], extra = {}) =>
    page(title, up, tip, choices, (v) => set(field, v, up), {
      preset: c[field],
      ...extra,
    });
  const bool = (title, up, field, tip) =>
    page(title, up, tip, yesNo, (v) => set(field, v === "yes", up), {
      preset: c[field] ? "yes" : "no",
    });
  const multi = (title, up, field, choices, tip = desc[id], extra = {}) =>
    page(title, up, tip, choices, (v) => set(field, v, up), {
      multi: c[field],
      ...extra,
    });
  const menu = (title, up, tip, rows) =>
    page(title, up, tip, [...rows, back], (k) => open(k));
  const text = (title, up, tip, initial, submit) =>
    page(title, up, tip, [], submit, { input: initial });
  const blocked = () =>
    info(
      "Bu yol ilk provaya dahil değil. Başka bir seçim yapabilir veya Esc ile dönebilirsin.",
    );
  switch (id) {
    case "check":
      return page(
        "root@archiso ~ # archinstall",
        null,
        "Kurucu önce internet bağlantısını denetler ve paket listesini alır. Bu denemede yalnızca örnek çıktılar görürsün.",
        [
          ["ok", "Archinstall menüsünü aç"],
          ["test", "Bağlantı hatasını dene"],
        ],
        (k) => open(k === "ok" ? "main" : "offline"),
        {
          log:
            "Fetching Arch Linux package database...\n" +
            (s.wifi ? "Wi-Fi · " + (s.ssid || "Atolye") : "Ethernet") +
            "   OK\narchinstall 4.5-1",
        },
      );
    case "offline":
      return page(
        "Failed to sync Arch Linux package database.",
        "check",
        "Sunucu adını bulamadı. Gerçekte önce bağlantıyı ve DNS’i kontrol edersin. DNS, adresi sunucunun numarasına çevirir.",
        [
          [
            "fix",
            s.wifi
              ? (s.ssid || "Atolye") + " ağına yeniden bağlan"
              : "Sanal ağ kablosunu tak",
          ],
          ["retry", "archinstall · Tekrar dene"],
        ],
        (k) =>
          k === "fix"
            ? open("check", "Bağlantı geri geldi. Kurucu paket listesini aldı.")
            : info(
                "Ağ hâlâ kapalı. Tekrar çalıştırmadan önce bağlantıyı düzelt.",
              ),
        { log: "Could not resolve host\n/var/log/archinstall/install.log" },
      );
    case "main": {
      const values = mainValues(c, s.language);
      const rows = routes.map(([key, name, tr]) => [
        key,
        name,
        tr,
        display(values[key]),
      ]);
      return page(
        "Archlinux",
        null,
        "İstediğin satırdan başlayabilirsin.",
        rows,
        (key) => {
          if (key === "confirm" && installerChecks(c, s.storage).errors.length)
            return info(installerChecks(c, s.storage).errors.join(" "));
          open(key);
        },
        { preview: (k) => (k === "confirm" ? preview(c, s.storage) : desc[k]) },
      );
    }
    case "language":
      return page(
        "Archinstall language",
        "main",
        desc.language,
        languages,
        (v) => {
          s.language = v;
          open(
            "main",
            s.language === "Türkçe"
              ? "Türkçe menü karşılıkları açık. İngilizce etiketleri de görebilirsin."
              : "İngilizce menü seçildi.",
          );
        },
      );
    case "locale":
      return menu("Locales", "main", desc.locale, [
        ["keymap", "Keyboard layout", "Tuş düzeni", c.keymap],
        ["lang", "Locale language", "Sistem dili", c.locale],
        ["encoding", "Locale encoding", "Karakter kodlaması", c.encoding],
        ["font", "Console font", "Konsol yazı tipi", c.font],
      ]);
    case "keymap":
      return pick(
        "Keyboard layout",
        "locale",
        "keymap",
        keys,
        "trq, Türkçe Q düzenidir. trf, Türkçe F düzenidir. Fiziksel tuşlarına uygun olanı seç.",
        { search: true },
      );
    case "lang":
      return pick(
        "Locale language",
        "locale",
        "locale",
        locales,
        "Tarih ve sayıların yazılma biçimini belirler. tr_TR Türkiye’de kullanılan Türkçe demektir.",
        { search: true },
      );
    case "encoding":
      return pick(
        "Locale encoding",
        "locale",
        "encoding",
        ["UTF-8"],
        "Ç, ş ve ğ gibi harfler dahil farklı alfabeleri birlikte gösterebilmek için UTF-8 kullan.",
      );
    case "font":
      return pick(
        "Console font",
        "locale",
        "font",
        ["default", "Lat2-Terminus16", "ter-116n"],
        "Konsol, masaüstünden önce yazıyla çalıştığın ekran. Burada hazır yazı tipini koruyabilirsin.",
        { search: true },
      );
    case "mirror":
      return menu(routeTitle(id), "main", desc.mirror, [
        ["regions", "Select regions", "Bölge seç", display(c.regions)],
        [
          "repos",
          "Optional repositories",
          "İsteğe bağlı depolar",
          display(c.repos),
        ],
      ]);
    case "regions":
      return multi(
        "Select regions",
        "mirror",
        "regions",
        ["Germany", "Netherlands", "Türkiye", "United States"],
        "Yakın bir bölgedeki sunucular bazen daha hızlı yanıt verir. Örnek liste kısaltıldı.",
        { search: true },
      );
    case "repos":
      return multi(
        "Optional repositories",
        "mirror",
        "repos",
        ["multilib"],
        "Bazı 32 bit uygulamalar multilib deposuna ihtiyaç duyar. Bu derste ihtiyaç yok.",
      );
    case "diskMenu":
      return menu("Disk configuration", "main", desc.diskMenu, [
        ["layout", "Partitioning", "Bölüm düzeni", c.disk],
        ...(c.disk
          ? [
              ["lvm", "LVM", "Mantıksal birimler"],
              [
                "encrypt",
                "Disk encryption",
                "Disk şifreleme",
                display(c.encrypt),
              ],
            ]
          : []),
      ]);
    case "layout":
      return page(
        "Select a disk configuration",
        "diskMenu",
        "Otomatik düzen tüm hedef diski yeniden hazırlar. Yalnızca silme iznin olan boş diski kullan. Var olan sistemi koruman gerekiyorsa bu yolu uygulama.",
        [
          [
            "auto",
            "Use a best-effort default partition layout",
            "Otomatik bölümleme",
          ],
          ["manual", "Manual Partitioning", "Bölümleri kendin seç"],
          ["pre", "Pre-mounted configuration", "Hazır bağlama noktaları"],
        ],
        (k) =>
          k === "auto"
            ? open("disks")
            : info(
                k === "manual"
                  ? "Elle bölümleme ayrı bir çalışma. Bu provada tek ve boş diskte otomatik düzeni dene."
                  : "Bu seçenek önceden hazırlanmış bölümler gerektirir. Bu bilgisayarda hazırlamadık.",
              ),
      );
    case "disks":
      return page(
        "Select disks for the installation",
        "layout",
        "Boşluk işaretler veya kaldırır. Enter tüm işaretlileri alır. Hiç seçim yoksa imleçteki disk alınır. Silme iznini ve bölüm listesini kontrol et.",
        units.map(([path, name]) => [path, path, name]),
        (selected) => {
          if (selected.length !== 1 || selected[0] !== destination(s.storage)) {
            if (s.storage) s.unsafe = true;
            const reason =
              selected.length > 1
                ? "Birden çok disk işaretli. Otomatik düzen ikisini de silebilir. Korumak istediğin diskin işaretini kaldır."
                : selected[0] ===
                    (s.storage ? "/dev/" + s.storage.usb.name : "/dev/sdb")
                  ? "Bu kurulum USB’si. Seçimi kaldır, boş iç diski bul."
                  : "Arşivde fotoğrafların var. Seçimi kaldır, boş diski kontrol et.";
            return info(
              reason +
                (s.storage
                  ? " Diskte değişiklik yapılmadı. Bu tur alıştırma sayılıyor."
                  : ""),
            );
          }
          open("fs");
        },
        {
          multi: c.disk ? [c.disk] : [],
          preview: (k) =>
            "Partitions · " + k + "\n" + units.find((d) => d[0] === k)[2],
        },
      );
    case "fs":
      return page(
        "Select main filesystem",
        "disks",
        "Dosyaların diske nasıl yerleşeceğine karar veriyorsun. ext4 sade bir başlangıç. Btrfs alt birimlere izin verir.",
        ["btrfs", "ext4", "xfs", "f2fs"],
        (v) => {
          s.pendingFs = v;
          open(v === "btrfs" ? "subvol" : "home");
        },
      );
    case "subvol":
      return page(
        "Use BTRFS subvolumes with a default structure?",
        "fs",
        "Alt birim, tek bir dosya sistemi içinde ayrı yönetilen alandır. Hazır düzen @ ve @home oluşturur.",
        yesNo,
        (v) => {
          s.subvol = v === "yes";
          open("compression");
        },
      );
    case "compression":
      return page(
        "Btrfs mount options",
        "subvol",
        "Sıkıştırma diskte yer kazandırabilir. Bu örnekte basit bir yapı seçebilirsin.",
        ["Use compression", "No compression"],
        (v) => {
          s.compress = v === "Use compression";
          if (s.subvol) finishDisk(s, false);
          else open("home");
        },
      );
    case "home":
      return page(
        "Create a separate partition for /home?",
        "fs",
        "Kişisel dosyalar /home içindedir. No seçersen aynı kök bölümde kalır. Yes ayrı bir alan ayırır. İkisi de mümkündür.",
        yesNo,
        (v) => finishDisk(s, v === "yes"),
      );
    case "lvm":
      return page(
        "LVM",
        "diskMenu",
        "LVM, disk alanını sonradan düzenlenebilen mantıksal birimlere böler. Bu tek diskli örnekte standart bölümlerde kalıyoruz.",
        [back],
        () => open("diskMenu"),
      );
    case "encrypt":
      return page(
        "Disk encryption",
        "diskMenu",
        "Şifreleme, diski açabilmek için anahtar gerektirir. Bu kısa provada gerçek anahtar girilmez. LUKS seçersen açılışta deneme kilidini açarsın.",
        [
          ["no", "No encryption"],
          ["yes", "LUKS · örnek anahtar"],
        ],
        (v) => set("encrypt", v === "yes", "diskMenu"),
        { preset: c.encrypt ? "yes" : "no" },
      );
    case "swap":
      return page(
        "Would you like to use swap on zram?",
        "main",
        desc.swap,
        yesNo,
        (v) => (v === "yes" ? open("zram") : set("zram", "")),
        { preset: c.zram ? "yes" : "no" },
      );
    case "zram":
      return pick(
        "Select zram compression algorithm",
        "main",
        "zram",
        ["zstd", "lzo-rle", "lzo", "lz4", "lz4hc"],
        "Algoritma, verilerin hangi yöntemle sıkıştırılacağını söyler. zstd varsayılan yöntem.",
      );
    case "loader":
      return menu("Bootloader", "main", desc.loader, [
        ["bootloader", "Bootloader", "Açılış programı", c.bootloader],
        ["uki", "Unified kernel images", "Birleşik çekirdek", display(c.uki)],
        ["plymouth", "Plymouth", "Açılış görseli", display(c.plymouth)],
      ]);
    case "bootloader":
      return pick(
        "Select bootloader to install",
        "loader",
        "bootloader",
        ["Systemd-boot", "Grub"],
        "UEFI ile açılan örneğimizde Systemd-boot öntanımlıdır. Grub da bir açılış programıdır. Bu provada iki seçenek var.",
      );
    case "uki":
      return bool(
        "Unified kernel images",
        "loader",
        "uki",
        "Çekirdeği ve başlangıçta gereken dosyaları tek bir açılış dosyasında birleştirir.",
      );
    case "plymouth":
      return bool(
        "Plymouth",
        "loader",
        "plymouth",
        "Başlangıç yazılarının yerine görsel gösterir. Parola sorusunu gizleyebilir. İlk denemede kapalı tutabilirsin.",
      );
    case "kernels":
      return multi("Select which kernel(s) to install", "main", "kernels", [
        "linux",
        "linux-lts",
        "linux-hardened",
        "linux-zen",
      ]);
    case "firmware":
      return multi(
        routeTitle(id),
        "main",
        "firmware",
        ["liquidio", "marvell", "mellanox", "nfp", "qcom", "qlogic"].map(
          (v) => "linux-firmware-" + v,
        ),
      );
    case "hostname":
      return text("Enter a hostname", "main", desc.hostname, c.hostname, (v) =>
        /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(v)
          ? set("hostname", v)
          : info(
              "Örneğin arch yaz. Küçük İngilizce harf ve rakam kullan. Ortada kısa çizgi olabilir.",
            ),
      );
    case "auth":
      return menu("Authentication", "main", desc.auth, [
        ["root", "Root password", "Tam yetkili hesap", c.root ? "••••" : ""],
        ["users", "User account", "Kullanıcı hesabı", c.user],
      ]);
    case "users":
      return page(
        "User account",
        "auth",
        "Günlük dosyaların normal hesabında saklanır. Bir hesap ekle, yetkisini incele ve listeyi onayla.",
        [
          ...(c.user
            ? [["edit", c.user, c.sudo ? "sudo" : "Normal kullanıcı"]]
            : []),
          ["username", "Add a user", "Yeni kullanıcı"],
          ["auth", "Confirm and exit", "Listeyi onayla"],
        ],
        (k) => open(k),
      );
    case "edit":
      return page(
        c.user,
        "users",
        "sudo, gerektiğinde yönetici izni almanı sağlar.",
        [
          ["sudo", "Promote/Demote user", "Yetkiyi değiştir"],
          ["del", "Delete User", "Deneme hesabını kaldır"],
        ],
        (k) => {
          if (k === "sudo") c.sudo = !c.sudo;
          else {
            c.sudo = false;
            c.user = "";
          }
          open("users");
        },
      );
    case "username":
      return text(
        "Enter a username",
        "users",
        "Gerçek adını kullanma. Örneğin ada yaz. Bu provada bir hesabı düzenleyebilirsin.",
        c.user,
        (v) => {
          if (!/^[a-z_][a-z0-9_-]{0,31}$/.test(v) || v === "root")
            return info(
              "The username you entered is invalid. İngilizce küçük harfle başla. Boşluk kullanma. Örnek: ada",
            );
          s.pendingName = v;
          open("password");
        },
      );
    case "root":
    case "password":
      return page(
        id === "root" ? "Enter root password" : "Enter a password",
        "auth",
        "Gerçekte kendi güçlü parolanı iki kez girersin. Burada yalnızca hazır deneme düğmelerini kullan. Parola alınmaz.",
        [["example", "••••••••", "Örnek parola kullan"]],
        () => {
          s.forRoot = id === "root";
          open("repeat");
        },
      );
    case "repeat":
      return page(
        "Confirm password",
        s.forRoot ? "root" : "password",
        "Aynı parolayı tekrar girmek, yazım hatasıyla hesabını kilitlemeni önler.",
        [
          ["same", "••••••••", "Aynı örnek"],
          ["different", "••••••", "Farklı örnek"],
        ],
        (v) => {
          if (v === "different")
            return open(
              s.forRoot ? "root" : "password",
              "Passwords do not match. İki giriş farklıydı. Baştan dene.",
            );
          if (s.forRoot) set("root", true, "auth");
          else open("sudo");
        },
      );
    case "sudo":
      return page(
        'Should "' + s.pendingName + '" be a superuser (sudo)?',
        "users",
        "Yes seçersen bu kullanıcı yönetici izni ile program kurabilir. No seçersen başka bir yöneticiye ihtiyacın olacak.",
        yesNo,
        (v) => {
          c.user = s.pendingName;
          c.sudo = v === "yes";
          open("users", "Kullanıcı eklendi. Confirm and exit ile listeye dön.");
        },
      );
    case "profile":
      return menu("Profile", "main", desc.profile, [
        ["type", "Type", "Profil türü", desktops[c.desktop] || "Minimal"],
        ...(c.desktop
          ? [
              ["driver", "Graphics driver", "Görüntü sürücüsü", c.driver],
              ["greeter", "Greeter", "Oturum açma ekranı", c.greeter],
            ]
          : []),
      ]);
    case "type":
      return page(
        "Select a profile type",
        "profile",
        desc.profile,
        [
          ["desktop", "Desktop", "Pencereli masaüstü"],
          ["minimal", "Minimal", "Yalnızca metin"],
          ["server", "Server", "Sunucu"],
        ],
        (v) => {
          if (v === "server") return blocked();
          if (v === "desktop") return open("desktop");
          Object.assign(c, {
            desktop: "",
            driver: "",
            greeter: "",
            flavor: "",
          });
          open("profile");
        },
      );
    case "desktop":
      return page(
        "Desktop",
        "type",
        "GNOME üst çubuk, KDE Plasma alt panel, Xfce4 hafif düzen sunar. Gerçek kurucu birden fazlasını destekler. Bu alıştırmada bir ortam seç.",
        Object.entries(desktops),
        (v) => {
          if (v.length !== 1)
            return info("Bu alıştırmada yalnızca bir masaüstünü işaretle.");
          if (v[0] === "Plasma") return open("flavor");
          finishProfile(s, v[0]);
        },
        { multi: c.desktop ? [c.desktop] : [] },
      );
    case "flavor":
      return page(
        "Select a flavor of KDE Plasma to install",
        "desktop",
        "plasma-meta önerilen pakettir. plasma geniş bir grup, plasma-desktop ise daha küçük bir kurulumdur.",
        [
          ["plasma-meta", "plasma-meta (Recommended)"],
          "plasma",
          "plasma-desktop",
        ],
        (v) => finishProfile(s, "Plasma", v),
      );
    case "driver":
      return page(
        "Graphics driver",
        "profile",
        driverHelp(s) +
          (hasNvidia(s) ? " All open-source seçersen Nouveau gelir." : ""),
        Object.values(drivers),
        (v) => {
          const key = Object.keys(drivers).find((k) => drivers[k] === v);
          const error = driverError(s, key, false);
          if (error) return info(error);
          set("driver", v, "profile");
        },
        { preset: c.driver },
      );
    case "greeter":
      return pick(
        "Select which greeter to install",
        "profile",
        "greeter",
        Object.values(greeters),
        "Bilgisayarı açtığında karşılaşacağın giriş ekranıdır. Seçtiğin ortamın önerisi " +
          greeters[c.desktop] +
          ".",
      );
    case "apps":
      return menu("Applications", "main", desc.apps, [
        ["bluetooth", "Bluetooth", "Kablosuz aygıtlar", display(c.bluetooth)],
        ["audio", "Audio", "Ses", c.audio],
        ["print", "Print service", "Yazıcı", display(c.print)],
        ["power", "Power management", "Güç yönetimi", c.power],
        ["firewall", "Firewall", "Güvenlik duvarı", c.firewall],
        ["fonts", "Additional fonts", "Ek yazı tipleri", display(c.fonts)],
      ]);
    case "bluetooth":
      return bool(
        "Bluetooth",
        "apps",
        id,
        "Kablosuz kulaklık ve benzeri aygıtları eşleştirebilirsin.",
      );
    case "print":
      return bool(
        "Print service",
        "apps",
        id,
        "Yazıcı kullanıyorsan belge gönderimini yöneten hizmeti seçebilirsin.",
      );
    case "audio":
      return pick(
        "Select audio configuration",
        "apps",
        id,
        ["PipeWire", "PulseAudio", "No audio server"],
        desc.apps,
      );
    case "power":
      return pick(
        "Power management",
        "apps",
        id,
        ["power-profiles-daemon", "tuned"],
        "Güç kullanımını performansa veya pil süresine göre ayarlamana yardımcı olur.",
      );
    case "firewall":
      return pick(
        "Firewall",
        "apps",
        id,
        ["ufw", "firewalld"],
        "Ağ bağlantılarına izin veren ya da onları sınırlayan kuralların yönetimi için bir araç seçebilirsin.",
      );
    case "fonts":
      return multi(
        "Additional fonts",
        "apps",
        id,
        [
          "noto-fonts",
          "noto-fonts-emoji",
          "noto-fonts-cjk",
          "ttf-liberation",
          "ttf-dejavu",
        ],
        "Metinlerin ve emoji simgelerinin görüntülenebilmesi için yazı tipleri gerekir.",
      );
    case "network":
      return pick(
        "Choose network configuration",
        "main",
        id,
        [
          [
            "iso",
            "Copy ISO network configuration to installation",
            "Geçici sistemin ağ ayarlarını kopyala",
          ],
          [
            "nm",
            "Use Network Manager (default backend)",
            "Masaüstü için önerilen",
          ],
          [
            "nm_iwd",
            "Use Network Manager (iwd backend)",
            "Wi-Fi için iwd kullan",
          ],
          ["iwd", "Use standalone iwd", "Yalnızca iwd"],
          ["manual", "Manual configuration", "Elle yapılandır"],
        ],
        desc.network,
        { select: (v) => (v === "manual" ? blocked() : set("network", v)) },
      );
    case "pacman":
      return menu("Pacman", "main", desc.pacman, [
        ["color", "Color", "Renkli çıktı", display(c.color)],
      ]);
    case "color":
      return bool(
        "Color",
        "pacman",
        id,
        "Paket yöneticisinin iletilerinde renk kullanılmasını sağlar.",
      );
    case "packages":
      return multi(routeTitle(id), "main", id, available, desc.packages, {
        search: true,
      });
    case "zone":
      return pick(
        "Select timezone",
        "main",
        id,
        [
          "UTC",
          "America/New_York",
          "Asia/Tokyo",
          "Europe/Berlin",
          "Europe/Istanbul",
          "Europe/London",
        ],
        desc.zone,
        { search: true },
      );
    case "ntp":
      return bool(
        "Use automatic time synchronization (NTP)?",
        "main",
        id,
        desc.ntp,
      );
    case "save":
      return page(
        "Save configuration",
        "main",
        desc.save,
        [
          [
            "safe",
            "Save user configuration (including disk layout)",
            "Örnek ayarların kopyasını tut",
          ],
          ["creds", "Save user credentials", "Hesap bilgileri"],
          ["all", "Save all", "Tümü"],
          ...(s.copy ? [["restore", "Prova kopyasını geri yükle"]] : []),
        ],
        (v) => {
          if (v === "restore") {
            s.config = structuredClone(s.copy);
            return open("main", "Ayarlar tarayıcıdaki kopyadan geri yüklendi.");
          }
          if (v !== "safe")
            return info(
              "Bu prova parola almaz ve hesap bilgisi dosyası üretmez. Yalnızca ilk seçenekle alıştırmanın bir kopyasını tutabilirsin.",
            );
          s.copy = structuredClone(c);
          open(
            "main",
            "Ayarlar bu tarayıcıda saklandı. Bu menüden geri yükleyebilirsin. Henüz kurulum yapılmadı.",
          );
        },
      );
    case "confirm":
      return page(
        "The specified configuration will be applied. Would you like to continue?",
        "main",
        "Kısaltılmış önizleme. device hedefi, wipe true ise diskin silineceğini gösterir. Kurulumdan önce son kez cihazı ve bölüm planını denetle. Emin değilsen No seç.",
        yesNo,
        (v) => {
          if (v === "no")
            return open(
              "main",
              "Kurulmadı. Ayarların duruyor. Değiştirebilir ve yeniden kontrol edebilirsin.",
            );
          if (installerChecks(c, s.storage).errors.length)
            return open("main", "Ayarlar eksik.");
          s.seconds = 5;
          open("countdown");
        },
        {
          log:
            "Configuration preview\n" +
            (s.storage ? units.find((d) => d[0] === c.disk)?.[1] + "\n" : "") +
            jsonPreview(c),
          danger: true,
        },
      );
    case "countdown":
      return page(
        "Starting device modifications in…",
        null,
        "5’ten geriye sayılıyor. Gerçekte süre dolunca diskin içeriği değişebilir. Bu ekranda yalnızca sanal diski kullanıyoruz.",
        [["cancel", "Ctrl+C · Sayımı durdur"]],
        () => open("interrupt"),
        { log: String(s.seconds), danger: true },
      );
    case "interrupt":
      return page(
        "Abort installation?",
        null,
        "Sayım durdu. Vazgeçersen sanal diske hiçbir şey yazılmaz. Bu provada ayarları koruyoruz.",
        yesNo,
        (v) => open(v === "yes" ? "main" : "confirm"),
      );
    case "result":
      return page(
        "Installation completed",
        null,
        "Kurulumun örnek günlüğü. Exit USB’deki terminale döner. Reboot yeniden başlatır. chroot yeni sistemin içinden komut vermeni sağlar.",
        [
          ["exit", "Exit archinstall", "Canlı sisteme dön"],
          ["reboot", "Reboot system", "İç diskten başlat"],
          [
            "chroot",
            "chroot into installation for post-installation configurations",
            "Yeni sistemin içini incele",
          ],
        ],
        (v) =>
          v === "chroot"
            ? open("chroot")
            : v === "reboot" && c.encrypt
              ? open("unlock")
              : finish(s, v),
        {
          log: [
            "Creating partitions … " + c.disk,
            "Mounting / · " + c.fs,
            "Installing base, linux-firmware, " + display(c.kernels),
            "Installing " + c.bootloader,
            c.network && "Network · " + c.network,
            c.user && "Creating user " + c.user,
            c.desktop &&
              "Installing " + desktops[c.desktop] + " · " + c.greeter,
            c.packages.length ? "Installing " + display(c.packages) : "",
            "Generating /etc/fstab … OK",
          ]
            .filter(Boolean)
            .join("\n"),
        },
      );
    case "unlock":
      return page(
        "Enter passphrase for disk",
        null,
        "Şifreli bölümün açılması için anahtar gerekiyor. Bu, oturum parolasından farklıdır.",
        [["unlock", "Örnek anahtarla aç"]],
        () => finish(s, "reboot"),
      );
    case "chroot":
      return page(
        "arch-chroot",
        null,
        "Bilgisayar hâlâ USB’den çalışıyor. Şu anda kurduğun diskin içindesin. exit ile geçici sisteme dönebilirsin.",
        [["exit", "exit"]],
        () => finish(s, "exit"),
        { log: "[root@archiso /]# cat /etc/hostname\n" + c.hostname },
      );
    case "done":
      return page(
        s.mode === "reboot" ? "Arch Linux" : "root@archiso ~ #",
        null,
        s.mode === "exit"
          ? "Kurucudan çıktın. Bu hâlâ USB’deki oturumdur. Yeni sisteme geçmek için yeniden başlatıp belleği ayırırsın."
          : c.desktop
            ? "İç diskten açıldın. Giriş ekranını seçtiğin program hazırladı."
            : "İç diskten açıldın. Masaüstü seçmediğin için metin girişi görüyorsun.",
        [
          ["complete", "Provayı tamamla"],
          ["again", "Yeniden dene"],
        ],
        (v) => (v === "again" ? open("abort") : "complete"),
        {
          log:
            (s.mode === "exit"
              ? "root@archiso ~ #"
              : c.desktop
                ? c.greeter + " · " + desktops[c.desktop]
                : c.hostname + " login:") +
            "\n\n" +
            preview(c, s.storage),
        },
      );
    case "abort":
      return page(
        "Abort",
        null,
        "Bu denemenin ayarlarını sıfırlamak istiyor musun? Ana dersin ve masaüstünde yazdıkların korunur.",
        [
          ["no", "No", "Ayarları koru"],
          ["yes", "Yes", "Bu provayı sıfırla"],
        ],
        (v) => {
          if (v === "no") return open(s.mode ? "done" : "main");
          const {
            hardware,
            wifi,
            graphics,
            family,
            storage,
            ssid,
            ram,
            cpuName,
            gpuName,
          } = s;
          Object.keys(s).forEach((key) => delete s[key]);
          initInstaller(s, {
            hardware: hardware.toLowerCase(),
            cpuName,
            gpuName,
            storage,
            ssid,
            ram,
            graphics,
            family,
            network: wifi ? "wifi" : "wired",
          });
        },
      );
    default:
      throw Error("Unknown installer view " + id);
  }
}
function finishDisk(s, home) {
  Object.assign(s.config, {
    disk: destination(s.storage),
    fs: s.pendingFs,
    home,
    subvol: s.pendingFs === "btrfs" && s.subvol,
    compression: s.pendingFs === "btrfs" && s.compress,
    encrypt: false,
  });
  go(
    s,
    "diskMenu",
    "Bölüm planı hazır. Henüz yazılmadı. Back ile ana menüye dönebilirsin.",
  );
}
function finishProfile(s, desktop, flavor = "") {
  Object.assign(s.config, {
    desktop,
    flavor,
    driver: s.config.driver || drivers.open,
    greeter: greeters[desktop],
  });
  go(
    s,
    "profile",
    "Profil seçildi. Graphics driver satırında ekran kartına uygun sürücüyü kontrol et.",
  );
}
function finish(s, mode) {
  s.mode = mode;
  go(s, "done");
}
function visibleRows(s, view) {
  if (!view.search || !s.filter) return view.rows;
  return view.rows.filter((row) =>
    row[1].toLowerCase().includes(s.filter.toLowerCase()),
  );
}
export function installerAction(s, action, value) {
  const v = installerView(s),
    rows = visibleRows(s, v);
  s.message = "";
  if (action === "hints") {
    s.hints = !s.hints;
    return;
  }
  if (action === "filter" && v.search) {
    s.filter = value.slice(0, 50);
    s.cursor = 0;
    return;
  }
  if (action === "back") {
    if (v.search && s.filter) {
      s.filter = "";
      s.cursor = 0;
      return;
    }
    if (v.up) go(s, v.up);
    else if (s.page === "main") go(s, "abort");
    else if (s.page === "countdown") go(s, "interrupt");
    else if (s.page === "abort") go(s, s.mode ? "done" : "main");
    return;
  }
  if (action === "tick" && s.page === "countdown") {
    if (--s.seconds <= 0) go(s, "result");
    return;
  }
  if (action === "submit" && v.input !== undefined)
    return v.select(value.trim());
  if (!rows.length) {
    s.message = "Eşleşme yok. Aramayı temizle ve yeniden dene.";
    return;
  }
  if (action === "move") {
    s.cursor = (s.cursor + value + rows.length) % rows.length;
    return;
  }
  if (action === "click" || action === "focus") {
    const idx = rows.findIndex((x) => x[0] === value);
    if (idx < 0) return;
    s.cursor = idx;
    if (action === "focus") return;
  }
  const key = rows[s.cursor]?.[0];
  if (!key) return;
  if ((action === "click" && v.multi) || (action === "mark" && v.multi)) {
    if (s.marked.includes(key)) s.marked = s.marked.filter((x) => x !== key);
    else s.marked.push(key);
    return;
  }
  if (action !== "enter" && action !== "click") return;
  if (key === "back") {
    go(s, v.up);
    return;
  }
  if (v.multi) {
    if (!s.marked.length) return v.select([key]);
    return v.select([...s.marked]);
  }
  return v.select(key);
}
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll(">", "&gt;");
function task(c) {
  if (!c.disk)
    return [
      "Disk configuration",
      "Sana ayrılan boş iç diske bir bölüm planı hazırla.",
    ];
  if (!c.user)
    return ["Authentication", "User account içinden günlük hesabını ekle."];
  if (!c.sudo && !c.root)
    return [
      "Authentication",
      "Kullanıcına yönetici izni ver veya root hesabını ayarla.",
    ];
  if (!c.kernels.length) return ["Kernels", "Linux çekirdeğini seç."];
  if (!c.desktop)
    return ["Profile", "Pencereler istiyorsan Type içinde Desktop seç."];
  if (!c.network)
    return [
      "Network configuration",
      "Yeni sistemde kullanacağın ağ yöneticisini seç.",
    ];
  return [
    "Install",
    "Ekrandaki uyarıları kontrol et. Hedef disk yanlışsa onay verme.",
  ];
}
const keyBtn = (action, label, caption = "") =>
  '<button type="button" data-ai="' +
  action +
  '">' +
  esc(label) +
  (caption ? " <small>" + esc(caption) + "</small>" : "") +
  "</button>";
function markup(s, v, rows, assessment) {
  const multi = !!v.multi,
    key = rows[s.cursor]?.[0];
  const warnings =
    s.page === "confirm" ? installerChecks(s.config, s.storage).warnings : [];
  const main = s.page === "main",
    tip = v.preview && key ? v.preview(key) : v.tip;
  const suggestion = task(s.config);
  const [next, why] =
    assessment && suggestion[0] === "Install"
      ? [
          "Kurulum hedefleri",
          "Ekranın üstündeki hedefleri aç. Sürücüyü, kullanıcı adını, saat dilimini ve hedef diski kontrol et. Her şey eşleşiyorsa Install ile özeti aç.",
        ]
      : suggestion;
  const trans =
    s.language === "Türkçe" ||
    s.hints ||
    s.page === "disks" ||
    s.page === "password" ||
    s.page === "repeat";
  const out = rows
    .map(([value, name, tr, setting], i) => {
      const cursor = i === s.cursor,
        selected = s.marked.includes(value);
      return (
        '<button type="button" data-item="' +
        esc(value) +
        '" tabindex="' +
        (cursor ? "0" : "-1") +
        '"' +
        (cursor ? ' aria-current="true"' : "") +
        (multi ? ' aria-pressed="' + selected + '"' : "") +
        '><span class="aicar" aria-hidden="true">' +
        (multi ? (selected ? "[x]" : "[ ]") : cursor ? "›" : "") +
        '</span><span class="ainame">' +
        esc(name) +
        (tr && trans ? "<small>" + esc(tr) + "</small>" : "") +
        "</span>" +
        (setting ? '<span class="aivalue">' + esc(setting) + "</span>" : "") +
        "</button>"
      );
    })
    .join("");
  return (
    '<section class="ai45" tabindex="-1" aria-label="Archinstall serbest kurulum provası">' +
    '<div class="aihead">' +
    keyBtn("exit", "← Derse dön") +
    "<span>Archinstall 4.5 <small>" +
    (assessment ? "Kurulum sınavı" : "Serbest prova") +
    "</small></span>" +
    keyBtn(
      "hints",
      s.hints
        ? "F1 · Yardımı gizle"
        : assessment
          ? "F1 · Yardımlı tura geç"
          : "F1 · Yardım",
    ) +
    "</div>" +
    '<div class="aistatus"><b>Sanal bilgisayar</b> · ' +
    esc((s.cpuName || s.hardware) + " · " + (s.gpuName || cardName(s))) +
    " · UEFI · " +
    esc(s.ram || 8) +
    " GiB RAM <span>Gerçek diske yazılmaz. Kendi parolanı kullanma.</span></div>" +
    (main && s.hints
      ? '<div class="aihint"><strong>' +
        next +
        "</strong> · " +
        why +
        " İstediğin sırada çalışabilirsin.</div>"
      : "") +
    '<div class="aitui' +
    (v.danger ? " aidanger" : "") +
    '"><h1>' +
    esc(v.title) +
    "</h1>" +
    ((!main && s.hints) || v.danger
      ? '<p class="aitip">' + esc(v.tip) + "</p>"
      : "") +
    (warnings.length
      ? '<p class="aimsg">' + esc(warnings.join(" ")) + "</p>"
      : "") +
    (v.log ? '<pre class="ailog" tabindex="0">' + esc(v.log) + "</pre>" : "") +
    (v.search
      ? '<input type="search" data-search placeholder="/ Ara" aria-label="Seçenekleri filtrele" autocomplete="off" value="' +
        esc(s.filter) +
        '">'
      : "") +
    (v.input !== undefined
      ? '<form><input aria-label="' +
        esc(v.title) +
        '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="63" value="' +
        esc(v.input) +
        '"><button>Enter ↵</button></form>'
      : "") +
    (rows.length
      ? '<div class="aigrid' +
        (v.preview && (s.hints || key === "confirm" || s.page === "disks")
          ? " aisplit"
          : "") +
        '"><div class="ailist">' +
        out +
        "</div>" +
        (v.preview && (s.hints || key === "confirm" || s.page === "disks")
          ? '<div class="aipreview"><b>' +
            esc(rows[s.cursor][1]) +
            '</b><pre aria-live="polite">' +
            esc(tip) +
            "</pre></div>"
          : "") +
        "</div>"
      : v.input === undefined
        ? "<p>Eşleşme yok. Aramayı temizle.</p>"
        : "") +
    (multi
      ? '<p class="aimarked">İşaretli · ' +
        esc(
          s.marked.join(", ") ||
            (key
              ? "Yok. Enter şu an " + key + " seçer. Esc ile vazgeç."
              : "Yok"),
        ) +
        "</p>"
      : "") +
    (s.message
      ? '<p class="aimsg" role="alert">' + esc(s.message) + "</p>"
      : "") +
    '<div class="aikeys">' +
    (v.up || main || s.page === "abort" ? keyBtn("back", "Esc", "Geri") : "") +
    (rows.length > 1
      ? keyBtn("up", "↑", "Yukarı") + keyBtn("down", "↓", "Aşağı")
      : "") +
    (multi ? keyBtn("mark", "Boşluk", "İşaretle") : "") +
    (rows.length && !v.danger
      ? keyBtn("enter", "Enter", multi ? "Onayla" : "Seç")
      : "") +
    "</div></div>" +
    '<div class="aifoot">ISO 2026.12.01 · Bazı seçenekler ve çıktılar eğitim için kısaltıldı. ' +
    (multi
      ? "Satıra dokunarak işaretle, Enter ile onayla."
      : "Oklarla gez, Enter ile seç veya satıra dokun.") +
    "</div></section>"
  );
}
export function mountInstaller(
  container,
  { state, save, exit, complete, answers, assessment = false },
) {
  const s = initInstaller(state, answers);
  let timer;
  function paint(focus = "", same = false) {
    clearTimeout(timer);
    const prev = container.querySelector(".ai45");
    const scroll = same ? prev?.querySelector(".ailist")?.scrollTop || 0 : 0;
    const typed = same ? prev?.querySelector("form input")?.value : undefined;
    const v = installerView(s),
      rows = visibleRows(s, v);
    container.innerHTML = markup(s, v, rows, assessment);
    const root = container.querySelector(".ai45");
    const get = (q) => root.querySelector(q);
    const list = get(".ailist");
    const selected = get("[aria-current]");
    if (list) {
      list.scrollTop = scroll;
      if (selected) {
        const r = selected.getBoundingClientRect(),
          box = list.getBoundingClientRect();
        if (r.top < box.top) list.scrollTop -= box.top - r.top;
        else if (r.bottom > box.bottom) list.scrollTop += r.bottom - box.bottom;
      }
    }
    const send = (action, value, focus = "") => {
      const page = s.page;
      const done = installerAction(s, action, value);
      // An exam restarts with coaching off even after Abort.
      if (assessment && page === "abort" && s.page === "check") s.hints = false;
      if (assessment && s.page === "done")
        return complete({ ...s.config, mode: s.mode });
      save();
      if (done === "complete") return complete({ ...s.config, mode: s.mode });
      paint(focus, s.page === page);
    };
    const field = get("form input");
    if (field) {
      if (typed !== undefined) field.value = typed;
      get("form").onsubmit = (e) => {
        e.preventDefault();
        send("submit", field.value);
      };
    }
    const search = get("[data-search]");
    if (search) search.oninput = () => send("filter", search.value, "search");
    root.onclick = (e) => {
      const node = e.target.closest("button");
      if (!node) return;
      if (node.dataset.item) return send("click", node.dataset.item);
      const action = node.dataset.ai;
      if (action === "exit") {
        clearTimeout(timer);
        if (s.page === "countdown") go(s, "confirm");
        save();
        return exit();
      }
      if (action === "up" || action === "down")
        return send("move", action === "up" ? -1 : 1);
      if (action) send(action);
    };
    root.onkeydown = (e) => {
      const k = e.key;
      if (e.isComposing) return;
      if (e.repeat && (k === "Enter" || k === " ")) {
        e.preventDefault();
        return;
      }
      function run(a, n) {
        e.preventDefault();
        send(a, n);
      }
      if (k === "F1") return run("hints");
      if (k === "Escape") return run("back");
      if (e.ctrlKey && k.toLowerCase() === "c" && s.page === "countdown")
        return run("back");
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.target === search && (k === "Enter" || k === "ArrowDown")) {
        e.preventDefault();
        selected?.focus();
        return;
      }
      if (e.target.tagName === "INPUT") return;
      if (k === "/" && search) {
        e.preventDefault();
        search.focus();
        return;
      }
      if (!rows.length) return;
      if (["ArrowDown", "ArrowUp"].includes(k))
        return run("move", k === "ArrowDown" ? 1 : -1);
      if (e.target.closest("[data-ai]")) return;
      if (k === "Enter") return run("enter");
      if (k === " " && v.multi) return run("mark");
    };
    if (s.page === "countdown")
      timer = setTimeout(() => {
        if (root.isConnected) send("tick");
      }, 1000);
    const focusTarget = focus === "search" ? search : field || selected || root;
    focusTarget.focus({ preventScroll: true });
    if (focus === "search")
      search.setSelectionRange(search.value.length, search.value.length);
    if (!same)
      root.scrollIntoView({
        block: root.offsetHeight > window.innerHeight ? "start" : "nearest",
      });
    if (s.message) get(".aimsg").scrollIntoView({ block: "nearest" });
    else if (same && selected && focus !== "search")
      selected.scrollIntoView({ block: "nearest" });
  }
  save();
  paint();
}
