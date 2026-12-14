export const start = () => ({ index: 0, answers: {} });
export const phases = [
  "Hazırlık",
  "USB yazma",
  "USB’den açılış",
  "Canlı sistem",
  "Archinstall",
  "İlk oturum",
];
export const greeters = {
  Plasma: "Plasma Login Manager",
  GNOME: "GDM",
  Xfce: "LightDM",
};
export const osNames = { win: "Windows", mac: "macOS", ubuntu: "Ubuntu" };
export function route(flow) {
  const a = flow.answers,
    rows = [];
  let group = 0;
  function step(id, title, help, screen, options, extra = {}) {
    rows.push({ group, id, title, help, screen, options, ...extra });
  }
  function command(
    id,
    title,
    help,
    command,
    output,
    prompt = "root@archiso ~ #",
  ) {
    step(id, title, help, "Arch Linux • tty1", [], { command, output, prompt });
  }
  const os = a.os || "win",
    win = os === "win",
    mac = os === "mac";
  const tool = win ? "Rufus" : mac ? "balenaEtcher" : "Disk Image Writer";
  const file = "archlinux-YYYY.MM.DD-x86_64.iso";
  const target = [
    ["stick", "ATOLYE • 16 GB • Boş USB"],
    [
      "photos",
      "ARSIV • 512 GB • Fotoğraflar",
      "Arşiv diskindeki fotoğraflar silinir. 16 GB kapasiteli boş belleği seç.",
    ],
  ];
  step(
    "os",
    "Şu anda hangi işletim sistemini kullanıyorsun?",
    "Kurulum USB’sini hazırlayacağın bilgisayarı seç. Seçimine göre doğru aracı kullanıp USB’den Arch Linux kuracaksın.",
    "Arch Atölyesi",
    Object.entries(osNames),
  );
  step(
    "hardware",
    "Arch’ı hangi bilgisayara kuracaksın?",
    mac
      ? "Mac’te başka bir bilgisayar için USB hazırlayabilirsin. Standart Arch ISO’su Apple Silicon işlemcili Mac’te doğrudan açılmaz."
      : "Bu provada kurulum hedefi 64 bit bir bilgisayar. UEFI, bilgisayarı açıp sistemi başlatan yazılım. Boş bir diske kurulum yapacağız.",
    "Örnek hedef • UEFI / 8 GB RAM",
    [
      ["intel", "Intel x86-64 • Dahili grafik"],
      ["amd", "AMD x86-64 • Radeon grafik"],
      [
        "other",
        "ARM, 32 bit veya bilmiyorum",
        "Standart ISO için x86-64 gerekir. Emin değilsen gerçek kuruluma geçme. Prova için örnek Intel veya AMD bilgisayarı seç.",
      ],
    ],
  );
  step(
    "backup",
    "Önce verilerini koru",
    "Örnek bilgisayarda iki disk var. Fotoğrafların olduğu 512 GB diske dokunmayacağız. Gerçek cihazda yedeği başka bir ortamdan açıp doğrula. Windows şifreliyse kurtarma anahtarını da güvenli bir yerde tut.",
    "Yedek kontrolü",
    [
      ["checked", "Yedek kopyayı aç ve doğrula"],
      [
        "skip",
        "Yedeği atla",
        "Hedef karışırsa dosyalarını kaybedebilirsin. Yedeğin okunabildiğini kontrol et.",
      ],
    ],
  );
  step(
    "download",
    "Arch Linux sitesine git",
    "ISO, bilgisayarı başlatabilen bir disk kalıbıdır. Resmî indirme sayfasında HTTP Direct Downloads bölümünü bul ve bir indirme sunucusu seç. Bu tarayıcı provasında gerçek indirme yapılmaz.",
    "archlinux.org/download/",
    [
      ["mirror", "HTTP Direct Downloads → Bir sunucu seç"],
      [
        "torrent",
        "BitTorrent",
        "Bu da geçerli bir yöntem. Ek program gerektirmeyen doğrudan indirmeyi deneyelim.",
      ],
    ],
    { url: "https://archlinux.org/download/" },
  );
  step(
    "iso",
    "Kurulum kalıbını indir",
    "YYYY.MM.DD yerine sürüm tarihi gelir. Sonu .iso ile biten x86_64 dosyasını seç. Yanındaki .sig dosyası imza doğrulamasında kullanılır.",
    "Index of /archlinux/iso/latest/",
    [
      [
        "sig",
        file + ".sig",
        "İmza tek başına bilgisayarı başlatamaz. ISO dosyasını seç.",
      ],
      ["iso", file],
      [
        "tar",
        "archlinux-bootstrap-x86_64.tar.zst",
        "Bu arşiv farklı bir kurulum yöntemi içindir. USB için ISO gerekir.",
      ],
    ],
  );
  const hash = win
    ? "Get-FileHash .\\archlinux-…-x86_64.iso -Algorithm SHA256"
    : mac
      ? "shasum -a 256 archlinux-…-x86_64.iso"
      : "sha256sum archlinux-…-x86_64.iso";
  step(
    "verify",
    "İndirme sağlam mı?",
    (win ? "PowerShell" : "Terminal") +
      " içinde indirilen dosyanın bulunduğu klasörde bu komutu gerçek dosya adıyla çalıştırırsın. Resmî sayfadaki SHA256 ile tüm karakterleri karşılaştır. Burada örnekler kısaltıldı. Dosyanın kaynağını ayrıca PGP imzasıyla doğrula.",
    "SHA256 • Örnek karşılaştırma",
    [
      [
        "bad",
        "89f1…64be",
        "Son iki karakter farklı. Böyle bir dosyayı kullanma, yeniden indir.",
      ],
      ["match", "89f1…64b0"],
    ],
    { sample: hash + "\nResmî değer   89f1…64b0" },
  );
  group = 1;
  if (win) {
    step(
      "tool",
      "Rufus’u aç",
      "Örnek Windows bilgisayarımız 64 bit. rufus.ie adresinde İndir bölümüne gir. Taşınabilir sürümü açmak yeterli, kurulum sihirbazı yok. Dosyanın yayıncısını kontrol et.",
      "rufus.ie • İndir",
      [
        ["portable", "Windows x64 • Taşınabilir .exe"],
        [
          "arm",
          "Windows ARM64",
          "Bu sürüm ARM tabanlı Windows içindir. Örnekte x64 kullanıyoruz.",
        ],
      ],
      { url: "https://rufus.ie/tr/" },
    );
  } else if (mac) {
    step(
      "tool",
      "balenaEtcher’ı indir",
      "Apple menüsünde Bu Mac Hakkında’yı aç. Çip alanında M serisi görüyorsan Apple Silicon, Intel yazıyorsa Intel sürümünü seç. Bu seçim USB’yi hazırlayan Mac içindir.",
      "etcher.balena.io",
      [
        ["apple", "Download for macOS • Apple Silicon"],
        ["intel", "Download for macOS • Intel"],
      ],
      { url: "https://etcher.balena.io/" },
    );
    step(
      "dmg",
      "Uygulamayı aç",
      "İndirilen .dmg dosyasını aç. Etcher simgesini Applications klasörüne sürükle, sonra Uygulamalar’dan çalıştır.",
      "Finder • balenaEtcher",
      [["move", "balenaEtcher → Applications → Aç"]],
    );
  } else {
    step(
      "tool",
      "Disk Kalıbı Yazıcısı’nı aç",
      "Dosyalar’da İndirilenler klasörüne git. ISO’ya sağ tıkla, Birlikte Aç menüsünden Disk Image Writer seç. Bu araç GNOME Diskler ile gelir. Yoksa Ubuntu uygulama merkezinde GNOME Disks’i kur.",
      "Dosyalar • İndirilenler",
      [
        [
          "mount",
          "Disk Image Mounter",
          "Bu seçenek dosyanın içini gösterir. USB hazırlamak için Writer seç.",
        ],
        ["writer", "Open With → Disk Image Writer"],
      ],
    );
  }
  step(
    "insert",
    "Boş USB belleği tak",
    "İçindeki her şey silinecek. Aygıtın adını ve kapasitesini kontrol et. Bu örnekte belleğin adı ATOLYE, kapasitesi 16 GB.",
    osNames[os] + " • USB bağlantısı",
    [["plug", "16 GB belleği sanal bilgisayara tak"]],
  );
  if (mac)
    step(
      "source",
      "ISO dosyasını göster",
      "Flash from file düğmesine bas. İndirilenler’deki Arch ISO dosyasını aç.",
      "balenaEtcher • Flash from file",
      [["iso", file]],
    );
  step(
    "usb",
    "Yazılacak belleği seç",
    "Hedef " +
      (win ? "Aygıt" : mac ? "Select target" : "Destination") +
      " alanında seçilir. Burada USB’ye yazıyoruz. Arch’ı kuracağımız iç diski daha sonra seçeceğiz.",
    tool + " • " + (win ? "Aygıt" : mac ? "Select target" : "Destination"),
    target,
  );
  if (win) {
    step(
      "source",
      "Rufus’ta ISO’yu aç",
      "Önyükleme seçimi alanını Disk ya da ISO yansıması olarak bırak. SEÇ ile indirdiğin .iso dosyasını aç.",
      "Rufus • Önyükleme seçimi",
      [
        ["iso", "SEÇ → " + file],
        [
          "free",
          "FreeDOS",
          "FreeDOS başka bir işletim sistemidir. Arch kalıbını seç.",
        ],
      ],
    );
    step(
      "layout",
      "UEFI için ayarları seç",
      "Bu örnekte hedef modern bir UEFI bilgisayar. Bölüm düzeninde GPT seç. Kalıcı alanı sıfırda, diğer biçim seçeneklerini varsayılanda bırak. BAŞLAT’a basınca yazma kipi sorulabilir.",
      "Rufus • Sürücü özellikleri",
      [
        ["gpt", "GPT • UEFI (CSM yok) → BAŞLAT"],
        [
          "bios",
          "MBR • BIOS",
          "MBR başka düzenlerde kullanılabilir. Burada UEFI ve GPT örneğini izliyoruz.",
        ],
      ],
      {
        sample:
          "Aygıt                 ATOLYE (16 GB)\nÖnyükleme seçimi      Arch Linux ISO\nKalıcı bölüm boyutu   0 GB",
      },
    );
    step(
      "mode",
      "Yazma kipini belirle",
      "ISOHybrid sorusu çıkarsa bu provada DD seç. Kalıp USB’ye olduğu gibi yazılır, kalıbın kendi bölüm düzeni kullanılır. Varsayılan ISO modu da çalışabilir. USB açılmazsa ArchWiki DD ile yeniden yazmayı önerir.",
      "Rufus • ISOHybrid",
      [
        ["dd", "DD Yansıması modunda Yaz"],
        ["iso", "ISO Yansıması modunda Yaz"],
      ],
    );
  }
  step(
    "write",
    "USB’ye yazmayı onayla",
    "ATOLYE üzerindeki tüm veriler silinecek. Yazma bitene kadar belleği çıkarma. Gerçekte uygulama yetki isteyebilir. Bu alıştırmada parola girilmez.",
    tool + " • ATOLYE 16 GB",
    [
      [
        "write",
        win
          ? "Tamam • Sanal USB’ye yaz"
          : mac
            ? "Flash! • Sanal USB’ye yaz"
            : "Start Restoring → Restore",
      ],
      [
        "wrong",
        "Arşiv diskine yaz",
        "Arşivi koruyoruz. Yalnızca ATOLYE belleğine yaz.",
      ],
    ],
  );
  step(
    "eject",
    "Yazma tamamlandı",
    (win && a.mode === "iso"
      ? "ISO modunda dosyalar belleğe çıkarıldı. "
      : win
        ? "DD modunda disk kalıbı doğrudan yazıldı. "
        : "") +
      "Araç işlemi tamamlayınca belleği güvenle çıkar. " +
      (mac
        ? "macOS diski okuyamadığını söylerse yok say, yeniden biçimlendirme."
        : "Sistem biçimlendirme teklif ederse kabul etme. Kurulum kalıbını siler."),
    tool +
      " • " +
      (win ? "HAZIR" : mac ? "Flash Complete!" : "İşlem tamamlandı"),
    [["eject", "ATOLYE’yi güvenle çıkar"]],
  );
  group = 2;
  step(
    "power",
    "USB’yi hedef bilgisayara tak",
    "Hedef bilgisayar kapalıyken belleği tak. Bu örnekte UEFI hazır ve Secure Boot kapalı. Resmî kurulum ortamı Secure Boot ile açılmaz. Gerçekte firmware ayarlarını değiştirmeden önce yedek ve kurtarma anahtarını kontrol et.",
    "Hedef PC • " + (a.hardware === "amd" ? "AMD" : "Intel") + " x86-64",
    [["on", "USB’yi tak ve güç düğmesine bas"]],
  );
  step(
    "key",
    "Açılış menüsünü aç",
    "Açılışta bu bilgisayarın gösterdiği Boot Menu tuşuna bas. Üreticiye göre F12, F11, Esc veya başka bir tuş olabilir.",
    "POST • Press F12 for Boot Menu",
    [
      [
        "setup",
        "Del • Setup",
        "Setup kalıcı ayarlar içindir. Tek seferlik açılış için bu ekranda F12 kullan.",
      ],
      ["f12", "F12 • Boot Menu"],
    ],
  );
  step(
    "boot",
    "USB’den başlat",
    "Hangi aygıttan açılacağını seçiyorsun. UEFI ile başlayan ATOLYE satırını seçip Enter’a bas.",
    "Boot Menu",
    [
      [
        "nvme",
        "NVMe • 128 GB",
        "Bu boş diskte henüz çalışacak sistem yok. USB’yi seç.",
      ],
      ["usb", "UEFI: ATOLYE USB • 16 GB"],
      ["sata", "SATA • 512 GB", "Bu arşiv diski. Kurulum kalıbı USB’de."],
    ],
  );
  step(
    "medium",
    "Kurulum ortamına gir",
    "İlk satır USB’deki geçici Linux sistemini başlatır. Henüz iç diske bir şey yazılmaz.",
    "Arch Linux • UEFI",
    [
      ["live", "Arch Linux install medium (x86_64, UEFI)"],
      [
        "speech",
        "Arch Linux install medium with speech",
        "Sesli erişim seçeneğidir. Bu provada ilk satırdan ilerle.",
      ],
      [
        "fw",
        "Reboot Into Firmware Interface",
        "Bu seçenek firmware ayarlarına döner. Kurulum ortamını aç.",
      ],
    ],
  );
  group = 3;
  command(
    "uefi",
    "İlk terminalin açıldı",
    "root@archiso, USB’de yönetici olarak çalıştığını gösterir. # işaretini yazma. Komutu kendin yaz veya örneğe dokunup Enter’a bas. Çıktı 64 ise 64 bit UEFI ile açıldın.",
    "cat /sys/firmware/efi/fw_platform_size",
    "64",
  );
  step(
    "network",
    "İnternete nasıl bağlanacaksın?",
    "Kurucu paketleri internetten alır. Kablo kullanıyorsan genellikle bağlantı otomatik kurulur. Kablosuz bağlantı için iwctl aracını deneyebilirsin.",
    "archiso • Network",
    [
      ["wired", "Ethernet kablosunu tak"],
      ["wifi", "Wi-Fi ağına bağlan"],
    ],
  );
  if (a.network === "wifi") {
    command(
      "iwctl",
      "Kablosuz ağ aracını aç",
      "iwctl, bu geçici sistemde Wi-Fi bağlantısını yönetir.",
      "iwctl",
      "[iwd]#",
    );
    const wi = (id, title, help, cmd, out) =>
      command(id, title, help, cmd, out, "[iwd]#");
    wi(
      "device",
      "Kablosuz aygıtı bul",
      "Aygıt adı bilgisayara göre değişir. Burada wlan0 kullanacağız.",
      "device list",
      "Name       Powered\nwlan0      on",
    );
    wi(
      "scan",
      "Yakındaki ağları tara",
      "Tarama bitince yeni satır gelir.",
      "station wlan0 scan",
      "",
    );
    wi(
      "networks",
      "Ağ listesini gör",
      "Atolye adlı deneme ağını bul.",
      "station wlan0 get-networks",
      "Atolye      psk     ****",
    );
    wi(
      "connect",
      "Atolye ağına katıl",
      "Gerçekte parola sorulursa kendi cihazında girersin. Burada deneme parolası otomatik sağlanır.",
      "station wlan0 connect Atolye",
      "Connected",
    );
    wi(
      "exit",
      "Terminale dön",
      "Bağlantı açık kalır.",
      "exit",
      "root@archiso ~ #",
    );
  }
  command(
    "ping",
    "Bağlantıyı sına",
    "ping, sunucudan yanıt ister. -c 3 ile üç kez dener. Yanıt gelmezse bağlantıyı ve ad çözümlemeyi kontrol et.",
    "ping -c 3 archlinux.org",
    "3 packets transmitted, 3 received, 0% packet loss",
  );
  command(
    "time",
    "Saati kontrol et",
    "Paket imzalarının denetlenmesi için sistem saati doğru olmalı. Eşitleme tamamlanınca “yes” görünür.",
    "timedatectl",
    "System clock synchronized: yes\nNTP service: active",
  );
  command(
    "lsblk",
    "Diskleri önceden tanı",
    "lsblk, diskleri ve boyutlarını listeler. Kurulum için 128 GB boş diski arıyoruz. Gerçekte model, boyut ve içerik birlikte kontrol edilir.",
    "lsblk -o NAME,SIZE,MODEL",
    "sda       512G  ARSIV\nsdb        16G  ATOLYE USB\nnvme0n1   128G  BOS-SSD",
  );
  command(
    "archinstall",
    "Kurulum menüsünü aç",
    "Arch’ın rehberli kurulum aracını aç. Seçenekler sürüme göre değişebilir. Burada Archinstall 4.5’in menü sırasını izliyoruz.",
    "archinstall",
    "",
  );
  group = 4;
  const menu = (id, title, help, name, options, extra) =>
    step(id, title, help, "archinstall › " + name, options, extra);
  menu(
    "language",
    "Menü dilini belirle",
    "Kurucunun diliyle kurulan sistemin dili ayrı ayarlardır. İngilizce menü adlarını eşleştirmek için burada English kullanacağız. Gerçek menüde oklarla gezip Enter ile açar, çoklu seçimlerde boşlukla işaretlersin.",
    "Archinstall language",
    [["en", "English • Menü dili"]],
  );
  menu(
    "locale",
    "Türkçe ayarlarını seç",
    "Keyboard layout tuş düzenini, Locale language tarih ve dil biçimini, UTF-8 ise Türkçe karakterlerin gösterimini belirler.",
    "Locales",
    [
      ["tr", "trq • tr_TR.UTF-8 • UTF-8"],
      ["us", "us • en_US.UTF-8 • UTF-8"],
    ],
  );
  menu(
    "mirror",
    "Paket kaynağını seç",
    "Aynalar aynı paketleri sunan indirme sunucularıdır. Çalışan varsayılan listeyi koruyabilir veya yakındaki bir bölgeyi seçebilirsin.",
    "Mirrors and repositories",
    [
      ["default", "Varsayılan aynaları koru"],
      ["local", "Mirror region → Türkiye"],
    ],
  );
  menu(
    "partition",
    "Diski nasıl hazırlayacaksın?",
    "Bu yol bir diskin tamamını kullanır. Sadece boş ve silinebilir bir disk için otomatik düzeni seç. Windows’u aynı diskte korumak istiyorsan bu yolu gerçek bilgisayarında uygulama.",
    "Disk configuration › Partitioning",
    [
      ["auto", "Use a best-effort default partition layout"],
      [
        "manual",
        "Manual Partitioning",
        "Elle bölümlemede boyutları ve bağlama noktalarını sen belirlersin. Bu provada otomatik düzeni seç.",
      ],
    ],
  );
  menu(
    "disk",
    "Boş diski seç",
    "Bu kez USB’ye yazmıyoruz. lsblk çıktısındaki BOS-SSD modelini ve 128 GB kapasiteyi eşleştir. Gerçek bilgisayarda adlar farklı olabilir.",
    "Select disks for the installation",
    [
      [
        "sda",
        "/dev/sda • 512 GB • ARSIV",
        "Kişisel dosyaların burada. Otomatik düzen onları silebilir. Boş diski bul.",
      ],
      [
        "sdb",
        "/dev/sdb • 16 GB • ATOLYE USB",
        "Şu anda bu USB’den çalışıyoruz. Kurulum hedefi iç disk olmalı.",
      ],
      ["nvme0n1", "/dev/nvme0n1 • 128 GB • BOS-SSD"],
    ],
  );
  menu(
    "fs",
    "Dosya düzenini belirle",
    "Dosya sistemi verilerin diskte nasıl tutulacağını belirler. Basit bir kurulum için ext4 seç. Ayrı /home sorulursa bu örnekte No seçerek kişisel klasörü kök bölümünde tut.",
    "Filesystem",
    [
      [
        "btrfs",
        "btrfs",
        "Anlık görüntü ve alt birim seçenekleri sunar. Burada ext4 yolunu izliyoruz.",
      ],
      ["ext4", "ext4 → Separate /home? No"],
    ],
  );
  menu(
    "encrypt",
    "Bölümleri kontrol et",
    "EFI bölümü açılış dosyalarını, / işaretli kök bölüm sistemi tutar. Bu boş eğitim diskinde şifreleme kullanmıyoruz. Kişisel cihazda şifreleme ve kurtarma planı ayrıca değerlendirilir.",
    "Disk encryption",
    [["none", "Şifreleme yok → Ana menüye dön"]],
    {
      sample: "GPT   nvme0n1\n├─ EFI     FAT32    /boot\n└─ Linux   ext4     /",
    },
  );
  menu(
    "swap",
    "Bellek dolarsa ne olsun?",
    "zram, belleğin bir kısmını sıkıştırarak ek alan sağlar. Bu örnekte etkinleştir. Hazırda bekletme için ayrıca plan gerekir.",
    "Swap",
    [
      ["yes", "Swap on zram → Yes"],
      ["no", "No • Takas kullanma"],
    ],
  );
  menu(
    "loader",
    "Açılış programını seç",
    "Önyükleyici, bilgisayar açıldığında Linux çekirdeğini yükler. Bu UEFI örneğinde systemd-boot kullanacağız.",
    "Bootloader",
    [
      ["systemd", "Systemd-boot"],
      [
        "grub",
        "GRUB",
        "GRUB da geçerli bir alternatiftir. Bu alıştırmanın açılış menüsünü görmek için Systemd-boot seç.",
      ],
    ],
  );
  menu(
    "kernel",
    "Linux çekirdeğini seç",
    "Çekirdek, donanımla programlar arasındaki temel katmandır. İlk kurulumda standart linux paketini seç. Ek aygıt yazılımı gerektirmeyen bu örnekte Additional firmware varsayılanlarını koru.",
    "Kernels",
    [
      ["linux", "linux • Standart çekirdek"],
      [
        "lts",
        "linux-lts",
        "Uzun süre desteklenen bir alternatiftir. Bu örnek standart linux ile devam ediyor.",
      ],
    ],
  );
  menu(
    "hostname",
    "Bilgisayara ad ver",
    "Ağda görünen bilgisayar adı ile oturum açan kişinin adı farklıdır. Örnekte bilgisayarın adı arch, kullanıcının adı ada olacak.",
    "Hostname",
    [["arch", "arch → Enter"]],
  );
  menu(
    "user",
    "Kendi hesabını oluştur",
    "Authentication içinde User account, ardından Add a user seç. Günlük kullanım için ada hesabını ekle. Gerçek kurulumda kendi güçlü parolanı iki defa girersin. Burada parola yazma.",
    "Authentication › User account",
    [
      ["ada", "Add a user → ada → Örnek parola"],
      [
        "root",
        "Sadece Root password",
        "root tüm yetkilere sahiptir. Günlük kullanım için ayrı bir hesap oluştur.",
      ],
    ],
  );
  menu(
    "sudo",
    "Yönetici iznini ayarla",
    "sudo ile gerekli olduğunda yönetici yetkisi alabilirsin. Bu provada ayrı root parolası ayarlamadığımız için ada hesabına sudo yetkisi ver.",
    'Should "ada" be a superuser (sudo)?',
    [
      ["yes", "Yes → Confirm and exit"],
      [
        "no",
        "No",
        "Başka bir yönetici ayarlamadık. Paket kurabilmek için bu hesaba sudo yetkisi ver.",
      ],
    ],
  );
  menu(
    "profile",
    "Grafik arayüzü ekle",
    "Arch kendiliğinden bir masaüstü seçmez. Pencereler ve uygulama menüsü istiyorsan Profile bölümünde Type satırını açıp Desktop seç.",
    "Profile › Type",
    [
      [
        "minimal",
        "Minimal",
        "Metin tabanlı bir kurulum elde edersin. Grafik arayüz için Desktop seç.",
      ],
      ["desktop", "Desktop"],
      [
        "server",
        "Server",
        "Sunucu hizmetleri içindir. Masaüstü profiline dön.",
      ],
    ],
  );
  menu(
    "desktop",
    "Hangi masaüstü açılsın?",
    "KDE Plasma geleneksel alt panel sunar. GNOME üst çubuğu ve uygulama görünümünü öne çıkarır. Xfce sade ve hafiftir. Seçtiğin düzen ilk oturumda açılacak.",
    "Profile › Type › Desktop",
    [
      ["Plasma", "KDE Plasma"],
      ["GNOME", "GNOME"],
      ["Xfce", "Xfce"],
    ],
  );
  const desktop = a.desktop || "Plasma",
    greeter = greeters[desktop];
  menu(
    "gpu",
    "Görüntü sürücüsünü seç",
    "Örnekte " +
      (a.hardware === "amd" ? "AMD Radeon" : "Intel dahili grafik") +
      " var. Açık kaynaklı sürücüleri kullan. Gerçekte NVIDIA veya hibrit kart için tam modeli kontrol et.",
    "Profile › Graphics driver",
    [
      ["open", "All open-source"],
      [
        "nvidia",
        "Nvidia",
        "Bu örnekte NVIDIA kart yok. Donanıma uygun sürücüyü seç.",
      ],
    ],
  );
  menu(
    "greeter",
    "Giriş ekranını belirle",
    "Greeter, kullanıcıyı karşılayan oturum açma ekranıdır. " +
      desktop +
      " için profilin önerdiği seçeneği koru.",
    "Profile › Greeter",
    [["default", greeter + " → Back"]],
  );
  menu(
    "audio",
    "Ses desteğini ekle",
    "PipeWire, uygulamaların mikrofon ve hoparlörlere erişmesini sağlar. Ses desteğini seç ve diğer isteğe bağlı uygulamaları şimdilik geç.",
    "Applications › Audio",
    [["pipewire", "PipeWire → Back"]],
  );
  menu(
    "manager",
    "Kurulumdan sonra internet",
    "USB’deki bağlantı geçicidir. Yeni sistemde masaüstünden ağ seçebilmek için NetworkManager kur.",
    "Network configuration",
    [
      [
        "none",
        "No network configuration",
        "Bu durumda yeni sistemde bağlantıyı kendin yapılandırman gerekebilir. NetworkManager seç.",
      ],
      ["nm", "Use NetworkManager"],
    ],
  );
  menu(
    "extras",
    "Ek paketlere karar ver",
    "Pacman paket yöneticisidir. Varsayılan ayarlarını koru. Additional packages alanına istersen terminalde metin düzenlemek için nano ekle. Programları masaüstü açıldıktan sonra da kurabilirsin.",
    "Pacman › Additional packages",
    [
      ["nano", "nano → Enter"],
      ["empty", "Boş bırak → Enter"],
    ],
  );
  menu(
    "zone",
    "Saati ayarla",
    "Türkiye için Europe/Istanbul seç. Automatic time sync (NTP) internetten saati düzeltir.",
    "Timezone",
    [["tr", "Europe/Istanbul → NTP: Yes"]],
  );
  menu(
    "summary",
    "Kurulum özetini oku",
    "Install komutundan sonra son onay istenir. Save configuration yalnız ayarları dosyaya yazar. Önce hedefi ve masaüstünü kontrol et.",
    "Main menu",
    [
      ["install", "Install"],
      [
        "save",
        "Save configuration",
        "Bu sadece yapılandırmayı kaydeder. Sistemi kurmak için Install seç.",
      ],
    ],
    { sample: summary(a) },
  );
  menu(
    "confirm",
    "Son kez diski doğrula",
    "Gerçek kurulumda onaydan sonra hedef disk silinebilir. Sadece BOS-SSD adlı boş sanal diski onayla. Yanlışsa Geri ile düzelt.",
    "Confirm configuration",
    [["yes", "Yes • Sanal diske kur"]],
    {
      sample:
        "WIPE   /dev/nvme0n1   BOS-SSD   128 GB\nKEEP   /dev/sda       ARSIV     512 GB",
    },
  );
  step(
    "mount",
    "Disk hazırlanıyor",
    "Onaydan sonra gerçek kurucu bu işlemleri otomatik yürütür. Diskin bölüm tablosunu oluşturur, EFI ve kök bölümlerini biçimlendirir. Ardından dosyaların yazılacağı yerleri bağlar. Bu günlükte sonraki satırları sen açıyorsun.",
    "archinstall • Disk",
    [["progress", "Paket kurulumunu izle"]],
    {
      sample:
        "Creating GPT on /dev/nvme0n1\nFormatting EFI … FAT32\nFormatting root … ext4\nMounting filesystems … OK",
    },
  );
  step(
    "packages",
    "Paketler yükleniyor",
    "Kurucu önce temel sistemi, sonra çekirdeği ve seçtiğin programları indirir. Gerçekte bağlantının hızına göre beklemen gerekir. Bilgisayarı kapatma, USB’yi henüz çıkarma.",
    "archinstall • Packages",
    [["progress", "Açılış ayarlarını izle"]],
    {
      sample:
        "Installing base, linux, linux-firmware\nInstalling networkmanager, pipewire\nInstalling " +
        desktop +
        " / " +
        greeter +
        (a.extras === "nano" ? " / nano" : "") +
        "\nSetting up user ada … OK",
    },
  );
  step(
    "fstab",
    "Sistem açılışa hazırlanıyor",
    "Önyükleyici, başlangıçta hangi çekirdeği çalıştıracağını öğrenir. fstab dosyası da hangi disk bölümünün nereye bağlanacağını kaydeder. Başarı mesajını görmeden yeniden başlatma.",
    "archinstall • System",
    [["progress", "Kurulum sonucunu gör"]],
    { sample: "Configuring systemd-boot … OK\nGenerating /etc/fstab … OK" },
  );
  group = 5;
  step(
    "reboot",
    "Kurulum tamamlandı",
    "Kurucu bölümleri hazırladı, paketleri indirdi ve açılış kaydını oluşturdu. Gerçekte bu işlemler zaman alır. Başarı mesajını gördükten sonra yeniden başlat.",
    "Installation completed",
    [
      [
        "chroot",
        "chroot into installation",
        "Bu seçenek yeni sistemin içinde ayrıca komut çalıştırmak içindir. Bu örnekte gerek yok.",
      ],
      ["reboot", "Reboot system"],
    ],
    {
      sample:
        "✓ GPT • FAT32 • ext4\n✓ base • linux • linux-firmware\n✓ " +
        desktop +
        " • " +
        greeter +
        " • NetworkManager\n✓ systemd-boot • fstab",
    },
  );
  step(
    "remove",
    "USB’yi çıkar",
    "Yeniden başlatma sırasında kurulum belleğini ayır. Açılış menüsü tekrar gelirse iç diskteki Linux Boot Manager girişini seç.",
    "UEFI • Boot Menu",
    [
      [
        "usb",
        "UEFI: ATOLYE USB",
        "Bu seni tekrar kurucuya götürür. Kurulumu tekrarlamadan USB’yi çıkar ve diski seç.",
      ],
      ["ssd", "USB’yi çıkar → Linux Boot Manager"],
    ],
  );
  step(
    "linux",
    "Yeni sistem başlıyor",
    "systemd-boot menüsü gösterilirse Arch Linux girişini seç. Tek giriş varsa bu ekran otomatik geçilebilir. Çekirdek yüklenir ve systemd hizmetleri başlatır.",
    "systemd-boot",
    [
      ["linux", "Arch Linux (linux)"],
      [
        "fw",
        "Reboot Into Firmware Interface",
        "Bu, donanım ayarlarına döner. Arch Linux girişini seç.",
      ],
    ],
  );
  step(
    "services",
    "Linux yükleniyor",
    "Çekirdek donanımı hazırlar. Ardından systemd, ağ ve grafik oturum hizmetlerini başlatır. Böyle satırlar hızla geçebilir veya bir açılış görselinin arkasında kalabilir.",
    "Arch Linux • arch",
    [["ready", "Giriş ekranına geç"]],
    {
      sample:
        "Loading Linux linux …\nLoading initial ramdisk …\n[ OK ] Started NetworkManager\n[ OK ] Started " +
        greeter +
        "\n[ OK ] Reached target Graphical Interface",
    },
  );
  step(
    "login",
    "İlk oturumunu aç",
    "Artık USB’deki root kullanıcısı yerine kurduğun ada hesabıyla giriş yap. Gerçekte kendi kullanıcı parolanı girersin. Burada örnek parola kullanılıyor.",
    greeter + " • " + desktop,
    [["login", "ada ile giriş yap → " + desktop]],
  );
  return rows;
}
function summary(a) {
  return [
    "Disk     BOS-SSD • 128 GB • GPT / ext4",
    "Boot     systemd-boot • linux",
    "User     ada@arch • sudo",
    "Desktop  " + a.desktop + " • " + greeters[a.desktop],
    "Network  NetworkManager",
    "Locale   " +
      (a.locale === "tr" ? "tr_TR" : "en_US") +
      " • Europe/Istanbul",
    "zram     " + a.swap + "    " + (a.extras === "nano" ? "+ nano" : ""),
  ].join("\n");
}
export function choose(f, value) {
  const item = route(f)[f.index];
  if (!item) return "Prova bitti.";
  if (item.command) {
    if (value.trim().replace(/\s+/g, " ") !== item.command)
      return "Komutu örnekle karşılaştır. Baştaki istemi yazma. İstersen komuta dokunarak girişe aktar.";
    value = item.command;
  } else {
    const option = item.options.find((o) => o[0] === value);
    if (!option) return "Ekrandaki seçeneklerden birini seç.";
    if (option[2]) return option[2];
  }
  f.answers[item.id] = value;
  f.index++;
  return "";
}
export function back(f) {
  if (f.index === 0 || f.answers.confirm) return;
  f.index--;
  delete f.answers[route(f)[f.index].id];
}
export function applySetup(f, s) {
  const steps = route(f);
  if (
    f.index !== steps.length ||
    !steps.every((item) =>
      item.command
        ? f.answers[item.id] === item.command
        : item.options.some((o) => o[0] === f.answers[item.id] && !o[2]),
    )
  )
    return false;
  const a = f.answers;
  s.cpu = a.hardware === "amd" ? "AMD x86-64" : "Intel x86-64";
  s.gpu = a.hardware === "amd" ? "AMD" : "Intel";
  s.ram = "8 GB";
  s.configuration = { ...a };
  s.profile = s.installed = s.booted = true;
  s.desktop = a.desktop;
  s.online = a.network === "wired";
  s.interface = s.online ? "enp1s0" : "wlan0";
  s.packages = [
    ...new Set([
      ...s.packages,
      "linux-firmware",
      "networkmanager",
      "sudo",
      "pipewire",
      { Plasma: "plasma-desktop", GNOME: "gnome-shell", Xfce: "xfce4-panel" }[
        a.desktop
      ],
      ...(a.extras === "nano" ? ["nano"] : []),
    ]),
  ];
  s.pending = null;
  return true;
}
