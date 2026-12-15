// Each fault starts on an independent training computer. The paths are examples,
// not firmware detection. Only actions rendered for the current screen can run.
const boards = {
  asus: {
    name: "ASUS",
    utility: "UEFI BIOS Utility",
    menu: "F8",
    setup: "Del",
    advanced: "F7",
    security: ["Boot", "Secure Boot", "OS Type"],
    disk: ["Advanced", "NVMe Configuration"],
    priority: ["Boot", "Boot Option Priorities"],
  },
  msi: {
    name: "MSI",
    utility: "Click BIOS 5",
    menu: "F11",
    setup: "Del",
    advanced: "F7",
    security: ["Settings", "Security", "Secure Boot"],
    disk: ["Settings", "System Status"],
    priority: ["Settings", "Boot", "Fixed Boot Order Priorities"],
  },
  gigabyte: {
    name: "GIGABYTE",
    utility: "UEFI BIOS",
    menu: "F12",
    setup: "Del",
    advanced: "F2",
    security: ["Boot", "Secure Boot"],
    disk: ["Settings", "IO Ports", "NVMe Configuration"],
    priority: ["Boot", "Boot Option Priorities"],
  },
  other: {
    name: "Genel",
    utility: "Setup Utility",
    menu: "F11",
    setup: "F2",
    advanced: "",
    security: ["Security", "Secure Boot"],
    disk: ["Main", "Storage Information"],
    priority: ["Boot", "Boot Priority Order"],
  },
};
const cases = {
  usb: "USB görünmüyor",
  priority: "Yanlış açılış sırası",
  security: "İmza hatası",
  disk: "Kayıp SSD",
  wifi: "Kablosuz ağ",
};
const networks = {
  intel: "Intel Wi-Fi",
  realtek: "Realtek Wi-Fi",
  usb: "USB Wi-Fi",
  none: "Yalnızca Ethernet",
};
const names = Object.keys(cases);
const disk = "Linux Boot Manager";
const stick = "UEFI: ATOLYE USB • 16 GB";
const boot = ["restart", "Yeniden başlat"];
const save = ["save", "F10   Save & Exit"];
const back = ["back", "Esc   Back"];
const panel = (title, why, heading, text, actions, layout = "") => ({
  title,
  why,
  heading,
  text,
  actions,
  layout,
});
export function newBios(machine = {}) {
  return {
    brand: Object.hasOwn(boards, machine?.brand) ? machine.brand : "asus",
    wifi: Object.hasOwn(networks, machine?.wifi) ? machine.wifi : "intel",
    secure: machine?.secure === true,
    active: "usb",
    runs: {},
    passed: {},
  };
}
function start(id) {
  return {
    page:
      { priority: "loop", security: "signature", disk: "shell", wifi: "list" }[
        id
      ] || "post",
    connected: false,
    applied: false,
    draft: false,
    depth: 0,
    msg: "",
  };
}
const slot = (s) =>
  s.brand + "-" + s.active + (s.active === "wifi" ? "-" + s.wifi : "");
