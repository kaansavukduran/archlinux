// One isolated exercise per profile. The terminal accepts only modeled actions.
// Filesystem writes, credentials and device operations are never sent to an OS.
const profiles = {
  start: [
    "Birlikte kur · ext4",
    "Boş diski ikiye ayır. Yeni sistemin nerede çalıştığını her adımda gör.",
  ],
  btrfs: [
    "İkinci düzen · Btrfs",
    "Aynı disk alanını paylaşan iki alt birimle kökü ve kişisel dosyaları ayır.",
  ],
  solo: [
    "Kendi başına kur",
    "Disk adları ve işlemci değişti. Komut önerileri kapalı. İstersen yeniden yardım alabilirsin.",
  ],
  rescue: [
    "Açılmayan sistemi kurtar",
    "Bir açılış kaydı eski diski arıyor. Dosyaları silmeden hatayı bul ve onar.",
  ],
};
const phaseNames = [
  "Diskleri tanı",
  "Bölümleri hazırla",
  "Dosyaları bağla",
  "Temel sistemi kur",
  "Sisteme gir",
  "Açılışı hazırla",
  "İç diskten aç",
];
const clean = (v) => String(v).trim().replace(/\s+/g, " ");
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const wrongUUID = "f9712727-811d-4098-a552-bbbd98923408";
const efiUUID = "A10F-74CA";
const user = "ada";
const entryFile = "/boot/loader/entries/arch.conf";
function machine(mode) {
  const btr = mode === "btrfs";
  const flipped = mode === "solo" || mode === "rescue";
  const disk = flipped ? "sda" : "nvme0n1",
    prefix = "/dev/" + disk + (flipped ? "" : "p");
  const cpu = flipped ? "amd" : "intel";
  const uuid = flipped
    ? "59ad9420-4bcc-445e-a7b1-28de60776302"
    : "b0277501-b465-4334-973e-106b815af70c";
  const type = btr ? "btrfs" : "ext4";
  const packages = [
    "base",
    "linux",
    "linux-firmware",
    cpu + "-ucode",
    "networkmanager",
    "sudo",
    "nano",
    ...(btr ? ["btrfs-progs"] : []),
  ];
  const efi = prefix + "1",
    root = prefix + "2";
  return {
    btr,
    flipped,
    disk,
    archive: flipped ? "nvme0n1" : "sda",
    cpu,
    uuid,
    type,
    packages,
    efi,
    root,
  };
}
export function newManual(mode = "start") {
  if (!Object.hasOwn(profiles, mode)) throw Error("Bilinmeyen prova");
  const repair = mode === "rescue";
  const d = machine(mode);
  return {
    mode,
    step: 0,
    help: mode === "solo" ? 0 : 2,
    assisted: mode !== "solo",
    context: repair ? "failed" : "live",
    gpt: repair,
    formatted: repair,
    mounts: [],
    packages: repair ? d.packages : [],
    fstab: repair ? 1 : 0,
    host: repair ? "atolye" : "",
    entry: repair ? wrongUUID : "",
    network: repair,
    user: repair,
    loader: repair,
    keys: repair,
    passwd: repair,
    sudo: repair,
    usb: !repair,
    log: [],
    chosen: [],
    tried: 0,
  };
}
function listing(s, d) {
  const a =
    d.archive +
    "   256G  Anı diski\n└─" +
    d.archive +
    (d.flipped ? "p" : "") +
    "1   ntfs   ETIKET: AILE";
  const b =
    d.disk +
    "   256G  Atölye " +
    (d.flipped ? "SATA" : "NVMe") +
    (s.gpt
      ? "\n├─" +
        d.efi.slice(5) +
        "   1G   " +
        (s.formatted ? "vfat  " + efiUUID : "EFI") +
        "\n└─" +
        d.root.slice(5) +
        "   255G " +
        (s.formatted ? d.type + "  " + d.uuid : "Linux")
      : "");
  return (
    "NAME      SIZE   MODEL\n" +
    (d.flipped ? b + "\n" + a : a + "\n" + b) +
    (s.usb ? "\nsdb   16G   Arch USB" : "")
  );
}
function table(d) {
  return (
    "UUID=" +
    d.uuid +
    " / " +
    d.type +
    (d.btr ? " subvol=/@ 0 0" : " defaults 0 1") +
    "\n" +
    (d.btr ? "UUID=" + d.uuid + " /home btrfs subvol=/@home 0 0\n" : "") +
    "UUID=" +
    efiUUID +
    " /boot vfat defaults 0 2"
  );
}
function entry(d, id) {
  return (
    "title   Arch Linux\nlinux   /vmlinuz-linux\ninitrd  /initramfs-linux.img\noptions root=UUID=" +
    id +
    (d.btr ? " rootflags=subvol=@" : "") +
    " rw"
  );
}
function mounts(s, d) {
  const live = s.context === "live";
  return (
    s.mounts
      .map((path) => {
        const label = path === "/boot" ? d.efi : d.root;
        const subvol =
          d.btr && path !== "/boot"
            ? "[/@" + (path === "/home" ? "home" : "") + "]"
            : "";
        return (
          (live ? "/mnt" + (path === "/" ? "" : path) : path) +
          "   " +
          label +
          subvol +
          "   " +
          (path === "/boot" ? "vfat" : d.type)
        );
      })
      .join("\n") || "Bu provada henüz hedef bağlanmadı."
  );
}
function prompt(s) {
  return (
    {
      live: "root@archiso ~ #",
      target: "[root@archiso /]#",
      installed: "[ada@atolye ~]$",
    }[s.context] || ""
  );
}
function inspect(s, d, line) {
  if (
    line === "lsblk" ||
    line === "lsblk -f" ||
    line === "lsblk -o NAME,SIZE,MODEL"
  )
    return listing(s, d);
  if (
    line === "findmnt" ||
    (line === "findmnt -R /mnt" && s.context === "live")
  )
    return mounts(s, d);
  if (line === "whoami") return s.context === "installed" ? user : "root";
  if (line === "pwd")
    return { live: "/root", target: "/", installed: "/home/ada" }[s.context];
  if (line === "cat /sys/firmware/efi/fw_platform_size") return "64";
  if (line === "lscpu")
    return (
      "Architecture: x86_64\nVendor ID: " +
      (d.cpu === "amd" ? "AuthenticAMD" : "GenuineIntel")
    );
  if (line === "timedatectl" && s.context === "live")
    return "System clock synchronized: yes\nNTP service: active";
  if (line === "ping -c 3 archlinux.org" && s.context === "live")
    return "3 packets transmitted, 3 received, 0% packet loss";
  if (line === "cat /etc/os-release") return 'NAME="Arch Linux"\nID=arch';
  if (line === "hostname")
    return s.context === "installed" ? s.host : "archiso";
  if (line === "cat /etc/hostname" && s.context !== "live")
    return s.host || "cat: /etc/hostname: No such file or directory";
  if (line === "cat /etc/fstab" && s.context === "live")
    return "Canlı USB’nin tablosu. Hedefi /mnt/etc/fstab altında ara.";
  if (
    line === "cat " + (s.context === "live" ? "/mnt" : "") + "/etc/fstab" &&
    (s.context !== "live" || s.mounts.includes("/"))
  )
    return (
      Array(s.fstab).fill(table(d)).join("\n") || "Henüz bağlama kaydı yok."
    );
  if (
    line === "cat " + (s.context === "live" ? "/mnt" : "") + entryFile &&
    s.mounts.includes("/boot")
  )
    return s.entry ? entry(d, s.entry) : "Açılış kaydı henüz yok.";
  if (line === "ls /boot" && s.context !== "live")
    return (
      "vmlinuz-linux  initramfs-linux.img" + (s.loader ? "  EFI  loader" : "")
    );
  if (line === "systemctl is-enabled NetworkManager" && s.context !== "live")
    return s.network ? "enabled" : "disabled";
  if (
    line === "cat /home/ada/deneme.txt" &&
    s.context === "installed" &&
    s.mode === "rescue"
  )
    return "Kurulumdan önceki notum duruyor.";
  return null;
}
// Lessons are rebuilt from the current virtual machine, including its mount map.
export function manualTasks(s) {
  const d = machine(s.mode),
    repair = s.mode === "rescue",
    tasks = [];
  let phase = 0;
  const cmd = (id, title, why, sample, after, tip, aliases = []) =>
    tasks.push({ id, title, why, sample, after, tip, phase, aliases });
  const choice = (id, title, why, choices, after, tip) =>
    tasks.push({ id, title, why, choices, after, tip, phase });
  const edit = (id, title, why, file, line, apply, tip) => {
    cmd(
      id + "Open",
      title,
      why,
      "nano " + file,
      () => file + " açıldı. Bu derste yalnız ilgili satırı düzenleyeceğiz.",
      tip,
    );
    tasks.push({ id, title, why, file, line, after: apply, tip, phase });
  };
  if (repair) {
    choice(
      "usb",
      "Açılış neden durdu?",
      "Diskteki sistem kök bölümünü bulamıyor. İlk iş, dosyaları değiştirmeden onları dışarıdan incelemek.",
      [
        [
          "again",
          "Kurulumu sil baştan yap",
          "Yeniden kurmak verileri silebilir. Önce bir kurulum belleğiyle ayrı bir sistem aç.",
        ],
        ["usb", "USB tak → UEFI → Arch Linux install medium"],
      ],
      () => {
        s.context = "live";
        s.usb = true;
        return "root@archiso • USB’den çalışıyorsun. İç diskteki aygıtlar henüz bağlı değil.";
      },
      "USB’deki Linux, iç diskin açılmasını gerektirmez.",
    );
  }
  cmd(
    "inventory",
    "Hangi disk hangisi?",
    repair
      ? "Bağlı aygıtları, bölümleri ve dosya sistemi kimliklerini listele. UUID, disk harfi değişse de bölümü yeniden bulmamızı sağlar."
      : "Kablolu ağ ve saat hazır. Bu örnekte 64 bit UEFI bilgisayara Arch kuracağız. Diskleri, bölümleri ve üzerlerindeki dosya sistemlerini listele. Aynı kapasitede iki disk var.",
    "lsblk -f",
    () => listing(s, d),
    "lsblk diskleri listeler. -f dosya sistemi bilgilerini ekler. Burada okunabilirlik için bazı sütunları birlikte gösteriyoruz.",
    ["lsblk", "lsblk -o NAME,SIZE,MODEL"],
  );
  if (!repair) {
    choice(
      "pause",
      "256 GB yazması yeterli mi?",
      "Yeni bilgisayarda iki eşit boyutlu disk buldun. İsimler açılıştan açılışa değişebilir. Disk üzerinde bölüm görünmemesi de silme izni vermez.",
      [
        [
          "first",
          "İlk 256 GB diske yaz",
          "Başka bir açılışta ilk sırada fotoğraflar bulunabilir. Kayda ve yedeğe bak.",
        ],
        ["wait", "Dur. Envanteri ve ayrı yedekteki dosyayı aç"],
        [
          "blank",
          "Bölümsüz olana hemen yaz",
          "Görünmeyen bilgi de değerli olabilir. Önce donanım kaydını doğrula.",
        ],
      ],
      () => {
        s.safe = true;
        return (
          "Yedek disk → AILE → tatil.txt\n“Vapurla Kadıköy’e gittik.” ✓ Kopya açıldı.\nEnvanterde silinmesine izin verilen tek aygıt Atölye " +
          (d.flipped ? "SATA" : "NVMe") +
          ". Anı diski korunacak."
        );
      },
      "Belirsiz bir diske yazmamak doğru bir karardır.",
    );
  }
  const rows = [
    [
      d.archive,
      "/dev/" + d.archive + " · Anı diski",
      "Bu disk AILE etiketli veriyi taşıyor. Ona dokunmadan Atölye modelini seç.",
    ],
    [
      "sdb",
      "/dev/sdb · Arch USB",
      "Şu an çalıştığın kurulum belleği bu. İç diski arıyorsun.",
    ],
    [d.disk, "/dev/" + d.disk + " · Atölye " + (d.flipped ? "SATA" : "NVMe")],
  ];
  choice(
    "disk",
    repair ? "Kurulu sistemi bul" : "Hedefi kayıtla eşleştir",
    repair
      ? "Atölye SATA diskinde eski kurulum var. EFI ve Linux bölümlerini koruyarak doğru diski incele."
      : "Kayıtta izin verilen modeli ve aygıt adını eşleştir. Bu seçim yalnızca sanal çalışma alanını belirler.",
    d.flipped ? rows.reverse() : rows,
    () => {
      s.target = d.disk;
      return "/dev/" + d.disk + " seçildi. Henüz hiçbir dosya değişmedi.";
    },
    "Aygıt adı /dev/ ile başlar. Modeli envanterdeki kayıtla karşılaştır.",
  );
  if (!repair) {
    phase = 1;
    choice(
      "gpt",
      "İki alanın görevini belirle",
      "GPT diskteki bölümlerin sınırlarını tutan tablodur. UEFI, EFI sistem bölümünden açılır. Kalan alan yeni Linux sisteminin kökü olacak. Bu diskteki tüm işlemler çizim üzerinde yapılır.",
      [
        [
          "single",
          "Tek bölüm · tamamı " + d.type,
          "Bu düzende UEFI’nin okuyabileceği ayrı bir EFI sistem bölümü gerekiyor.",
        ],
        ["split", "GPT · 1 GiB EFI + kalan alan Linux"],
        [
          "bios",
          "Eski BIOS düzeni",
          "Sanal makinemizi UEFI ile açtık. Bu yol EFI sistem bölümünü kullanıyor.",
        ],
      ],
      () => {
        s.gpt = true;
        return "Sanal bölüm tablosu oluşturuldu.\n" + listing(s, d);
      },
      "EFI bölümünü burada 1 GiB ayırıyoruz. Boyutlar çizimde yuvarlandı.",
    );
    choice(
      "format",
      "Bölümlere dosya düzeni ver",
      "Dosya sistemi, verinin diskte nasıl saklandığını belirler. Biçimlendirme eski veriyi silebilir. Bu işlem yalnız yeni oluşturduğumuz sanal bölümlerde yapılır.",
      [
        [
          "root",
          "EFI için " + d.type + ", Linux için FAT32",
          "UEFI’nin okuyabilmesi için bu provada yeni EFI bölümüne FAT32 gerekli.",
        ],
        ["correct", d.efi + " → FAT32 · " + d.root + " → " + d.type],
        [
          "all",
          "Aynı bilgisayardaki tüm bölümleri biçimlendir",
          "Veri kaybı riski. Yalnız seçtiğin boş hedefteki yeni bölümleri kullan.",
        ],
      ],
      () => {
        s.formatted = true;
        return (
          "FAT32 → " +
          efiUUID +
          "\n" +
          d.type +
          " → " +
          d.uuid +
          "\nVar olan EFI bölümlerini başka bir kurulumda biçimlendirme."
        );
      },
      "UEFI için FAT32, kök için " +
        d.type +
        ". Var olan bir bölümü biçimlendirmek bu provanın dışındadır.",
    );
  }
  phase = 2;
  if (d.btr) {
    cmd(
      "top",
      "Üst düzeyi aç",
      "Btrfs tek bir alanda ayrı klasör ağaçları oluşturabilir. Bunlara alt birim denir. İlk iş dosya sisteminin tamamına /mnt üzerinden erişmek.",
      "mount " + d.root + " /mnt",
      () => {
        s.top = true;
        return "Btrfs üst düzeyi /mnt altında.";
      },
      "Henüz alt birimleri oluşturmadığın için bağlama seçeneği gerekmiyor.",
    );
    for (const sub of ["@", "@home"])
      cmd(
        "create" + sub,
        sub + " alt birimini oluştur",
        sub === "@"
          ? "@ sistem dosyaları için ayrılacak. Bu isim gelenektir."
          : "@home kişisel dosyalar için. Alt birimler kapasiteyi paylaşır. Ayrı diske yedek almanın yerini tutmaz.",
        "btrfs subvolume create /mnt/" + sub,
        () => {
          s[sub] = true;
          return "Create subvolume /mnt/" + sub;
        },
        "btrfs subvolume create ile bir alt birim açılır.",
      );
    cmd(
      "detach",
      "Üst düzeyi ayır",
      "Alt birimler hazır. Şimdi sadece @ bölümünü kök olarak bağlayacağız. Önce geçici bağlantıyı ayır.",
      "umount /mnt",
      () => {
        s.top = false;
        return "Alt birimler diskte duruyor.";
      },
      "umount, bağlantıyı kaldırır. Veriyi silmez.",
    );
  }
  cmd(
    "root",
    "Sistemin kökünü bağla",
    repair
      ? "Yeni bölüm oluşturma veya biçimlendirme. Mevcut Linux kökünü /mnt üzerinden aç."
      : "Bölüme bir klasörden erişmeye bağlamak denir. Hedef sistemin en üst klasörü / olacak. USB’de çalışırken onu /mnt altından göreceğiz.",
    "mount " + (d.btr ? "-o subvol=@ " : "") + d.root + " /mnt",
    () => {
      s.mounts.push("/");
      return mounts(s, d);
    },
    "mount önce aygıtı, sonra adresi alır." +
      (d.btr
        ? " -o subvol=@ ile yalnız @ alt birimini seç."
        : " EFI en son bağlanır."),
  );
  if (d.btr)
    cmd(
      "home",
      "Kişisel alanı bağla",
      "Kullanıcı dosyaları ayrı alt birime yazılsın. Yeni Linux bunu /home olarak görecek.",
      "mount --mkdir -o subvol=@home " + d.root + " /mnt/home",
      () => {
        s.mounts.push("/home");
        return mounts(s, d);
      },
      "--mkdir hedef klasörü gerekiyorsa oluşturur.",
    );
  cmd(
    "efi",
    "Açılış bölümünü bağla",
    "UEFI’nin okuyacağı dosyaları /boot altında tutacağız. USB’den bu adres /mnt/boot olur. Bağlama sırası önemli.",
    "mount --mkdir " + d.efi + " /mnt/boot",
    () => {
      s.mounts.push("/boot");
      return mounts(s, d);
    },
    "--mkdir hedef klasörü yoksa oluşturur. Önce küçük FAT32 bölümünün aygıt adını yaz.",
    repair ? ["mount " + d.efi + " /mnt/boot"] : [],
  );
  cmd(
    "checkmount",
    "Bağladığın yerleri kontrol et",
    "Hangi bölüm hangi klasörde? Kök ve açılış alanını birlikte gör.",
    "findmnt -R /mnt",
    () => mounts(s, d),
    "findmnt bağlantıları listeler. -R alt bağlantıları da inceler.",
    ["findmnt", "lsblk -f"],
  );
  if (!repair) {
    phase = 3;
    cmd(
      "cpu",
      "İşlemcinin üreticisini bul",
      "Mikro kod, işlemcinin çalışma biçimini düzelten küçük güncellemelerdir. Bu örnek fiziksel bilgisayarı temsil eder. Gerçek sanal makinede bunu genelde ana sistem yönetir.",
      "lscpu",
      () => inspect(s, d, "lscpu"),
      "Vendor ID satırında Intel veya AMD’yi ara.",
    );
    cmd(
      "packages",
      "Temel sistemi yerleştir",
      "pacstrap, USB’de çalışırken hedef klasöre paket kurar. base, linux, linux-firmware, uygun mikro kod, NetworkManager, sudo ve nano gerekli." +
        (d.btr ? " Btrfs araçlarını ekle." : "") +
        " Bu tur grafik masaüstü kurmuyoruz.",
      "pacstrap -K /mnt " + d.packages.join(" "),
      () => {
        s.packages = [...d.packages];
        return (
          "İndirme ve kurulum özeti • örnek\n" +
          s.packages.join(" · ") +
          "\n/boot altında çekirdek ve başlangıç görüntüsü hazır."
        );
      },
      "-K hedefte yeni bir paket anahtarlığı hazırlar. Mikro kod paketi işlemci markasına göre intel-ucode veya amd-ucode olur.",
    );
    cmd(
      "pkgread",
      "Kurulumu sorgula",
      "Komutun bitmesi tek başına yeterli mi? Hedefteki Linux ve ağ paketlerini sorgula.",
      "pacman --root /mnt -Q linux networkmanager",
      () =>
        s.packages.includes("networkmanager")
          ? "linux 7.3.6.arch1-2\nnetworkmanager 1.x (örnek)"
          : "Paket eksik.",
      "--root /mnt hedefteki veritabanına bakar. -Q kurulu paketi sorgular.",
      [
        "pacman -r /mnt -Q linux networkmanager",
        "arch-chroot /mnt pacman -Q linux networkmanager",
      ],
    );
    cmd(
      "fstab",
      "Bağlantı listesini kaydet",
      "/etc/fstab açılışta hangi bölümün nereye bağlanacağını belirtir. Şu anki haritayı kalıcı UUID kimlikleri ile boş hedef dosyasına ekle.",
      "genfstab -U /mnt >> /mnt/etc/fstab",
      () => {
        s.fstab = 1;
        return table(d);
      },
      ">> dosyaya ekler. Aynı komutu ikinci kez çalıştırmak kayıtları çoğaltır.",
    );
  }
  cmd(
    "readtab",
    "Bağlantı dosyasını oku",
    "Kök ve EFI kimliklerini disk haritasıyla karşılaştır. Beklenmeyen tekrarları ara.",
    "cat /mnt/etc/fstab",
    () => Array(s.fstab).fill(table(d)).join("\n"),
    "cat dosyanın içeriğini gösterir. USB’den hedefe giden yolu kullan.",
  );
  choice(
    "review",
    "Tabloda hangi noktaya dikkat ettin?",
    d.btr
      ? "@ ile @home aynı dosya sisteminin iki alt birimidir. Aynı UUID, farklı bağlantı yollarında kullanılabilir."
      : "Aynı hedef klasör için tekrarlanan satırları ara. UUID’nin başını ve sonunu kontrol et.",
    [
      [
        "duplicates",
        "Bağlama noktaları yinelenmiş. Fazla kopyayı sanal düzenleyicide kaldır.",
        s.fstab === 1
          ? "Her hedef burada yalnız bir kez geçiyor. / ile /boot farklı yerler."
          : null,
      ],
      [
        "valid",
        "Kök ve açılış için gerekli kayıtlar tek tek duruyor.",
        s.fstab > 1
          ? "Listeye iki kez ekleme yapıldı. Aynı hedefleri tekrarlayan satırları temizle."
          : null,
      ],
    ],
    () => {
      s.fstab = 1;
      return table(d);
    },
    "İki /boot satırı varsa fazla kopyayı çıkarmalısın.",
  );
  phase = 4;
  cmd(
    "chroot",
    "Hedefin içine geç",
    "Şu ana kadar her yolu /mnt ile başlattın. Şimdi komutların / işaretiyle iç diski göreceği bir kabuk aç. Çekirdek hâlâ USB’den çalışıyor.",
    "arch-chroot /mnt",
    () => {
      s.context = "target";
      return "Yeni kabukta /, eski /mnt konumunu gösteriyor.";
    },
    "arch-chroot ile hedef dizine geç.",
  );
  cmd(
    "where",
    "Doğru sistemde misin?",
    "Bir önceki bağlantı tablona bu kez /mnt eklemeden ulaş. Aynı UUID’leri görmelisin.",
    "cat /etc/fstab",
    () => table(d),
    "İstem hâlâ archiso yazabilir. Başka bir makine başlatmadık.",
  );
  if (!repair) {
    cmd(
      "timezone",
      "Yerel saat dilimini seç",
      "Saat kaynağı ile yerel gösterim farklıdır. İstanbul saat dilimi dosyasını /etc/localtime adıyla gösteren sembolik bir bağlantı kur.",
      "ln -sf /usr/share/zoneinfo/Europe/Istanbul /etc/localtime",
      () => {
        s.zone = true;
        return "Yerel saat dilimi → Europe/Istanbul";
      },
      "ln -s bağlantı oluşturur. -f bu örnekte hedefteki eski bağlantının yerini alır.",
    );
    cmd(
      "clock",
      "Saati donanımla eşleştir",
      "Canlı sistemin saati eşitlenmişti. Şimdi onu bilgisayarın kendi saatine yazıp /etc/adjtime ayarını oluştur.",
      "hwclock --systohc",
      () => {
        s.clock = true;
        return "/etc/adjtime hazır.";
      },
      "Bu işlem hedefe internet üzerinden saat eşitleme hizmeti kurmaz.",
    );
    edit(
      "language",
      "Türkçe dil tanımını aç",
      "/etc/locale.gen içindeki Türkçe UTF-8 tanımının başından # işaretini kaldır. Bu dosyada # ile başlayan satırlar yok sayılır.",
      "/etc/locale.gen",
      "tr_TR.UTF-8 UTF-8",
      () => {
        s.language = true;
        return "Türkçe dil tanımı etkin.";
      },
      "Türkçe karakterler için UTF-8 kullan. Düzenleyicide bu derse ait tek satır gösterilir.",
    );
    cmd(
      "generate",
      "Dil dosyalarını üret",
      "İşaretlediğin Türkçe tanımından kullanılabilir dil dosyaları oluştur.",
      "locale-gen",
      () => {
        s.generated = true;
        return "tr_TR.UTF-8... done";
      },
      "locale-gen etkin tanımları okur.",
    );
    edit(
      "lang",
      "Varsayılan dili ayarla",
      "LANG ile yeni sistemin Türkçe dil ve tarih düzenini seç.",
      "/etc/locale.conf",
      "LANG=tr_TR.UTF-8",
      () => {
        s.lang = true;
        return "LANG=tr_TR.UTF-8";
      },
      "LANG, eşittir işareti ve az önce oluşturduğun dil adı.",
    );
    edit(
      "keys",
      "Konsol tuş düzenini kaydet",
      "USB’deki geçici ayar iç diske kendiliğinden geçmez. Türkçe Q için KEYMAP değerini trq yap.",
      "/etc/vconsole.conf",
      "KEYMAP=trq",
      () => {
        s.keys = true;
        return "Metin konsolu → Türkçe Q";
      },
      "KEYMAP harflerinin tamamı büyük.",
    );
    edit(
      "host",
      "Bilgisayara bir ad ver",
      "Bu alıştırmada bilgisayara atolye adını ver. Günlük giriş yapacak kişinin adı farklı olacak.",
      "/etc/hostname",
      "atolye",
      () => {
        s.host = "atolye";
        return "Sonraki açılışta bilgisayar adı → atolye";
      },
      "Dosyaya tek satır halinde küçük harflerle gir.",
    );
    cmd(
      "account",
      "Günlük hesap oluştur",
      "Her işi yönetici olarak yapmak riskli. ada için bir ev klasörü oluştur ve bu hesabı wheel yönetici grubuna ekle.",
      "useradd -m -G wheel ada",
      () => {
        s.user = true;
        return "/home/ada oluşturuldu.\nwheel grubunu sudo için ayrıca yetkilendirmelisin.";
      },
      "-m ev klasörü oluşturur, -G ek grubu belirtir.",
      ["useradd -mG wheel ada", "useradd -G wheel -m ada"],
    );
    cmd(
      "passwd",
      "Deneme hesabını etkinleştir",
      "passwd bir hesabın parolasını ayarlar. Gerçek terminalde giriş karakterleri görünmez ve iki kez istenir. Burada deneme değerleri otomatik girilir. Kendi parolanı yazma.",
      "passwd ada",
      () => {
        s.passwd = true;
        return "New password: \nRetype new password: \npasswd: password updated successfully\nÖrnek parola kullanıldı.";
      },
      "Yalnızca komut ve hesap adını gir.",
    );
    cmd(
      "visudo",
      "Yönetici iznini denetle",
      "wheel üyelerine gerektiğinde sudo kullanma izni vereceğiz. visudo kaydederken yazım hatalarını denetler. nano düzenleyicisini kullan.",
      "EDITOR=nano visudo",
      () => "/etc/sudoers • ilgili satırlar",
      "Düzenleyiciyi yalnız bu komut için EDITOR ile seç.",
    );
    choice(
      "sudo",
      "Yalnız gereken yetkiyi ver",
      "Bu makinede root ile doğrudan giriş açmıyoruz. Günlük hesabımızın gerektiğinde kendi parolasını doğrulayarak yönetici olabilmesi gerekir.",
      [
        [
          "comment",
          "# %wheel ALL=(ALL:ALL) ALL",
          "Başında # olan satır çalışmaz. Bu durumda grup yetkisiz kalır.",
        ],
        ["wheel", "%wheel ALL=(ALL:ALL) ALL"],
        [
          "every",
          "Her kullanıcıya parolasız yetki ver",
          "Bütün kullanıcılara sınırsız izin vermek gerekmez. Yalnız wheel grubunu yetkilendir.",
        ],
      ],
      () => {
        s.sudo = true;
        return "visudo • yazım kontrolü başarılı. ada bu grupta.";
      },
      "Yüzde işareti grup adını belirtir. Baştaki yorum işaretini kaldır.",
    );
    cmd(
      "network",
      "Açılışta ağa bağlan",
      "Ağ paketi kurulu. Yeni sistem açıldığında NetworkManager hizmeti de başlasın. Şu an chroot içindeyiz.",
      "systemctl enable NetworkManager",
      () => {
        s.network = true;
        return "NetworkManager.service → enabled\nİlk açılış için kaydedildi.";
      },
      "enable sonraki açılışlar içindir. start çalışan bir sistemde hemen başlatır.",
      ["systemctl enable NetworkManager.service"],
    );
  }
  phase = 5;
  if (!repair) {
    cmd(
      "initrd",
      "Başlangıç görüntüsünü yenile",
      "initramfs, asıl sisteme ulaşılana kadar gerekli ilk dosyaları içerir. Çekirdek kurulurken oluşturuldu. Konsol düzeni değiştiği için yenile.",
      "mkinitcpio -P",
      () => {
        s.initrd = true;
        return "Image generation successful\n/boot/initramfs-linux.img";
      },
      "-P kurulu çekirdek önayarlarını işler.",
    );
    cmd(
      "loader",
      "UEFI’ye açılış programını yerleştir",
      "Systemd-boot, UEFI’nin okuyacağı küçük bir programdır. Bu örnekte EFI bölümü /boot altında bağlı.",
      "bootctl install",
      () => {
        s.loader = true;
        return "/boot/EFI/systemd/\nLinux Boot Manager";
      },
      "bootctl install, systemd-boot dosyalarını yerleştirir. Hangi Linux’un açılacağını ayrıca belirleyeceksin.",
      ["bootctl --esp-path=/boot install"],
    );
  } else {
    cmd(
      "diagnose",
      "Açılış kaydını incele",
      "Kök tanımı fstab içinde doğru olabilir. Fakat çekirdek o dosyaya erişmeden önce de kökü bulmak zorunda. Açılış satırını oku.",
      "cat " + entryFile,
      () => entry(d, s.entry),
      "Kök için root=UUID= yazan satırı, /etc/fstab içindeki / satırıyla karşılaştır.",
    );
  }
  cmd(
    "bootfile",
    repair ? "Hatalı kaydı aç" : "Linux açılış kaydı oluştur",
    "Bu örnek systemd-boot ile ayrı çekirdek ve initramfs dosyaları kullanır. Açılış kaydını nano düzenleyicisinde aç.",
    "nano " + entryFile,
    () => entry(d, s.entry || "…"),
    "Bu turda giriş dosyası /boot/loader/entries/arch.conf.",
  );
  choice(
    "fix",
    "Kök bölümünü eşleştir",
    "root=UUID= alanına hangi bölümün kimliğini yazacaksın? UUID, ad değişse bile doğru bölümü bulmaya yarar.",
    [
      [
        "efiUUID",
        efiUUID,
        "Bu FAT32 açılış bölümüdür. İçinde Linux’un kök klasörleri bulunmaz.",
      ],
      ["right", d.uuid],
      [
        "old",
        wrongUUID,
        "Bu kimlik bağlı disklerin hiçbirinde yok. Disk haritasındaki Linux bölümüne bak.",
      ],
    ],
    () => {
      s.entry = d.uuid;
      return entry(d, s.entry);
    },
    "Kök satırında / yazar. /boot ile karıştırma.",
  );
  cmd(
    "check",
    "Kaydedilen ayarı oku",
    "Kök kimliğini, vmlinuz-linux çekirdeğini ve initramfs yolunu denetle.",
    "cat " + entryFile,
    () => entry(d, s.entry),
    "cat ve biraz önce düzenlediğin dosya yolu.",
  );
  phase = 6;
  cmd(
    "exit",
    "USB kabuğuna dön",
    "Hedefteki komut satırı işini bitirdi. Hâlâ onun içindeyken dosya sistemini ayıramazsın.",
    "exit",
    () => {
      s.context = "live";
      return "Canlı sisteme döndün. Hedef /mnt altında.";
    },
    "exit açık kabuğu kapatır.",
  );
  cmd(
    "umount",
    "Bölümleri güvenle ayır",
    "Önce alt bağlantılar sonra kök ayrılmalı. Bağlantıları tek komutta kaldır.",
    "umount -R /mnt",
    () => {
      s.mounts = [];
      return "Hedef bağlantıları ayrıldı. Dosyalar diskte kaldı.";
    },
    "-R, /mnt içindeki alt bağlantıları da kapsar.",
  );
  cmd(
    "reboot",
    "Bilgisayarı yeniden başlat",
    "USB çıkarılınca bu kez kendi diskin çalışacak.",
    "reboot",
    () => {
      s.context = "firmware";
      return "UEFI · Boot Menu";
    },
    "Restart işleminin terminal komutu reboot.",
    ["systemctl reboot"],
  );
  choice(
    "boot",
    "Hangi aygıttan başlasın?",
    "USB ile bir kez daha açılırsan kurulum ortamına dönersin. Az önce hazırladığın sistemi başlat.",
    [
      [
        "usb",
        "UEFI · Arch USB",
        "Kurulum ortamını tekrar açmış olursun. Linux Boot Manager girişini seç.",
      ],
      ["ssd", "USB’yi çıkar → Linux Boot Manager"],
    ],
    () => {
      s.usb = false;
      s.context = "login";
      s.mounts = ["/", ...(d.btr ? ["/home"] : []), "/boot"];
      return "Arch Linux · tty1\n" + s.host + " login:";
    },
    "UEFI’nin kaydettiği iç disk girişini kullan.",
  );
  choice(
    "login",
    "Hangi hesapla çalışacaksın?",
    "Bir masaüstü kurmadık. Bu yüzden grafik giriş yerine metin ekranı açıldı. Örnek parola otomatik doldurulur.",
    [
      [
        "root",
        "root",
        "Bu düzende doğrudan root girişi ayarlamadın. Günlük hesabını seç.",
      ],
      ["ada", "ada · Örnek parolayla gir"],
    ],
    () => {
      s.context = "installed";
      return "ada@atolye • İç diskten açıldı.";
    },
    "Kişisel ev klasörü olan hesap.",
  );
  cmd(
    "verify",
    "Kurulu sistemin kökünü doğrula",
    "Mevcut bağlantıları listele. USB’de /mnt olan yerin artık / olduğunu gör.",
    "findmnt",
    () => mounts(s, d),
    "findmnt bağlama noktalarını verir. Burada yalnız dersle ilgili satırlar gösterilir.",
    ["findmnt -R /"],
  );
  if (repair)
    cmd(
      "restore",
      "Belgeni kontrol et",
      "Eski dosyaların korunduğunu denetle. Ev klasöründeki deneme.txt dosyasını oku.",
      "cat deneme.txt",
      () => inspect(s, d, "cat /home/ada/deneme.txt"),
      "cat ile dosya adını kullan.",
      ["cat /home/ada/deneme.txt", "cat ~/deneme.txt"],
    );
  else
    cmd(
      "service",
      "Ağ hizmetini doğrula",
      "Sadece açılış için ayarladığın hizmet, şimdi gerçekten çalışıyor mu?",
      "systemctl is-active NetworkManager",
      () =>
        s.network
          ? "active\nHizmet çalışıyor. İnternet erişimi ayrı bir kontroldür."
          : "inactive",
      "is-active anlık durumu gösterir.",
      ["systemctl is-active NetworkManager.service"],
    );
  return tasks;
}

