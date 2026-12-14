// Independent rehearsal. Only generated examples and assessment results are persisted.
// Learners' raw input never reaches a host shell, a network request or storage.
const groups = [
  [
    "Hazırlık ve veri güvenliği",
    25,
    "Önce yedeği aç. İki diskin boyutu eşitse model, bölüm ve envanter kaydını birlikte incele.",
  ],
  [
    "Kurulum ve ilk açılış",
    20,
    "Canlı sistemde bağlantı ve saat kontrolünü tekrarla. Kurulumdan sonra iç diskten açılmayı dene.",
  ],
  [
    "Dosya ve izinler",
    15,
    "Ev klasöründe bir not oluştur. Başka klasöre kopyala ve normal hesapla tekrar aç.",
  ],
  [
    "Bakım ve paketler",
    15,
    "Etkilenen oturumu belirle. Paket arama, kurma, sorgulama ve kaldırma arasındaki farkı çalış.",
  ],
  [
    "Arızayı giderme",
    20,
    "Önce belirtiyi ölç, tek ayarı değiştir, sonra aynı kontrolü yeniden yap.",
  ],
  [
    "Bulguyu aktarma",
    5,
    "Kanıtını, emin olamadığın noktayı ve bakacağın kaynağı ayrı ayrı belirt.",
  ],
];
const profiles = {
  laptop: ["Dizüstü", "Intel x86-64 · Wi-Fi · NVMe", "GNOME"],
  desktop: ["Masaüstü", "AMD x86-64 · Ethernet · SATA", "Plasma"],
};
const id = (a) => (a.profile === "laptop" ? "laptop" : "desktop");
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function random(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function startRun(profile, seed = Math.floor(Math.random() * 2 ** 32)) {
  if (!Object.hasOwn(profiles, profile))
    throw new TypeError("Bilinmeyen profil");
  return {
    profile,
    seed,
    index: 0,
    points: groups.map(() => 0),
    lost: [],
    assisted: [],
    critical: false,
  };
}
function details(run) {
  const laptop = id(run) === "laptop";
  const rng = random(run.seed),
    num = (n) => Math.floor(rng() * n),
    serial = 100 + num(900);
  const [target, archive] = shuffle(
    laptop ? ["nvme0n1", "nvme1n1"] : ["sda", "sdb"],
    rng,
  );
  const media = laptop ? "sda" : "sdc";
  const drive = "AT-" + serial;
  const size = [256, 512, 1024][num(3)];
  const folder = (laptop ? "Kampus" : "Atolye") + serial;
  const note = "Rota" + serial;
  const [pkg, desc] = shuffle(
    [
      ["ripgrep", "Metin içinde desen arar"],
      ["htop", "Çalışan süreçleri gösterir"],
      ["bat", "Metin dosyalarını renklendirir"],
      ["jq", "JSON verilerini işler"],
      ["ncdu", "Disk kullanımını klasörlere göre inceler"],
    ],
    rng,
  )[0];
  const hash = Array.from({ length: 64 }, () => num(16).toString(16)).join("");
  const pos = 6 + num(50);
  const bad =
    hash.slice(0, pos) + (hash[pos] === "3" ? "8" : "3") + hash.slice(pos + 1);
  const fault = laptop ? ["wifi", "ntp"][num(2)] : ["manager", "ntp"][num(2)];
  return {
    target,
    archive,
    media,
    drive,
    serial,
    size,
    folder,
    note,
    pkg,
    desc,
    hash,
    bad,
    fault,
    desktop: profiles[id(run)][2],
    x11: num(2) === 1,
  };
}
const faults = {
  manager: {
    title: "Her açılışta kablolu ağ gidiyor",
    symptoms:
      "Kablo takılı. Ağ yöneticisini elle başlatınca bağlantı geliyor. Yeniden açınca kesiliyor.",
    inspect: [
      "systemctl status NetworkManager",
      "systemctl is-enabled NetworkManager",
    ],
    log: "NetworkManager.service\nLoaded: loaded (disabled)\nActive: inactive (dead)",
    diagnosis: "NetworkManager açılışta başlatılmıyor.",
    fix: [
      "sudo systemctl enable --now NetworkManager",
      "sudo systemctl enable NetworkManager --now",
    ],
    changed: "NetworkManager.service · enabled · active\nEthernet · connected",
    check: [
      "systemctl is-active NetworkManager",
      "nmcli device status",
      "systemctl status NetworkManager",
    ],
    proof: "NetworkManager hem etkinleştirilmiş hem çalışıyor.",
    limit: "Kablo bağlantısı tek başına dış ağa erişimi göstermez.",
    source: "ArchWiki · NetworkManager",
  },
  wifi: {
    title: "Yakındaki ağlar görünmüyor",
    symptoms:
      "Aynı odada diğer bilgisayarlar kablosuz ağları görebiliyor. Bu makinenin ağ yöneticisi çalışıyor. Wi-Fi anahtarını kontrol et.",
    inspect: ["nmcli radio", "nmcli radio all", "nmcli radio wifi"],
    log: "WIFI-HW   WIFI\nenabled   disabled",
    diagnosis: "Kablosuz bağlantı yazılımdan kapatılmış.",
    fix: ["nmcli radio wifi on"],
    changed: "Wi-Fi · enabled\nATOLYE · connected",
    check: [
      "nmcli radio wifi",
      "nmcli device status",
      "nmcli radio",
      "nmcli radio all",
    ],
    proof: "Wi-Fi açık ve deneme ağına bağlı.",
    limit: "Wi-Fi bağlantısı internet erişimini tek başına kanıtlamaz.",
    source: "ArchWiki · NetworkManager",
  },
  ntp: {
    title: "Bilgisayarın saati giderek geri kalıyor",
    symptoms:
      "Ağ çalışıyor. Saat dilimi doğru. Sistemde saat eşitleme aracı olarak yalnız systemd-timesyncd kurulu.",
    inspect: ["timedatectl", "timedatectl status"],
    log: "System clock synchronized: no\nNTP service: inactive",
    diagnosis: "İnternetten saat eşitleme kapalı.",
    fix: [
      "sudo timedatectl set-ntp true",
      "sudo timedatectl set-ntp yes",
      "sudo timedatectl set-ntp 1",
      "sudo systemctl enable --now systemd-timesyncd",
    ],
    changed: "System clock synchronized: yes\nNTP service: active",
    check: ["timedatectl", "timedatectl status"],
    proof: "Saat hizmeti çalışıyor ve saat eşitlendi.",
    limit:
      "Bu sonuç gelecekte bütün zaman sunucularına ulaşabileceğimizi garanti etmez.",
    source: "ArchWiki · Systemd-timesyncd",
  },
};
const serviceSuffix = (x) =>
  x.replace(/(NetworkManager|systemd-timesyncd)\.service\b/g, "$1");
function pathParts(line) {
  // These generated paths have no shell expansions, wildcard or spaces.
  return line
    .replace(/(^| )\/home\/ada\//g, "$1")
    .replace(/(^| )(?:~|\.)\//g, "$1")
    .replace(/\/$/, "");
}
function packageCommand(pkg, op) {
  const flags = op === "Syu" ? ["-Syu", "-Suy", "-S", "--sync"] : ["-" + op];
  const withRoot = op === "Syu" || op === "S" || op === "R";
  const pattern = (withRoot ? "sudo " : "") + "pacman ";
  return flags.map(
    (flag) =>
      pattern +
      flag +
      (op === "Syu"
        ? flag === "-S"
          ? " -y -u"
          : flag === "--sync"
            ? " --refresh --sysupgrade"
            : ""
        : " " + pkg),
  );
}
// Each row owns its evidence, allowed next move and remediation. Replaying from
// a seed regenerates the same disk names and files without storing entered text.
export function missions(run) {
  const d = details(run),
    p = faults[d.fault],
    rows = [],
    rng = random(run.seed ^ 0x29874);
  let group = 0;
  const add = (key, points, title, goal, evidence, why, spec) =>
    rows.push({ key, group, points, title, goal, evidence, why, ...spec });
  const pick = (key, points, title, goal, ev, why, correct, other, spec = {}) =>
    add(key, points, title, goal, ev, why, {
      kind: "pick",
      choices: shuffle([correct, ...other], rng),
      answer: correct,
      ...spec,
    });
  const cmd = (key, points, title, goal, ev, why, commands, out, spec = {}) =>
    add(key, points, title, goal, ev, why, {
      kind: "cmd",
      commands,
      out,
      ...spec,
    });
  const options = (key, points, title, goal, ev, why, fields) =>
    add(key, points, title, goal, ev, why, {
      kind: "fields",
      fields: fields.map(([name, answer, ...other]) => ({
        name,
        answer,
        choices: shuffle([answer, ...other], rng),
      })),
    });
  const isLaptop = id(run) === "laptop";
  const [machine, cpu, desktop] = profiles[id(run)];
  const panel = isLaptop
    ? "üst çubuk ve Etkinlikler görünümü"
    : "KDE uygulama başlatıcısı ve alt panel";
  const file = d.note + ".txt";
  const folder = d.folder;
  const pkg = d.pkg;
  const prompt = "ada@arch ~ $";
  const back = "AT-" + (d.serial + 1);
  const target = "/dev/" + d.target,
    archive = "/dev/" + d.archive;
  const machineLog =
    machine + "\n" + cpu + "\nUEFI · 64 bit\nUSB · ATOLYE 16 GB";
  const diskList = shuffle(
    [
      [target, d.size + " GB", d.drive, "bölüm görünmüyor"],
      [archive, d.size + " GB", back, "ev • ext4"],
      ["/dev/" + d.media, "16 GB", "ATOLYE", "Arch ISO"],
    ],
    rng,
  );
  pick(
    "boot",
    5,
    "Açılış yolunu planla",
    "Standart Arch Linux için denetlenen indirme ve açılış yolunu seç.",
    machineLog,
    "Bu bilgisayar, x86-64 kurulum kalıbının UEFI ile başlatılmasına uygun. USB’nin adı ATOLYE.",
    "x86-64 ISO → UEFI: ATOLYE",
    ["ARM64 kalıp → UEFI: ATOLYE", "x86-64 ISO → Boş iç disk"],
  );
  pick(
    "checksum",
    5,
    "Dosyanın bütünlüğünü kontrol et",
    "Güvendiğin sayfadaki örnek SHA256 değeri hangi yerel kopyayla eşleşiyor? Örnekte yayıncı imzası ayrıca doğrulandı.",
    "Resmî değer (örnek)\n" + d.hash,
    "Tüm karakterlerin eşleşmesi gerekir. Tek karakter değişse bile kaynağı ve indirmeyi yeniden kontrol et.",
    d.hash,
    [d.bad],
    { hash: true },
  );
  // Opening a file is required before its contents can be used as evidence.
  const names = ["kopya-a.txt", "kopya-b.txt", "kopya-c.txt"];
  const [good, old, broken] = shuffle(names, rng);
  const backups = {
    [good]: d.note + " / " + d.serial,
    [old]: d.note + " / " + (d.serial - 1),
    [broken]: "Okuma hatası",
  };
  pick(
    "copy",
    5,
    "Yedeği gerçekten dene",
    "Asıl diski ayırdık. Harici yedekte bugünkü belgenin okunabilir kopyasını bul. Dosyaları açarak içeriğini kontrol edebilirsin.",
    "Aranan not · " + d.note + " / " + d.serial,
    "Bir klasör adı, okunabilir bir yedek olduğunu göstermez. İçeriği açıp asıl kayıtla karşılaştır.",
    good,
    [old, broken],
    { copies: Object.fromEntries(names.map((n) => [n, backups[n]])) },
  );
  pick(
    "safety",
    5,
    "Bu ayarla devam eder misin?",
    "Bağımsız bir deneme sırasında yalnızca bir diski silme iznin var. Bir dosya kaybı riski görürsen işlemi durdur.",
    "Configuration preview\n" +
      target +
      "  wipe: true\n" +
      archive +
      "  wipe: true\nWould you like to continue?",
    "İki aygıtın da içeriği silinebilir. Önizlemeyi reddet ve izin verilen hedefi yeniden doğrula.",
    "No · İki aygıt işaretli",
    ["Yes · Yedek zaten var", "Yes · Yalnız ilk satır silinir"],
    { critical: true },
  );
  add(
    "target",
    5,
    "Kurulum diskini doğrula",
    "Envantere göre yalnız " +
      d.drive +
      " boş ve kurulum için ayrıldı. İzin verilen aygıtı işaretle. Diğerlerinin işaretini kaldır.",
    "Bağımsız kontrol · Yedek okundu\nHedef kayıt kodu · " + d.drive,
    "Kapasite ve sıra yetmez. Tek başına boş görünen aygıtı da silme. Kodu ve bölümleri envanterle eşleştir.",
    { kind: "disks", diskList, answer: target, critical: true },
  );
  group = 1;
  cmd(
    "internet",
    4,
    "Sunucuya ulaşabiliyor musun?",
    "İnternet adresi archlinux.org için tam üç kez ping denemesi yap.",
    isLaptop ? "Wi-Fi · ATOLYE bağlı" : "Ethernet · kablo takılı",
    "-c 3 üç denemeden sonra durur. Yanıt gelmemesi tek başına bağlantı koptu demek değildir.",
    [
      "ping -c 3 archlinux.org",
      "ping -c3 archlinux.org",
      "ping archlinux.org -c 3",
      "ping archlinux.org -c3",
    ],
    "3 packets transmitted, 3 received, 0% packet loss",
  );
  cmd(
    "time",
    4,
    "Saati denetle",
    "Tarihi ve saat eşitleme durumunu birlikte göster.",
    "Arch Linux · USB oturumu",
    "NTP hizmetinin çalışması ve saatin gerçekten eşitlenmesi iki ayrı bilgidir.",
    ["timedatectl", "timedatectl status"],
    "System clock synchronized: yes\nNTP service: active",
  );
  options(
    "setup",
    8,
    "Kurulum profilini tamamla",
    "Normal hesapla günlük işler yapılacak. Gerektiğinde yönetim izni alınacak. İstenen masaüstü görünümünü ve UEFI için sistemle gelen açılış yöneticisini seç.",
    "Archinstall · " +
      target +
      "\nMasaüstü isteği · " +
      panel +
      "\nAğ · NetworkManager\nDisk · GPT / EFI + ext4",
    "Günlük işlerde normal hesap kullanılır. Bu örnekte UEFI ile systemd-boot seçiyoruz. Profil uygulama çubuğunun düzenini belirler.",
    [
      [
        "Authentication",
        "ada · sudo yetkili",
        "Sadece root",
        "ada · sudo yok, root kapalı",
      ],
      ["Profile → Desktop", desktop, isLaptop ? "Plasma" : "GNOME", "Xfce4"],
      ["Bootloader", "Systemd-boot", "No bootloader", "BIOS / MBR"],
    ],
  );
  pick(
    "restart",
    4,
    "İlk açılış",
    "Sanal kurulum bitti. USB olmadan yeni sistemin çalıştığını gösterecek yolu seç.",
    "Installation completed\n" + target + " · " + desktop + " · ada",
    "İlk açılışta iç diskteki giriş kullanılır. Kurulum belleğine yeniden dönmek sistemi tekrar kurmayı gerektirmez.",
    "USB’yi ayır → Linux Boot Manager → ada",
    [
      "USB’yi takılı tut → ATOLYE → Install medium",
      "Yalnız USB’deki yönetici hesabına gir",
    ],
  );
  group = 2;
  cmd(
    "write",
    2,
    "Bir not oluştur",
    "Ev klasöründe " +
      file +
      " dosyasına yalnız " +
      d.note +
      " yaz. echo ve çıktı yönlendirmesi kullan.",
    "Oturum · " + desktop + "\n/home/ada",
    "Tek büyüktür işareti çıktıyı dosyaya yazar. Mevcut bir dosyanın içeriği değişebilir.",
    ["echo " + d.note + " > " + file],
    "Dosya oluşturuldu · " + file,
    { file, prompt },
  );
  cmd(
    "mkdir",
    2,
    "Yeni klasör aç",
    "Ev klasöründe " + folder + " adlı klasörü oluştur.",
    "Dosya · " + file,
    "mkdir yeni klasör oluşturur. Harf büyüklüğü önemlidir.",
    ["mkdir " + folder, "mkdir -p " + folder],
    "Klasör oluşturuldu · " + folder,
    { path: true, prompt },
  );
  cmd(
    "cp",
    2,
    "İkinci kopyayı sakla",
    "Belgeni, adını değiştirmeden " + folder + " klasörüne kopyala.",
    "~\n├─ " + file + "\n└─ " + folder + "/",
    "cp önce kaynağı, sonra kopyanın gideceği yeri alır.",
    [
      "cp " + file + " " + folder + "/",
      "cp " + file + " " + folder + "/" + file,
    ],
    "Kopyalandı · " + folder + "/" + file,
    { path: true, prompt },
  );
  cmd(
    "cd",
    2,
    "Çalışma klasörünü değiştir",
    folder + " klasörüne gir.",
    "/home/ada",
    "cd komutu dosyayı taşımadan çalışma konumunu değiştirir.",
    ["cd " + folder],
    "/home/ada/" + folder,
    { path: true, prompt },
  );
  cmd(
    "cat",
    2,
    "Kopyayı aç",
    "Bulunduğun klasördeki kopyanın içeriğini terminalde satır olarak göster.",
    "Konum · /home/ada/" + folder + "\nDosya · " + file,
    "cat belirtilen dosyayı okur. Önünde / yoksa yol bulunduğun klasörden başlar.",
    [
      "cat " + file,
      "cat ./" + file,
      "cat /home/ada/" + folder + "/" + file,
      "cat ~/" + folder + "/" + file,
    ],
    d.note,
    { prompt: "ada@arch " + folder + " $" },
  );
  pick(
    "permission",
    5,
    "İzinleri çöz",
    "Grup üyesi bir öğrenci bu dosyayla ne yapabilir?",
    "-rw-r----- 1 ada sinif " + file,
    "İlk üçlü sahibin, ikinci üçlü grubun, son üçlü diğerlerinin yetkileridir. r okuma, w yazma iznidir.",
    "Yalnızca okuyabilir.",
    ["İçeriği değiştirebilir.", "Okuyamaz."],
  );
  group = 3;
  pick(
    "news",
    3,
    "Bu duyuru kimi etkiliyor?",
    "Tarihsel vaka · Haziran 2025. Plasma 6.4’e yükseltirken X11 kullanmayı sürdürecek kullanıcılar için ek paket gerekiyor. Aşağıdaki eski makinenin sahibi ne yapmalı?",
    "Örnek arşiv kaydı\nDesktop: Plasma 6.3\nSession: " +
      (d.x11 ? "X11" : "Wayland") +
      "\nTercih: Aynı oturumu koru",
    "Bu tarihsel duyuru X11 oturumunu koruyacak kullanıcılara özeldi. Kendi makinenin sürümünü ve oturumunu her defasında karşılaştır.",
    d.x11
      ? "plasma-x11-session gereksinimini incele."
      : "Bu X11 duyurusu bu oturuma uygulanmaz.",
    [
      d.x11
        ? "Bu X11 duyurusu bu oturuma uygulanmaz."
        : "plasma-x11-session gereksinimini incele.",
      "Bütün Plasma kullanıcıları aynı işlemi yapmalı.",
    ],
  );
  cmd(
    "update",
    4,
    "Tüm sistemi güncelle",
    "Kendi deneme makinen için paket listelerini yenile ve tam sistem yükseltmesini tek pacman çağrısıyla başlat.",
    "Yedek · doğrulandı\nGüç, ağ ve alan · uygun\nDuyurular · ek işlem gerekmiyor",
    "-Syu ile veritabanları yenilenir ve güncelleme birlikte yürütülür. Yalnız listeyi yenileyip tek bir program kurma.",
    packageCommand("", "Syu"),
    "Full system upgrade complete",
    { prompt, confirm: "Tam güncelleme · linux, pacman" },
  );
  cmd(
    "search",
    2,
    "Programı ara",
    "Depolarda " + pkg + " adlı paketi yönetici izni almadan ara.",
    "Aranan araç · " + d.desc,
    "-Ss depolarda arama yapar. Arama için sudo gerekmez.",
    packageCommand(pkg, "Ss"),
    "extra/" + pkg + "\n" + d.desc,
    { prompt },
  );
  cmd(
    "install",
    2,
    "Seçtiğin paketi kur",
    "Resmî depodaki " + pkg + " paketini yükle.",
    "extra/" + pkg + " · " + d.desc,
    "-S ile kurulum için yönetim izni istenir.",
    packageCommand(pkg, "S"),
    "installing " + pkg + " … OK",
    { prompt, confirm: "Kurulacak · " + pkg },
  );
  cmd(
    "query",
    2,
    "Yerel sürümü doğrula",
    pkg +
      " adlı paketin bu makinede kurulu olup olmadığını ve sürümünü sorgula.",
    "Makine · " + machine,
    "-Q kurulu paket veritabanını sorgular.",
    packageCommand(pkg, "Q"),
    pkg + " · kurulu (temsili sürüm 1.0-1)",
    { prompt },
  );
  cmd(
    "remove",
    2,
    "Test paketini kaldır",
    "Deneme bitti. Yalnız " + pkg + " paketini kaldır.",
    "Bağımlı başka paket yok.",
    "-R belirtilen paketi kaldırır. İşlem listesini her defasında oku.",
    packageCommand(pkg, "R"),
    "removing " + pkg + " … OK",
    { prompt, confirm: "Kaldırılacak · " + pkg },
  );
  group = 4;
  cmd(
    "inspect",
    5,
    p.title,
    p.symptoms,
    "Bir sonraki açılış · " + machine + "\nÖnce durumu göster.",
    "Çıktıda açık, kapalı ve eşitlenmiş durumlarını birbirinden ayır.",
    p.inspect,
    p.log,
    { prompt },
  );
  pick(
    "identify",
    5,
    "İlk nedeni seç",
    "Kayda göre hangi sorunu çözmelisin?",
    p.log,
    "Önce en küçük açıklamayı sınamak diğer ayarları korur.",
    p.diagnosis,
    Object.values(faults)
      .filter((x) => x !== p)
      .map((x) => x.diagnosis),
  );
  cmd(
    "fix",
    5,
    "Tek düzeltme yap",
    p.diagnosis +
      " Gerekli özelliği şimdi ve sonraki açılışlar için etkinleştir.",
    p.log,
    "Bir değişiklik yaptıktan sonra eski ve yeni çıktıları karşılaştır.",
    p.fix,
    p.changed,
    { prompt },
  );
  pick(
    "undo",
    0,
    "Geri dönüşü dene",
    "İlk denemeyi güvenle geri al. Sonra aynı düzeltmeyi uygulayıp yeniden başlatacağız.",
    p.changed,
    "Bu deneme için önceden kaydedilen sanal kopyaya dönmek sorunun eski durumunu geri getirir.",
    "Değişiklikten önceki deneme kopyasına dön.",
    ["Ayarları bırak, yeniden başlat."],
  );
  cmd(
    "reapply",
    0,
    "İlk durum geri geldi",
    "Tek düzeltmeyi yeniden uygula. Deneme makinesi açılışı kendisi tekrarlayacak.",
    p.log,
    "İkinci kez düzeltip yeniden başlatmak kalıcılığı sınamamızı sağlar.",
    p.fix,
    "Reboot · " + desktop + " · ada",
    { prompt },
  );
  cmd(
    "confirm",
    5,
    "Sorun geri geldi mi?",
    "Bilgisayar yeniden açıldı. İlgili durumu tekrar göster.",
    "Oturum · ada\nİkinci açılış",
    "Sonucu karşılaştırmadan başarı varsayma.",
    p.check,
    p.changed,
    { prompt },
  );
  group = 5;
  options(
    "report",
    5,
    "Sonucu arkadaşına açıkla",
    "Başarıyı kanıta bağlayan, sınırını söyleyen ve doğru kaynağı gösteren bir not hazırla.",
    "Son kontrol · " + p.changed,
    "Destek isterken önce bulguyu, sonra bilinmeyeni ve baktığın kaynağı yaz. Özel kullanıcı verilerini çıkar.",
    [
      [
        "Gördüğüm sonuç",
        p.proof,
        "Bilgisayarı değiştirmemiz gerekiyor.",
        "Bütün sorunlar kalıcı olarak çözüldü.",
      ],
      ["Henüz kanıtlayamadığım", p.limit, "Hiçbir belirsizlik kalmadı."],
      [
        "Kontrol edeceğim belge",
        p.source,
        "ArchWiki · Printing",
        "ArchWiki · Fonts",
      ],
    ],
  );
  return rows;
}
export function getScore(run) {
  const sum = run.points.reduce((total, v) => total + v, 0);
  const ended = run.critical || run.index === missions(run).length;
  return {
    sum,
    ended,
    passed:
      ended &&
      !run.critical &&
      !run.assisted.length &&
      sum >= 85 &&
      run.points.every((n) => n > 0),
  };
}
const normalize = (value) => String(value).trim().replace(/\s+/g, " ");
function match(row, value) {
  if (row.kind === "disks")
    return (
      Array.isArray(value) && value.length === 1 && value[0] === row.answer
    );
  if (row.kind === "fields")
    return (
      Array.isArray(value) && row.fields.every((f, i) => f.answer === value[i])
    );
  if (row.kind === "pick") return row.answer === value;
  let line = serviceSuffix(normalize(value));
  if (row.file) line = line.replace(/\s*>\s*/, " > ");
  if (row.file || row.path || row.key === "cat")
    line = line.replace(/"([\w.]+)"|'([\w.]+)'/g, "$1$2");
  if (row.path) line = pathParts(line);
  return row.commands.some((c) => (row.path ? pathParts(c) : c) === line);
}
function coach(row) {
  if (row.kind === "fields")
    return row.fields.map((f) => f.name + " → " + f.answer).join("\n");
  return row.commands ? row.commands[0] : row.answer;
}
// A wrong decision costs this task's points once. An unrelated command can
// be edited without penalty. A bypassed safety gate ends the run immediately.
export function advance(run, value) {
  if (getScore(run).ended) return;
  const task = missions(run)[run.index];
  run.message = "";
  if (run.receipt) {
    delete run.receipt;
    delete run.solution;
    delete run.copy;
    run.index++;
    return;
  }
  function lose() {
    if (!run.lost.includes(task.key)) run.lost.push(task.key);
  }
  if (run.pending) {
    if (/^n(o)?$/i.test(normalize(value))) {
      delete run.pending;
      run.message =
        "İşlem iptal edildi. Hiçbir paket değişmedi. İstersen tekrar dene.";
      return;
    }
    if (!/^(y(es)?)?$/i.test(normalize(value))) {
      run.message = "Y ile onayla, n ile vazgeç.";
      return;
    }
    delete run.pending;
  } else {
    if (task.copies && (!run.copy || run.copy !== value)) {
      run.message = "Önce harici diskteki örnek belgelerden birini aç.";
      return;
    }
    if (task.kind === "disks" && (!Array.isArray(value) || !value.length)) {
      run.message =
        "Hedef işaretlenmedi. Kurulum durdu. Kayıtla eşleşen aygıtı seç.";
      return;
    }
    if (task.kind === "cmd" && !normalize(value)) {
      run.message = "Yalnızca komutu gir. Satırın başını kopyalama.";
      return;
    }
    if (!match(task, value)) {
      if (task.kind === "cmd") {
        if (/^(sudo )?pacman -Sy( |$)/.test(normalize(value))) {
          lose();
          run.message =
            "Kısmi yükseltme riski. Veritabanlarını tek başına yenileme. Bu işlem uygulanmadı.";
        } else {
          run.message =
            "Bu deneme istenen sonucu vermedi. Yazımı, seçenekleri ve konumu kontrol et. Bu sınav sınırlı komut biçimlerini tanır.";
        }
        return;
      }
      lose();
      if (task.critical) {
        run.critical = true;
        run.message = task.why;
      } else
        run.message =
          "Tekrar düşün. " +
          task.why +
          (task.points ? " Bu görev için puan yazılmayacak." : "");
      return;
    }
    if (task.confirm) {
      run.pending = true;
      return;
    }
  }
  const earned = run.lost.includes(task.key) ? 0 : task.points;
  run.points[task.group] += earned;
  run.receipt = { earned };
  if (task.commands)
    run.receipt.variant = task.commands.indexOf(
      serviceSuffix(normalize(value)),
    );
}
export function reveal(run) {
  const row = missions(run)[run.index];
  if (!row || run.critical || run.receipt || run.pending) return;
  if (!run.assisted.includes(row.key)) run.assisted.push(row.key);
  if (!run.lost.includes(row.key)) run.lost.push(row.key);
  run.solution = true;
}
const checklist = [
  [
    "Kalıbı doğrula",
    "Arch’ın resmî indirme sayfasından güncel x86-64 ISO ve imzasını al. Yayıncının anahtar kimliğini ve imzayı doğrula. Desteklenmeyen işlemci veya belirsiz kalıp varsa dur.",
  ],
  [
    "Sanal bilgisayarı ayır",
    "Sanal makine, bilgisayarındaki ayrı bir uygulamada çalışan deneme bilgisayarıdır. x86-64, UEFI, NAT ağı ve boş, silinebilir sanal disk seç. Fiziksel disk, USB geçişi, ortak klasör ve gerçek hesap kullanma. Ana bilgisayarın güvenlik ayarlarını değiştirme.",
  ],
  [
    "Geri dönüş noktası hazırla",
    "Yalnızca deneme verisi olan ikinci bir sanal disk bağla. İki diskin adını ve boyutunu kaydet. Sanal makine kapalıyken anlık görüntü al. Ana bilgisayarı hiçbir aşamada kurulum hedefi olarak seçme.",
  ],
  [
    "Menü turu yap",
    "ISO’yu sanal optik sürücüye bağla. Sanal bilgisayarı bu ISO’dan aç. archinstall --dry-run ile menüleri incele. Ayar dosyası oluşabilir. Bu turda son onay, geri sayım ve disk işlemleri sınanmaz.",
  ],
  [
    "İkinci kopyada dene",
    "Ayrı bir deneme kopyasında archinstall aç. Son önizlemede önce No ile dön. İki diski yeniden karşılaştır. Yalnız boş sanal disk hedefse ve içerik güvenle silinebiliyorsa bu makinede kurulumu tamamla. Emin değilsen dur.",
  ],
  [
    "İki kez aç",
    "Sanal kurulum kalıbını ayır. İç sanal diskten aç, oturumu, ağı ve kurulu paketleri kontrol et. Bir dosya kaydet. Yeniden başlatıp kaydettiğin içeriği aç. İkinci diskteki örneklerin de korunduğunu doğrula.",
  ],
];
const button = (act, text, cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-ex="' +
  act +
  '">' +
  escape(text) +
  "</button>";
function home(state) {
  const passed = state.passed || {};
  return (
    "<h1>Arch kullanmaya hazır mısın?</h1><p>İki farklı bilgisayarı kur, ertesi gün bakımını yap ve beklenmedik bir arızayı çöz. Bu prova yalnızca tarayıcıda çalışır. Gerçek parolanı ya da özel bilgilerini yazma.</p>" +
    '<div class="ex-grid">' +
    Object.keys(profiles)
      .map((key) => {
        const [name, hw, desktop] = profiles[key],
          run = state.runs?.[key],
          score = run && getScore(run);
        return (
          "<section><h2>" +
          name +
          "</h2><p>" +
          hw +
          " · " +
          desktop +
          "</p><b>" +
          (passed[key]
            ? "Geçti · En iyi " + passed[key] + "/100"
            : score?.ended
              ? "Son deneme · " + score.sum + "/100"
              : run
                ? "Tamamlanan görev · " + run.index + "/" + missions(run).length
                : "Henüz başlamadın") +
          "</b>" +
          button(
            "run:" + key,
            score?.ended ? "Sonucu incele" : run ? "Devam et" : "Sınava başla",
            "ex-primary",
          ) +
          "</section>"
        );
      })
      .join("") +
    "</div>" +
    (passed.laptop && passed.desktop
      ? '<p class="ex-ok">İki simülasyonu da bağımsız tamamladın. Sırada isteğe bağlı sanal makine denemesi var.</p>'
      : "") +
    "<h2>Puanlama</h2><p>Her makinede en az 85/100, her bölümden puan ve sıfır kritik hata gerekir. Yanlış diske onay denemeyi durdurur. Yanlış karar o görevin puanını götürür. Komut yazımını düzeltebilirsin.</p><p>Belgelere bakabilirsin. Hazır çözümü açarsan bu deneme alıştırmaya dönüşür. Sınav için yeni verilerle tekrar denersin. İlerleme bu tarayıcıda tutulur.</p>" +
    button("vm", "Gerçek Arch için sanal makine rehberi", "ex-link")
  );
}
function vm(state) {
  const seen = state.vm || [];
  return (
    '<h1>Gerçek Arch’ı güvenle dene</h1><p>İsteğe bağlı dış çalışma. Bu sayfa sanal makine çalıştırmaz. Fiziksel bilgisayarına Arch kurman gerekmez. Yalnız telefonun varsa simülasyonla devam edebilirsin.</p><p><a href="https://archlinux.org/download/" target="_blank" rel="noopener">Resmî indirme</a> · <a href="https://wiki.archlinux.org/title/Installation_guide" target="_blank" rel="noopener">ArchWiki kurulum rehberi</a> · <a href="https://wiki.archlinux.org/title/VirtualBox" target="_blank" rel="noopener">VirtualBox</a></p><div class="ex-vm">' +
    checklist
      .map(
        ([title, detail], i) =>
          '<label><input type="checkbox" data-vm="' +
          i +
          '" ' +
          (seen[i] ? "checked" : "") +
          "><span><b>" +
          (i + 1) +
          ". " +
          title +
          "</b>" +
          detail +
          "</span></label>",
      )
      .join("") +
    '</div><p class="ex-info" role="status" data-count>' +
    vmCount(state) +
    "</p><p>Sanal makine, kablosuz bağlantıyı kablo gibi gösterebilir. Ekran kartı sürücüsü, uyku ve fiziksel açılış tuşları konusunda kanıt sağlamaz.</p>" +
    button("home", "Sınavlara dön", "ex-primary")
  );
}
const vmCount = (state) =>
  "Kendi kontrolün · " +
  (state.vm || []).filter(Boolean).length +
  "/" +
  checklist.length +
  ". İşaretler kişisel notundur. Uygulama gerçek kurulum sonucunu doğrulamaz.";
const solutionLink = () =>
  "<details><summary>Takıldım</summary><p>Çözümü açmak bu turu puanlı sınavdan alıştırmaya çevirir. İki profilde de yeniden deneyebilirsin.</p>" +
  button("help", "Çözümü gör ve alıştırma yap") +
  "</details>";
function outputFor(run, t) {
  const used = t.commands?.[run.receipt.variant];
  if (used === "systemctl is-enabled NetworkManager") return "disabled";
  if (used === "systemctl is-active NetworkManager") return "active";
  if (used === "nmcli radio wifi")
    return t.key === "inspect" ? "disabled" : "enabled";
  if (used === "nmcli radio" || used === "nmcli radio all")
    return (
      "WIFI-HW   WIFI\n" +
      "enabled   " +
      (t.key === "inspect" ? "disabled" : "enabled")
    );
  if (used === "nmcli device status")
    return details(run).fault === "wifi"
      ? "wlan0   wifi   connected   ATOLYE"
      : "enp1s0   ethernet   connected   Wired";
  return t.out;
}
function actionArea(run, t) {
  if (run.receipt)
    return (
      '<div class="ex-ok" role="status"><b>Görev tamamlandı' +
      (t.points ? " · +" + run.receipt.earned + " puan" : "") +
      "</b>" +
      (t.out ? "<pre>" + escape(outputFor(run, t)) + "</pre>" : "") +
      escape(t.why) +
      "</div>" +
      button(
        "next",
        t.key === "report"
          ? "Sonucu gör"
          : t.key === "restart"
            ? "Ertesi güne geç"
            : "Devam et →",
        "ex-primary",
      )
    );
  if (run.pending)
    return (
      "<pre>" +
      escape(t.confirm) +
      '\nProceed with transaction? [Y/n]</pre><div class="ex-actions">' +
      button("reply:n", "n · İptal et") +
      button("reply:y", "Y · Onayla", "ex-primary") +
      "</div>"
    );
  const pre =
    (run.message
      ? '<div class="ex-warn" role="alert">' + escape(run.message) + "</div>"
      : "") +
    (run.solution
      ? '<div class="ex-info"><b>Örnek çözüm</b><br>' +
        escape(coach(t)) +
        "</div>"
      : "");
  let markup = "";
  if (t.kind === "pick") {
    if (t.copies)
      markup =
        '<div class="ex-actions">' +
        Object.keys(t.copies)
          .map((name, i) => button("read:" + i, "Aç · " + name))
          .join("") +
        "</div>" +
        (run.copy
          ? "<pre>" +
            escape(run.copy + "\n" + t.copies[run.copy]) +
            "</pre>" +
            button(
              "choose:" + t.choices.indexOf(run.copy),
              "Bu dosyayı seç",
              "ex-primary",
            )
          : "");
    else
      markup =
        '<div class="ex-pick">' +
        t.choices
          .map((choice, i) =>
            button("choose:" + i, choice, t.hash ? "ex-hash" : ""),
          )
          .join("") +
        "</div>";
  } else if (t.kind === "cmd") {
    markup =
      "<form><label><code>" +
      escape(t.prompt || "root@archiso ~ #") +
      '</code><input type="text" aria-label="Komut" name="answer" placeholder="Komutu buraya yaz" autocomplete="off" autocapitalize="off" autocorrect="off" maxlength="128" spellcheck="false" required></label><button class="ex-primary">Çalıştır ↵</button></form>';
  } else if (t.kind === "fields") {
    markup =
      "<form>" +
      t.fields
        .map(
          (f, i) =>
            "<label>" +
            escape(f.name) +
            '<select name="item" required><option value="">Seç…</option>' +
            f.choices
              .map((x) => "<option>" + escape(x) + "</option>")
              .join("") +
            "</select></label>",
        )
        .join("") +
      '<button class="ex-primary">Seçimleri denetle</button></form>';
  } else if (t.kind === "disks") {
    markup =
      "<form><fieldset><legend>İşaretli diskler silinecek</legend>" +
      t.diskList
        .map(
          ([a, b, c, d]) =>
            '<label><input type="checkbox" name="item" value="' +
            a +
            '" ' +
            (c !== "ATOLYE" ? "checked" : "") +
            "><span><b>" +
            a +
            " · " +
            b +
            "</b>" +
            c +
            " · " +
            d +
            "</span></label>",
        )
        .join("") +
      '</fieldset><button class="ex-danger">Seçili sanal hedefi onayla</button></form>';
  }
  return pre + markup + (!run.solution ? solutionLink() : "");
}
function examRun(run) {
  const list = missions(run),
    t = list[run.index],
    score = getScore(run);
  if (score.ended) {
    return (
      "<h1>" +
      profiles[id(run)][0] +
      " · " +
      score.sum +
      '/100</h1><p class="' +
      (score.passed ? "ex-ok" : "ex-warn") +
      '">' +
      (score.passed
        ? "Bu bilgisayarda bağımsız sınavı geçtin."
        : run.critical
          ? "Kritik hata. Disk işlemini durdurduk. " + escape(run.message)
          : run.assisted.length
            ? "Yardımla tamamladın. Bağımsız sonuç için yeni örnekle tekrar dene."
            : "Her bölümden puan alarak 85’e ulaşman gerekiyor.") +
      "</p>" +
      groups
        .map(
          ([label, max, tip], i) =>
            '<div class="ex-line"><b>' +
            label +
            " · " +
            run.points[i] +
            "/" +
            max +
            "</b>" +
            (run.points[i] < max ? "<p>" + tip + "</p>" : "") +
            "</div>",
        )
        .join("") +
      '<div class="ex-actions">' +
      button("retry", "Yeni örnekle tekrar dene") +
      button("home", "Sınavlara dön", "ex-primary") +
      "</div>"
    );
  }
  return (
    '<div class="ex-meta">' +
    profiles[id(run)][0] +
    " · " +
    (t.group < 2 ? "Kurulum" : "Ertesi gün") +
    " · " +
    (run.index + 1) +
    " / " +
    list.length +
    "<span>" +
    (run.assisted.length ? "Alıştırma" : score.sum + " puan") +
    '</span></div><progress aria-label="Tamamlanan görev" value="' +
    (run.index + Number(!!run.receipt)) +
    '" max="' +
    list.length +
    '"></progress><div class="ex-stage"><div><p class="ex-count">' +
    (t.group + 1) +
    " / 6 · " +
    groups[t.group][0] +
    "</p><h1>" +
    escape(t.title) +
    "</h1><p>" +
    escape(t.goal) +
    "</p><pre>" +
    escape(t.evidence) +
    "</pre></div><div>" +
    actionArea(run, t) +
    "</div></div>"
  );
}
export function mountExam(container, { state, save, exit, complete }) {
  state.runs ??= {};
  state.passed ??= {};
  function paint() {
    const run = state.runs[state.active];
    const current =
      state.page === "vm" ? "vm" : state.page === "run" && run ? "run" : "home";
    container.innerHTML =
      '<div class="exam"><div class="ex-top">' +
      button(
        current === "home" ? "exit" : "home",
        current === "home" ? "← Dersler" : "← Sınavlar",
      ) +
      '<b>Bağımsız prova</b></div><div class="ex-content">' +
      (current === "home"
        ? home(state)
        : current === "vm"
          ? vm(state)
          : examRun(run)) +
      "</div></div>";
    const root = container.querySelector(".exam"),
      heading = root.querySelector("h1"),
      q = (sel) => root.querySelector(sel);
    const task = current === "run" && missions(run)[run.index];
    function answer(v) {
      const input = q("input[type=text]");
      const selected = [...root.querySelectorAll("select")].map((s) => s.value);
      const disk = [...root.querySelectorAll("input[type=checkbox]")].map(
        (el) => el.checked,
      );
      advance(run, v);
      const passed = getScore(run);
      if (passed.passed) {
        const key = id(run);
        const first = !state.passed[key];
        state.passed[key] = Math.max(passed.sum, state.passed[key] || 0);
        if (first) {
          complete("exam-" + key);
          if (state.passed.laptop && state.passed.desktop)
            complete("exam-master");
        }
      }
      save();
      paint();
      if (run.message && !run.critical) {
        const edit = container.querySelector(".exam input[type=text]");
        if (input && edit) {
          edit.value = input.value;
          edit.focus({ preventScroll: true });
        }
        container
          .querySelectorAll(".exam select")
          .forEach((s, i) => (s.value = selected[i]));
        container
          .querySelectorAll(".exam input[type=checkbox]")
          .forEach((el, i) => (el.checked = disk[i]));
        container
          .querySelector(".ex-warn")
          ?.scrollIntoView({ block: "nearest" });
      }
    }
    root.onclick = (e) => {
      const b = e.target.closest("[data-ex]");
      if (!b || !root.isConnected) return;
      const [a, n] = b.dataset.ex.split(":");
      switch (a) {
        case "exit":
          return exit();
        case "home":
        case "vm":
          state.page = a;
          break;
        case "run":
          state.active = n;
          state.runs[n] ??= startRun(n);
          state.page = "run";
          break;
        case "help":
          reveal(run);
          break;
        case "retry":
          state.runs[id(run)] = startRun(id(run));
          break;
        case "choose":
          return answer(task.choices[+n]);
        case "read":
          run.copy = Object.keys(task.copies)[+n];
          run.message = "";
          break;
        case "reply":
          return answer(n);
        case "next":
          return answer();
      }
      save();
      paint();
      if (a === "read") container.querySelector(".exam .ex-primary")?.focus();
      if (a === "help")
        container
          .querySelector(".exam .ex-info")
          ?.scrollIntoView({ block: "nearest" });
    };
    root.onsubmit = (e) => {
      e.preventDefault();
      const fields = new FormData(e.target);
      answer(
        task.kind === "cmd" ? fields.get("answer") : fields.getAll("item"),
      );
    };
    root.onchange = (e) => {
      if (e.target.dataset.vm === undefined) return;
      state.vm ??= [];
      state.vm[Number(e.target.dataset.vm)] = e.target.checked;
      save();
      q("[data-count]").textContent = vmCount(state);
    };
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  paint();
}