const run = (s) => (s.runs[slot(s)] ??= start(s.active));
function firmware(s, r, b) {
  const id = s.active;
  const path = b[id];
  const sec = id === "security";
  const order = id === "priority";
  const first = r.draft ? disk : stick;
  const second = r.draft ? stick : disk;
  const value = (disabled) =>
    s.brand === "asus"
      ? disabled
        ? "Other OS"
        : "Windows UEFI mode"
      : disabled
        ? "Disabled"
        : "Enabled";
  const field = order ? "Boot Option #1" : path.at(-1);
  const changing = order || sec;
  const draft = order ? first : value(r.draft);
  const original = order ? stick : value(false);
  const intro = sec
    ? "Anahtarları silmeden imza denetimini incele."
    : order
      ? "Bellek bağlı kalsın. Her açılışta önce kurulu sistemi deneyeceğiz."
      : "Hiçbir ayarı değiştirmeden depolama listesini ara.";
  const title = b.name + " · " + b.utility;
  const purpose = path.join(" → ");
  const options = [...(changing ? [save] : []), back];
  if (r.page === "ez")
    return panel(
      "Ayrıntılı ayarları bul",
      "İlk sayfa bir özet. " +
        intro +
        " Advanced Mode ayrıntılı menüleri açar. Burada " +
        b.advanced +
        " düğmesine dokunabilirsin.",
      title + " · " + (s.brand === "gigabyte" ? "Easy Mode" : "EZ Mode"),
      "System    UEFI x64\nUSB       ATOLYE 16 GB\n" +
        (order
          ? "Boot Priority"
          : "Secure Boot    " + (sec ? "Enabled" : "Disabled")),
      [
        ["advanced", b.advanced + "   Advanced Mode"],
        ["discard", "Exit Without Saving"],
      ],
      order ? "drives" : "summary",
    );
  if (r.page === "tree" && r.depth < path.length) {
    const next = path[r.depth];
    const alternatives =
      r.depth === 0
        ? [
            ...new Set(
              Object.values({
                sec: b.security,
                disk: b.disk,
                priority: b.priority,
              })
                .map((p) => p[0])
                .concat(["Save & Exit"]),
            ),
          ]
        : [
            ...new Set(
              [b.security, b.disk, b.priority]
                .filter(
                  (p) =>
                    p.slice(0, r.depth).join("/") ===
                    path.slice(0, r.depth).join("/"),
                )
                .map((p) => p[r.depth])
                .filter(Boolean)
                .concat(["Restore Defaults"]),
            ),
          ];
    return panel(
      "Menüde yolunu bul",
      intro +
        " Bu örnekte izleyeceğin yol " +
        purpose +
        ". " +
        (r.depth
          ? "Şu an " + path[r.depth - 1] + " içindesin."
          : "İlk menü adını bul."),
      title,
      (r.depth ? path.slice(0, r.depth).join(" › ") : "Advanced Mode") +
        (r.draft ? "\nUnsaved changes" : ""),
      [
        ...alternatives.map((label, i) =>
          label === next
            ? ["open", label + "   ›"]
            : label === "Save & Exit"
              ? ["exitTab", label + "   ›"]
              : [
                  "wrong" + i,
                  label + "   ›",
                  label === "Restore Defaults"
                    ? "Bu seçenek başka ayarları da sıfırlar. Sorunun kaynağına dön."
                    : "Bu menü aradığın ayarı içermiyor. " +
                      next +
                      " satırına bak.",
                ],
        ),
        ...options,
      ],
    );
  }
  if (r.page === "exitTab")
    return panel(
      "Önce değişikliği denetle",
      "Ayarlara geri dön, değişiklikleri gözden geçir veya kaydetmeden çık.",
      title,
      "Save & Exit\n" + (r.draft ? field + "   " + draft : "No changes"),
      [
        ...(changing ? [save] : []),
        ["discard", "Discard Changes & Exit"],
        back,
      ],
    );
  if (r.page === "save")
    return panel(
      "Kaydetmeden önce oku",
      "Yes bu ayarı kalıcı yapıp bilgisayarı yeniden başlatır. No ile geri dönüp kontrol edebilirsin. Bu provada yalnızca sanal ayarlar değişir.",
      "Save configuration and reset?",
      field + "\n" + original + "  →  " + draft,
      [
        ["yes", "Yes"],
        ["no", "No"],
      ],
    );
  if (id === "disk")
    return panel(
      "Disk iki listede de yok",
      "NVMe, SSD’nin bilgisayarla iletişim kurduğu yöntemlerden biri. Bu bilgisayarda beklediğin 1 TB disk UEFI listesinde de yok. Nedenini henüz bilmiyoruz. Kurulumdan önce dur ve cihazın tam modeliyle üretici desteğine başvur.",
      purpose,
      "M.2_1       Not Present\nM.2_2       Not Present\nUSB         ATOLYE 16 GB",
      [
        [
          "flip",
          "SATA Mode   [RAID → AHCI]",
          "Bu değişiklik var olan sistemin açılmasını engelleyebilir. Diskin ve denetleyicinin durumunu doğrulamadık.",
        ],
        ["stop", "Discard Changes & Exit · Kurulumu durdur"],
        back,
      ],
    );
  const choices = order
    ? [
        [disk, true],
        [stick, false],
      ]
    : [
        [value(false), false],
        [value(true), true],
      ];
  return panel(
    order ? "İlk açılacak aygıtı seç" : "İmza denetimini incele",
    r.draft
      ? "Bu seçim henüz kaydedilmedi. F10 ile özeti göster. Geri dönmek için Esc kullanabilirsin."
      : order
        ? "Birinci satırı aç. Kurulu sistemin açılış kaydı Linux Boot Manager’ı başa al. İkinci sıraya USB geçecek."
        : (s.brand === "asus"
            ? "Bu ASUS örneğinde OS Type altında Other OS seçimi imza denetimini kapatır."
            : "Bu örnekte Secure Boot satırından Disabled seçimi imza denetimini kapatır.") +
          " Bu işlem güvenliği azaltır. Yalnızca doğrulanmış bir kurulum belleği ve şifresiz, boş bir deneme diski kullanıyoruz.",
    purpose,
    r.page === "edit"
      ? field
      : order
        ? "Boot Option #2    " + second
        : "Platform Mode    User\nSecure Boot      " +
          (r.draft ? "Disabled" : "Enabled"),
    r.page === "edit"
      ? [
          ...choices.map(([label, set]) => [set ? "change" : "keep", label]),
          back,
        ]
      : [
          ["edit", field + "    [ " + draft + " ]"],
          ...(sec
            ? [
                [
                  "keys",
                  "Key Management   ›",
                  "İmza anahtarlarını silmek kurtarmayı zorlaştırabilir. Bu provada anahtarlara dokunma.",
                ],
              ]
            : []),
          save,
          back,
        ],
  );
}
function wireless(s, r) {
  const cable = s.wifi === "none";
  const usb = s.wifi === "usb";
  const nic = usb ? "wlan1" : "wlan0";
  const wire = "enp3s0";
  const adapter = networks[s.wifi];
  const wirelessDevices =
    "Name     Powered    Mode\n" + nic + "    on         station";
  const cmd = (heading, info, log, actions) =>
    panel(heading, info, "Arch ISO · " + adapter, log, actions, "console");
  const noWifi =
    "root@archiso ~ # iwctl device list\nDevices\nName      Powered     Mode\n";
  const list = usb ? "lsusb" : "lspci -k";
  const join = "iwctl station " + nic + " connect Atolye";
  const line = usb
    ? "Bus 001 Device 004 · USB Wi-Fi"
    : adapter + " · Wireless Network Adapter";
  switch (r.page) {
    case "list":
      return cmd(
        "Neden ağ yok?",
        "USB’den çalışan Linux açıldı. iwctl kablosuz aygıt bulamadı. " +
          (cable
            ? "Profilde Wi-Fi kartı yok. ip link ile ağ bağlantılarını listele."
            : usb
              ? "Kablosuz kartın USB’ye takılı. lsusb ile görünen USB parçalarını listele."
              : "Dahili kartı ve etkin sürücüsünü lspci -k ile ara. Bu örnekte aygıt listesi kısaltıldı."),
        noWifi,
        [
          ["inspect", cable ? "ip link" : list],
          [
            "connect",
            join,
            "Kullanılabilir kablosuz aygıt yok. Önce donanım listesine bak.",
          ],
        ],
      );
    case "inspect":
      return cmd(
        cable ? "Kablolu bağlantı buldun" : "Donanım var, sürücü nerede?",
        cable
          ? "NO-CARRIER, kablonun bağlantı taşımadığını söylüyor. İnternete bağlı yönlendiricinin kablosunu sanal bilgisayara tak."
          : (usb
              ? "Aygıt USB listesinde var."
              : "Kart listede ama etkin sürücüyü gösteren Kernel driver in use satırı yok.") +
              " Çekirdeğin donanımla ilgili mesajlarını incele. firmware burada karta yüklenen küçük yazılımı anlatıyor.",
        cable
          ? "# ip link\n1  lo\n2  " + wire + "   NO-CARRIER"
          : "# " + list + "\n" + line,
        [
          [
            cable ? "cable" : "logs",
            cable ? "Ethernet kablosunu tak" : "dmesg | grep -i firmware",
          ],
          [
            "reset",
            "UEFI ayarlarını sıfırla",
            "Sıfırlama diğer açılış ayarlarını da değiştirir. Önce Linux’taki bulguyu incele.",
          ],
        ],
      );
    case "logs":
      return cmd(
        "Eksik dosyayı fark et",
        "Bu örnekte kartın yazılımı yüklenemedi. Tek başına her uyarı arıza demek değildir. Burada kart da çalışmıyor. Önce başka bir bağlantı kullanabilir veya daha güncel, imzası doğrulanmış bir Arch belleğiyle deneyebilirsin.",
        "# dmesg | grep -i firmware\nDirect firmware load for " +
          (s.wifi === "intel" ? "iwlwifi-…ucode" : "rtw…bin") +
          " failed with error -2\nNo suitable firmware found",
        [
          ["fresh", "Güncel deneme USB’sinden aç → iwctl device list"],
          ["cable", "Ethernet kablosunu tak"],
          [
            "guess",
            "Rastgele bir sürücü paketi seç",
            "Kart kodunu ve güncel destek bilgisini doğrulamadan sürücü tahmin etme.",
          ],
        ],
      );
    case "fresh":
      return cmd(
        "Kart artık görünüyor",
        "Bu ikinci kalıpta eksik dosya var. Güncelleme her karta çözüm olmayabilir. Name sütunundan aygıt adını bul ve çevredeki ağları tara.",
        "# iwctl device list\n" + wirelessDevices,
        [
          ["scan", "iwctl station " + nic + " scan"],
          [
            "bad",
            "iwctl station " + wire + " scan",
            "enp3s0 kablolu bağlantı. Kablosuz aygıtın adı " + nic + ".",
          ],
        ],
      );
    case "scan":
      return cmd(
        "Tarama sonucunu listele",
        "scan başarılı olduğunda yazı çıkmayabilir. get-networks ağ adlarını getirir.",
        "# iwctl station " + nic + " scan\nroot@archiso ~ #",
        [["near", "iwctl station " + nic + " get-networks"]],
      );
    case "near":
      return cmd(
        "Örnek ağına bağlan",
        "Bu provada doğru ağın adı Atolye. Örnek parola hazır. Buraya kişisel parola yazma.",
        "# iwctl station " +
          nic +
          " get-networks\nNetwork   Security   Signal\nAtolye    psk        ****",
        [["join", join]],
      );
    case "join":
    case "cable":
      return cmd(
        "Bağlantı çalışıyor mu?",
        r.page === "join"
          ? "Kablosuz bağlantı kuruldu. Şimdi internet erişimini de doğrula."
          : "Kablo bağlandı ve bu örnekte ağ adresi otomatik alındı. Kablolu erişim, Wi-Fi sorununun çözüldüğünü göstermez. İnternete erişimi sına.",
        r.page === "join"
          ? "# " + join + "\nConnected to Atolye"
          : "# ip -br addr\n" + wire + "  UP   192.168.1.8/24",
        [["probe", "ping -c 3 archlinux.org"]],
      );
  }
}
const results = {
  usb: [
    "USB açıldı",
    "Arch Linux install medium (x86_64, UEFI)",
    "Tek seferlik seçim kalıcı sırayı değiştirmedi. Burada çoklayıcı açılışta belleği göstermiyordu. Başka bir cihazda doğrudan bağlantı da işe yaramazsa kalıbı ve yazma işlemini doğrula.",
  ],
  priority: [
    "Kurulu sisteme döndün",
    "Boot #1    Linux Boot Manager\nBoot #2    " +
      stick +
      "\n\nArch Linux • login",
    "USB takılı duruyor. Bilgisayar önce iç diskin kaydını denedi. Yalnızca bir kereliğine USB’den başlatmak istersen Boot Menu’yü kullanabilirsin.",
  ],
  security: [
    "Açılış engeli kalktı",
    "Secure Boot   Disabled\nArch Linux install medium (x86_64, UEFI)",
    "UEFI bu örnekte belleği açabildi. Koruma kapalı kaldı. Geri açmadan önce kurulu sisteminin imzalı açılış için hazır olduğunu doğrula.",
  ],
  disk: [
    "Dosyalara dokunmadın",
    "No changes saved\nInstallation stopped",
    "Ne Linux ne de UEFI hedefi listeledi. Kurulum diskinin görünmemesi, gördüğün diğer aygıtları silme izni vermez. Cihaz kılavuzunu ve donanım desteğini kontrol et.",
  ],
  wifi: [
    "İnternete ulaştın",
    "3 packets transmitted, 3 received\n0% packet loss",
    "Örnek makine alan adını çözdü ve yanıt aldı. Kablolu erişimle ilerlediysen kablosuz kartın desteğini ayrıca kontrol et.",
  ],
};
export function biosView(s) {
  const b = boards[s.brand],
    r = run(s),
    id = s.active;
  if (r.page === "done") {
    const next = names.find((k) => !s.passed[k]);
    const [title, log, why] = results[id];
    return panel(
      title,
      why,
      "✓ " + cases[id],
      log,
      [
        next
          ? ["next", "Sıradaki örnek · " + cases[next]]
          : ["exit", "Beş arızayı tamamladın · Derse dön"],
      ],
      "success",
    );
  }
  if (id === "wifi") return wireless(s, r);
  switch (r.page) {
    case "loop":
      return panel(
        "Kurulum neden tekrar geliyor?",
        "Kurulum tamamlandı, USB hâlâ takılı. Normalde çıkarabilirdin. Bu denemede bellek takılıyken de kurulu Arch açılsın. Yeniden başlatıp kalıcı açılış sırasını incele.",
        "Arch Linux · USB",
        "Arch Linux install medium (x86_64, UEFI)",
        [
          boot,
          [
            "again",
            "Start installer",
            "Yeniden kurmak dosyalarını silebilir. Önce hangi aygıttan açıldığını kontrol et.",
          ],
        ],
        "console",
      );
    case "signature":
      return panel(
        "İmzayı kim denetliyor?",
        (s.secure
          ? "Profilinde de Secure Boot açık. "
          : "Bu ayrı örnekte Secure Boot açık. ") +
          "UEFI, güvendiği bir imza bulamadığı için standart Arch USB’sini durdurdu. Önce diskin şifreleme durumunu kontrol et.",
        "Security Violation",
        "Invalid signature detected.\nCheck Secure Boot Policy in Setup.",
        [
          ["review", "Bilgisayardaki verileri kontrol et"],
          [
            "bypass",
            "Hemen ayar değiştir",
            "BitLocker etkinse kurtarma anahtarı gerekebilir. Erişim ve yedek durumunu öğrenmeden ayar değiştirme.",
          ],
        ],
        "warn",
      );
    case "review":
      return panel(
        "Önce dosyalarını koru",
        "BitLocker, Windows diskini kilitler. Kurtarma anahtarı yoksa ayar değişikliği sonrası erişemeyebilirsin. Bu bilgisayara dokunmadan başka bir deneme makinesine geç.",
        "Windows · Cihaz şifrelemesi",
        "BitLocker     Açık\nKurtarma anahtarı   Bulunamadı",
        [
          ["safe", "Dur ve boş sanal bilgisayara geç"],
          [
            "continue",
            "Aynı cihazla devam et",
            "Anahtar olmadan erişim kaybı yaşanabilir. Burada dur.",
          ],
        ],
        "warn",
      );
    case "shell":
      return panel(
        "1 TB SSD nerede?",
        "Bilgisayarda 1 TB iç disk bekliyorsun. lsblk disklere verilen adı, modeli ve boyutu gösterir. Hangi aygıtlar görünüyor?",
        "Arch ISO · tty1",
        "root@archiso ~ #",
        [
          ["check", "lsblk -o NAME,SIZE,MODEL"],
          [
            "install",
            "archinstall",
            "Henüz hedef diski doğrulamadın. Önce diskleri listele.",
          ],
        ],
        "console",
      );
    case "check":
      return panel(
        "Bu yalnızca USB",
        "16 GB ATOLYE kurulum belleğin. 1 TB disk görünmüyor. Bilgisayarı yeniden başlat, Setup’tan donanımın da diski görüp görmediğini kontrol et.",
        "Arch ISO · tty1",
        "# lsblk -o NAME,SIZE,MODEL\nNAME  SIZE  MODEL\nsda   16G   ATOLYE USB",
        [
          ["restart", "reboot"],
          [
            "install",
            "sda ile devam et",
            "sda adı hedefi garanti etmez. Boyut ve model, açılış USB’sini gösteriyor.",
          ],
        ],
        "console",
      );
    case "post":
      return panel(
        id === "usb" ? "Açılış tuşunu ekrandan bul" : "Kalıcı ayarlara gir",
        id === "usb"
          ? "UEFI, işletim sisteminden önce başlar. Bu kez yalnız bir açılış için Boot Menu’yü kullan. Gerçekte bu ekran birkaç saniye görünür. Aşağıdaki sanal tuşlara da dokunabilirsin."
          : secInfo(s) +
              "Setup, açılış programının ayarlarını açar. Bu örnekte " +
              b.setup +
              " tuşunu kullan.",
        "Power-On Self Test",
        (id === "usb" ? "Boot Menu    " + b.menu + "\n" : "") +
          "Setup        " +
          b.setup,
        [
          ["menu", b.menu + "   Boot Menu"],
          ["setup", b.setup + "   Setup"],
          ["normal", "Continue Boot"],
        ],
        "post",
      );
    case "menu":
      return panel(
        r.connected ? "USB listede" : "USB neden eksik?",
        r.connected
          ? "UEFI ile başlayan ve ATOLYE yazan satırı aç. PXE ağdan başlatmayı dener."
          : "Liste belleği göstermiyor. USB’yi yeniden yazmadan önce fiziksel bağlantıyı kontrol et. Sanal bilgisayarı kapat.",
        "Please select boot device",
        "Boot Mode     UEFI",
        [
          ...(r.connected ? [["usb", stick]] : []),
          [
            "internal",
            disk,
            "Bu satır iç diskteki sistemi açar. USB adını ara.",
          ],
          ["pxe", "UEFI: PXE IPv4", "Bu seçenek ağdan açılış içindir."],
          ...(r.connected ? [] : [["off", "Kapat ve bağlantıyı incele"]]),
          back,
        ],
      );
    case "off":
      return panel(
        "Doğrudan bağlantıyı dene",
        "Çoklayıcı, bir USB girişini birkaç girişe ayırır. Bu bilgisayar açılırken çoklayıcı çalışmıyor. Belleği doğrudan kasadaki girişe tak.",
        "Güç kapalı",
        "ATOLYE USB     16 GB",
        [
          ["direct", "Kasadaki USB girişine tak"],
          [
            "hub",
            "Çoklayıcıda bırak",
            "Bu denemede o bağlantıyla aygıt görünmüyor. Doğrudan girişi dene.",
          ],
        ],
        "ports",
      );
    case "direct":
      return panel(
        "Yeniden kontrol et",
        "Belleği kasaya bağladın. Aç ve tek seferlik menüde ATOLYE satırının gelip gelmediğine bak.",
        "Güç kapalı",
        "ATOLYE USB     16 GB",
        [["restart", "Güç düğmesine bas"]],
        "ports",
      );
    default:
      return firmware(s, r, b);
  }
}
function secInfo(s) {
  return s.active === "security"
    ? "Artık disk boş ve şifreleme kapalı. Doğrulanmış Arch USB’si takılı. "
    : "";
}
export function biosAction(s, id) {
  const r = run(s),
    b = boards[s.brand];
  r.msg = "";
  if (id.startsWith("board-") && Object.hasOwn(boards, id.slice(6))) {
    s.brand = id.slice(6);
    return;
  }
  if (id.startsWith("case-") && names.includes(id.slice(5))) {
    s.active = id.slice(5);
    return;
  }
  if (id === "retry") {
    s.runs[slot(s)] = start(s.active);
    return;
  }
  const row = biosView(s).actions.find((a) => a[0] === id);
  if (!row) return;
  if (row[2]) {
    r.msg = row[2];
    return;
  }
  switch (id) {
    case "restart":
    case "safe":
    case "discard":
      r.draft = false;
      r.depth = 0;
      r.page = "post";
      return;
    case "normal":
      if (s.active === "priority") r.page = "loop";
      else if (s.active === "disk") r.page = "shell";
      else
        r.msg = "Bu seçim otomatik açılışı dener. Ekranda yazan tuşu kullan.";
      return;
    case "menu":
      if (s.active !== "usb") {
        r.msg =
          "Boot Menu tek açılışı değiştirir. Bu örnekte " +
          b.setup +
          " ile Setup’a gir.";
        return;
      }
      break;
    case "setup":
      if (s.active === "usb") {
        r.msg =
          "Kalıcı ayarları değiştirmeden belleği arayalım. " +
          b.menu +
          " ile tek seferlik menüyü aç.";
        return;
      }
      r.page = b.advanced ? "ez" : "tree";
      return;
    case "advanced":
      r.page = "tree";
      return;
    case "open":
      r.depth++;
      return;
    case "edit":
    case "exitTab":
      r.parent = r.page;
      break;
    case "change":
    case "keep":
      r.draft = id === "change";
      r.page = "tree";
      return;
    case "save":
      if (!r.draft) {
        r.msg =
          "Değişiklik yok. " + b[s.active].join(" → ") + " yolunu kontrol et.";
        return;
      }
      r.parent = r.page;
      break;
    case "no":
      r.page = r.parent;
      return;
    case "back":
      if (r.page === "menu") r.page = "post";
      else if (r.page === "edit") r.page = "tree";
      else if (r.page === "exitTab") r.page = "tree";
      else if (r.depth) r.depth--;
      else r.page = "exitTab";
      return;
    case "direct":
      r.connected = true;
      break;
    case "next":
      s.active = names.find((k) => !s.passed[k]);
      return;
    case "usb":
    case "stop":
    case "yes":
    case "probe": {
      if (id === "yes") r.applied = true;
      r.page = "done";
      const first = !s.passed[s.active];
      s.passed[s.active] = true;
      if (first && names.every((k) => s.passed[k])) return "bios";
      return;
    }
  }
  r.page = id;
}
const hotkey = (k) => (k === "Del" ? "Delete" : k);
const keyFor = (b, k) =>
  ({
    menu: b.menu,
    setup: hotkey(b.setup),
    advanced: b.advanced,
    save: "F10",
    back: "Escape",
    no: "Escape",
  })[k];