function accepts(task, text, d) {
  if (task.sample === text || task.aliases?.includes(text)) return true;
  if (task.id === "packages") {
    const all = text.split(" ");
    return (
      all.slice(0, 3).join(" ") === "pacstrap -K /mnt" &&
      all.length === 3 + d.packages.length &&
      d.packages.every((p) => all.includes(p))
    );
  }
  return false;
}
export function manualAct(s, value) {
  const tasks = manualTasks(s),
    task = tasks[s.step],
    d = machine(s.mode),
    text = clean(value);
  if (!task) return { error: "Bu prova tamamlandı." };
  if (!text) return { error: "Önce satıra bir değer gir." };
  const problem = (error) => {
    s.tried++;
    return { error };
  };
  let name = task.title;
  if (task.choices) {
    const result = task.choices.find(([id]) => id === text);
    if (!result || result[2])
      return problem(result?.[2] || "Ekranda bir işlem seç.");
    name = result[1];
  } else if (task.file) {
    if (text !== task.line)
      return problem(
        "Bu satır henüz beklediğimiz ayarı vermiyor. Büyük ve küçük harflere, # işaretine ve boşluklara dikkat et.",
      );
    name = task.file;
  } else if (!accepts(task, text, d)) {
    if (
      !s.mode.startsWith("rescue") &&
      s.context === "live" &&
      s.fstab &&
      s.mounts.length &&
      text === "genfstab -U /mnt >> /mnt/etc/fstab" &&
      s.step <= tasks.findIndex((t) => t.id === "chroot")
    ) {
      s.fstab = 2;
      s.step = tasks.findIndex((t) => t.id === "readtab");
      return problem(
        ">> var olan dosyaya ekler. Tabloya ikinci bir kopya ekledin. Dosyayı açıp fazladan satırları düzelt.",
      );
    }
    const output = inspect(s, d, text);
    if (output !== null) return { output, read: true };
    if (text.startsWith("mount ") && task.id === "root" && text.includes(d.efi))
      return problem(
        "Önce Linux kökünü /mnt altına bağla. Açılış bölümü /mnt/boot altına gelecek.",
      );
    if (text.startsWith("pacstrap "))
      return problem(
        "Hedef dizini, işlemciye uygun mikro kodu ve paket listesini kontrol et. Paketleri boşlukla ayır.",
      );
    if (text.startsWith("systemctl start"))
      return problem(
        "chroot içinde çalışan sistemin hizmetleri başlatılmaz. Sonraki açılışı ayarlamak için enable kullan.",
      );
    if (text.startsWith("passwd "))
      return problem(
        "Gerçek parola girme. Bu alanda sadece örnek hesap adıyla ilgili komutu çalıştırıyoruz.",
      );
    return problem(
      "Bu prova şu anda bu komutu işlemiyor. Görevin amacını ve bulunduğun ortamı kontrol et. İstersen ipucu aç.",
    );
  } else name = prompt(s) + " " + task.sample;
  if (
    task.id === "boot" &&
    (!s.loader || s.entry !== d.uuid || s.fstab !== 1 || s.mounts.length)
  )
    return problem(
      "Disk hazır değil. Bağlantı tablosu ve açılış kaydı tutarlı olmalı.",
    );
  const output = task.after();
  s.log = [...s.log, { name, output }].slice(-6);
  s.step++;
  s.help = s.mode === "solo" ? 0 : 2;
  return { output, done: s.step === tasks.length };
}

function button(action, label, cls = "") {
  return (
    '<button type="button" class="' +
    cls +
    '" data-manual="' +
    action +
    '">' +
    esc(label) +
    "</button>"
  );
}
function diskMap(s, d) {
  const addr = (p) =>
    s.mounts.includes(p)
      ? s.context === "live"
        ? "/mnt" + (p === "/" ? "" : p)
        : p
      : "Bağlı değil";
  return (
    '<div class="mm-map"><strong>Atölye ' +
    (d.flipped ? "SATA" : "NVMe") +
    " · /dev/" +
    d.disk +
    "</strong>" +
    (s.gpt
      ? '<div class="mm-volume"><div>EFI · 1 GiB<br>' +
        d.efi +
        "<br>" +
        (s.formatted ? "FAT32" : "Biçimsiz") +
        "<br>" +
        addr("/boot") +
        "</div><div>Linux · 255 GiB<br>" +
        d.root +
        "<br>" +
        (s.formatted ? d.type : "Biçimsiz") +
        "<br>" +
        (s.top ? "/mnt · Üst düzey" : addr("/")) +
        (d.btr && s["@home"] ? "<br>@home → " + addr("/home") : "") +
        "</div></div>"
      : '<div class="mm-empty">256 GiB · Bölüm yok</div>') +
    (s.formatted
      ? "<small>EFI · " + efiUUID + "<br>Linux · " + d.uuid + "</small>"
      : "") +
    "<small>/dev/" +
    d.archive +
    " · AILE · Korunuyor</small></div>"
  );
}
function modeCard(s) {
  const current = manualTasks(s)[s.step];
  return button(
    s.mode,
    profiles[s.mode][0] + (current ? " → " + current.title : " ✓"),
    "mm-card",
  );
}
export function mountManual(container, { state, save, exit, complete }) {
  state.runs ??= {};
  let error = "",
    inspection = "",
    reset = false;
  function paint(typed = "") {
    const s = state.runs[state.open],
      items = s && manualTasks(s),
      task = items?.[s.step],
      d = s && machine(s.mode);
    let body = "";
    if (!s) {
      body =
        '<div class="mm-pick"><h1>Arch’ı elle kur</h1><p>Bu kez kurulum menüsünün arkada yaptığı işleri sen yapacaksın. Deneme bilgisayarında sadece metinle çalışan bir sistem kuracağız. Hata yaparsan gerçek dosyaların etkilenmez.</p>' +
        Object.entries(profiles)
          .map(
            ([id, [label, desc]]) =>
              "<div>" +
              (state.runs[id]
                ? modeCard(state.runs[id])
                : button(id, label + " →", "mm-card")) +
              "<p>" +
              desc +
              "</p></div>",
          )
          .join("") +
        '<details><summary>Bu prova ne kadar gerçekçi?</summary><p>UEFI ve systemd-boot kullanan bir x86-64 bilgisayarı canlandırır. Ağ, saat, güvenilir USB ve yedek hazır. Bölümleme ve parola girişi güvenli seçeneklere indirgenir. Çıktılar kısaltılmıştır. Deneme komutlarını kendi bilgisayarında aynen çalıştırma.</p><a href="https://wiki.archlinux.org/title/Installation_guide" target="_blank" rel="noopener">İsteğe bağlı kaynak · ArchWiki kurulum belgesi</a></details></div>';
    } else if (!task) {
      body =
        '<div class="mm-pick"><h1>' +
        (s.mode === "rescue"
          ? "Belgen yerinde, sistem açıldı"
          : "İlk metin oturumun hazır") +
        "</h1><p>" +
        items.length +
        " adım · " +
        (s.assisted ? "Yardımla tamamlandı" : "İpucu açmadan tamamlandı") +
        " · " +
        s.tried +
        " düzeltme</p><pre>" +
        esc(s.log.at(-1).output) +
        "</pre>" +
        diskMap(s, d) +
        "<p>Yönetici yetkisine ihtiyaç duymadan ada hesabıyla iç diske eriştin. Sıradaki görev için farklı bir düzen dene.</p>" +
        button("home", "Diğer provalar", "mm-go") +
        button("reset", "Yeniden dene") +
        "</div>";
    } else {
      const context = {
        live: "USB · geçici Linux",
        target: "chroot · iç diskin kökü",
        installed: "Kurulu sistem · ada",
        failed: "Açılış durdu",
        firmware: "UEFI · açılış",
        login: "Oturum ekranı",
      }[s.context];
      const last = s.log.at(-1);
      const clue = task.sample || task.line;
      const hint =
        s.help === 0
          ? button("help", "İpucu al")
          : s.help === 1
            ? '<p class="mm-tip">' +
              esc(task.tip) +
              "</p>" +
              (clue ? button("help", "Örneği göster") : "")
            : "";
      const problem =
        s.context === "failed"
          ? "<pre>ERROR: device UUID=" +
            wrongUUID +
            " not found\nFailed to mount root filesystem.</pre>"
          : "";
      const editor = task.file
        ? "<b>nano · " + task.file + "</b>"
        : "<b>" + esc(prompt(s)) + "</b>";
      const controls = task.choices
        ? task.choices
            .map(([id, name]) => button("select-" + id, name, "mm-choice"))
            .join("")
        : (s.help === 2
            ? "<small>Örneğe dokun veya kendin yaz.</small>" +
              button("copy", clue, "mm-copy")
            : "") +
          "<form>" +
          editor +
          '<input aria-label="' +
          (task.file ? "Dosyadaki satır" : "Komut satırı") +
          '" maxlength="210" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="' +
          (task.file ? "Satırı düzenle" : "Komut satırı") +
          '"><button class="mm-go">' +
          (task.file ? "Kaydet ve çık · Ctrl+O, Enter, Ctrl+X" : "Çalıştır ↵") +
          "</button></form>";
      const history =
        "<details><summary>Son işlemler</summary>" +
        s.log
          .slice()
          .reverse()
          .map((r) => "<pre>" + esc(r.name) + "\n" + esc(r.output) + "</pre>")
          .join("") +
        "</details>";
      const output = inspection || last?.output || "";
      body =
        '<div class="mm-progress" style="--pc:' +
        (100 * s.step) / items.length +
        '%"></div><div class="mm-grid"><div><small>' +
        phaseNames[task.phase] +
        " · " +
        (s.step + 1) +
        " / " +
        items.length +
        '</small><h1 tabindex="-1">' +
        esc(task.title) +
        "</h1><p>" +
        esc(task.why) +
        "</p>" +
        hint +
        "<details><summary>Neden bu adım?</summary><p>" +
        esc(task.tip) +
        '</p></details><div class="mm-big">' +
        diskMap(s, d) +
        "</div></div>" +
        '<div><div class="mm-term"><div class="mm-caption">' +
        context +
        "</div>" +
        problem +
        (output
          ? "<small>" +
            (inspection ? "İnceleme sonucu" : "Son işlem · " + esc(last.name)) +
            '</small><pre aria-live="polite">' +
            esc(output) +
            "</pre>"
          : "") +
        '<div class="mm-alert" role="alert">' +
        esc(error) +
        "</div>" +
        controls +
        "</div>" +
        '<details class="mm-small" ' +
        (task.id === "fix" ? "open" : "") +
        "><summary>Diskler ve UUID değerleri</summary>" +
        diskMap(s, d) +
        "</details>" +
        history +
        "</div></div>" +
        '<div class="mm-foot">' +
        button("home", "← Provalar") +
        button("reset", "Bu provayı sıfırla") +
        "</div>";
    }
    if (reset)
      body =
        '<div class="mm-pick"><h1>Yalnız bu provayı sıfırla?</h1><p>Bu sanal diskteki ilerleme silinir. Öteki provalar ve masaüstündeki notlar korunur.</p>' +
        button("cancel", "Vazgeç", "mm-go") +
        button("confirm", "Baştan başla") +
        "</div>";
    container.innerHTML =
      '<div class="manual"><div class="mm-shell"><div class="mm-title">' +
      button("exit", "← Dersler") +
      "<strong>Elle kurulum</strong><span>Sanal prova</span></div>" +
      body +
      "</div></div>";
    const root = container.firstElementChild,
      form = root.querySelector("form"),
      input = root.querySelector("input");
    if (input)
      input.value =
        typed || (task.id === "language" ? "#tr_TR.UTF-8 UTF-8" : "");
    const apply = (v) => {
      const old = root.scrollTop;
      error = inspection = "";
      const r = manualAct(s, v);
      if (r.error || r.read) {
        error = r.error || "";
        inspection = r.output || "";
        save();
        paint(r.read ? "" : input?.value);
        const newer = container.firstElementChild;
        newer.scrollTop = old;
        const dest = newer.querySelector(error ? ".mm-alert" : ".mm-term pre");
        dest?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (r.done) complete(s.mode === "rescue" ? "rescue" : "manual");
      save();
      paint();
      container.querySelector(".manual h1")?.focus({ preventScroll: true });
    };
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault();
        apply(input.value);
      };
    root.onclick = (e) => {
      const a = e.target.closest("[data-manual]")?.dataset.manual;
      if (!a) return;
      if (a === "exit") {
        save();
        return exit();
      }
      if (a === "copy") {
        input.value = task.sample || task.line;
        root.querySelector(".mm-alert").textContent = "";
        form.querySelector("button").focus({ preventScroll: true });
        form.scrollIntoView({ block: "nearest" });
        return;
      }
      if (a.startsWith("select-")) return apply(a.slice(7));
      error = inspection = "";
      if (a === "home") delete state.open;
      if (Object.hasOwn(profiles, a)) {
        state.open = a;
        state.runs[a] ??= newManual(a);
      }
      if (a === "help") {
        s.assisted = true;
        s.help++;
      }
      reset = a === "reset";
      if (a === "confirm") state.runs[state.open] = newManual(state.open);
      save();
      paint(a === "help" ? input?.value : "");
    };
  }
  paint();
}