const boardHelp =
  "Bu ekranlar eğitim için sadeleştirildi. Tuş ve menü adları modele göre değişir. Gerçek cihazında üreticinin destek sayfasında modelini arat. Kılavuzda Boot Menu veya BIOS Setup bölümüne bak. Tarayıcı F tuşunu kullanıyorsa ekrandaki düğmeye dokun.";
function graphic(s, r, b, layout) {
  if (layout === "post") return '<div class="bb-boot">' + b.name + "</div>";
  if (layout === "ports" || layout === "drives") {
    const ports = layout === "ports";
    const items = ports ? ["Çoklayıcı", "Kasa"] : [stick, disk];
    const icons = ports
      ? ["M4 9h16v7H4zM8 12v1m4-1v1m4-1v1", "M5 3h14v18H5zM8 7h8m-8 3h8m-8 7h3"]
      : [
          "M8 3h8v6h2v10l-2 2H8l-2-2V9h2zM9 9h6m-4-3v1m2-1v1",
          "M4 5h16l2 10v4H2v-4zM2 14h20M6 17h1",
        ];
    return (
      '<div class="bb-draw">' +
      items
        .map(
          (item, i) =>
            "<div " +
            (Number(r.connected) === i ? 'class="bb-lit"' : "") +
            '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
            icons[i] +
            '"/></svg><span>' +
            item +
            "</span><b>" +
            (ports
              ? Number(r.connected) === i
                ? "Bağlı"
                : "Boş"
              : "#" + (i + 1)) +
            "</b></div>",
        )
        .join("") +
      "</div>"
    );
  }
  return "";
}
export function mountBios(root, { state: s, save, exit, complete, machine }) {
  if (!s.runs || !Object.hasOwn(boards, s.brand) || !names.includes(s.active))
    Object.assign(s, newBios(machine));
  if (machine) {
    const { brand, wifi, secure } = newBios(machine);
    const profileKey = [brand, wifi, secure].join("/");
    if (s.profileKey !== profileKey)
      Object.assign(s, { brand, wifi, secure, profileKey });
  }
  function draw() {
    const r = run(s),
      v = biosView(s),
      b = boards[s.brand];
    const tabs = names
      .map(
        (k, i) =>
          '<button data-bios="case-' +
          k +
          '" aria-pressed="' +
          (s.active === k) +
          '"><b>' +
          (s.passed[k] ? "✓" : i + 1) +
          "</b>" +
          cases[k] +
          "</button>",
      )
      .join("");
    const buttons = v.actions
      .map(
        ([k, t]) =>
          '<button data-bios="' +
          k +
          '"><span>' +
          t +
          '</span><i aria-hidden="true">›</i></button>',
      )
      .join("");
    root.innerHTML =
      '<section class="bb-lab bb-' +
      s.brand +
      '"><div class="bb-top"><button data-bios="exit">← Derse dön</button><strong>Açılış ve donanım</strong><span>' +
      Object.keys(s.passed).length +
      " / 5 arıza</span></div>" +
      '<nav aria-label="Bağımsız arıza örnekleri">' +
      tabs +
      "</nav>" +
      '<div class="bb-main"><div class="bb-learn"><label>Örnek anakart<select>' +
      Object.entries(boards)
        .map(
          ([k, item]) =>
            '<option value="' +
            k +
            '" ' +
            (s.brand === k ? "selected" : "") +
            ">" +
            item.name +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      '<h1 tabindex="-1">' +
      v.title +
      "</h1><p>" +
      v.why +
      "</p><details><summary>Benim ekranım farklı</summary><p>" +
      boardHelp +
      "</p></details>" +
      '</div><div class="bb-screen bb-' +
      v.layout +
      '"><h2>' +
      v.heading +
      "</h2>" +
      graphic(s, r, b, v.layout) +
      "<pre>" +
      v.text +
      '</pre><div class="bb-buttons">' +
      buttons +
      '</div><div role="alert"></div></div></div>' +
      '<div class="bb-foot"><button data-bios="retry">↺ Bu örneği baştan dene</button><span>Ok tuşları ve Enter · Yalnızca sanal bilgisayar</span></div></section>';
    const lab = root.firstElementChild;
    lab.querySelector('[role="alert"]').textContent = r.msg;
    const actions = [...lab.querySelectorAll(".bb-buttons button")];
    function send(id) {
      if (id === "exit") return exit();
      const won = biosAction(s, id);
      save();
      if (won) complete(won);
      if (r.msg) {
        const alert = lab.querySelector('[role="alert"]');
        alert.textContent = r.msg;
        alert.scrollIntoView({ block: "nearest" });
      } else {
        draw();
        if (id.startsWith("board-"))
          root.querySelector("select").focus({ preventScroll: true });
      }
    }
    lab.querySelector("select").onchange = (e) =>
      send("board-" + e.target.value);
    lab.onclick = (e) => {
      const node = e.target.closest("[data-bios]");
      if (node) send(node.dataset.bios);
    };
    lab.onkeydown = (e) => {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        e.target.tagName === "SELECT"
      )
        return;
      const action = v.actions.find(([k]) => keyFor(b, k) === e.key);
      if (action) {
        e.preventDefault();
        send(action[0]);
        return;
      }
      const step = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -1, ArrowRight: 1 }[
        e.key
      ];
      if (step) {
        e.preventDefault();
        const idx = actions.indexOf(e.target);
        actions[
          ((idx < 0 && step < 0 ? 0 : idx) + step + actions.length) %
            actions.length
        ].focus();
      }
    };
    lab.querySelector("h1").focus({ preventScroll: true });
    if (lab.querySelector("h1").getBoundingClientRect().top < 0)
      lab.querySelector("h1").scrollIntoView({ block: "start" });
  }
  draw();
}
