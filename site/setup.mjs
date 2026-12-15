import { profileParts } from "./machine.mjs";
import {
  cpus,
  hasNvidia,
  cardName,
  cardError,
  driverChoices,
  driverHelp,
  drivers,
} from "./graphics.mjs";
import { fresh, lessons } from "./model.mjs";
import { backupPlan, gate } from "./safety.mjs";
import { readings } from "./teaching.mjs";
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
  const file = "archlinux-2026.12.01-x86_64.iso";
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
    "Bilgisayarındaki programları çalıştıran ana yazılıma işletim sistemi denir. Arch Linux da bunlardan biri. Önce onu taşıyacak USB belleği hazırlayalım. Emin değilsen Windows ile prova yapabilirsin.",
    "Arch Atölyesi",
    Object.entries(osNames),
  );
  step(
    "hardware",
    "İşlemcini ve ekran kartını seç",
    (mac ? "Mac’te USB hazırlayıp başka bir bilgisayara kuracağız. " : "") +
      "İşlemci komutları çalıştırır. Ekran kartı görüntüyü oluşturur. Örneğin AMD işlemciyle NVIDIA kart kullanabilirsin. Seçimlerin yalnızca bu provayı etkiler.",
    "Sanal bilgisayar · " + (Number(a.ram) || 8) + " GiB bellek",
    Object.entries(cpus),
  );
  const [backupTitle, backupHelp, [erase]] = backupPlan;
  step("backup", backupTitle, backupHelp, "Kurulum tercihi", [
    erase,
    ["checked", "Yedek kopya kontrol edildi"],
  ]);
  step(
    "download",
    "Arch Linux sitesine git",
    "Boş bilgisayarı çalıştırmak için Arch’ın kurulum dosyasını alacağız. Bu dosyaya ISO denir. Aşağıdaki örnek sayfada doğrudan indirme anlamına gelen HTTP Direct Downloads satırını seç. Başka bir siteye geçmene gerek yok.",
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
    "Dosya adlarının en sonuna bak. Bilgisayarı başlatacak olanın sonu .iso ile biter. 2026.12.01 bu örneğin tarihi. Güncel indirmede tarih değişir.",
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
    ? "Get-FileHash .\\archlinux-2026.12.01-x86_64.iso -Algorithm SHA256"
    : mac
      ? "shasum -a 256 archlinux-2026.12.01-x86_64.iso"
      : "sha256sum archlinux-2026.12.01-x86_64.iso";
  const sum =
    "f8afaefe7db7f33017f6b510526f565867b4482977c68e8b2d3b6471f274f468";
  const groupHash = (v) => v.match(/.{8}/g).join(" ");
  step(
    "verify",
    "İndirme sağlam mı?",
    "Dosyanın içeriğini ölçen koda SHA256 denir. 1 Aralık 2026 kalıbının resmî değerini iki sonuçla karşılaştır. Okumayı kolaylaştırmak için sekizerli grupladık. Hangi sonuç 64 karakterin tamamında eşleşiyor?",
    "SHA256 · 2026.12.01",
    [
      [
        "bad",
        groupHash(sum.replace("67b44829", "67b44839")),
        "Beşinci grubu karşılaştır. 67b44839 ile 67b44829 arasında tek rakam farklı. Yazmayı durdur. Doğru sürümü güvenilir kaynaktan yeniden indir ve doğrula.",
      ],
      ["match", groupHash(sum)],
    ],
    { sample: "Resmî değer\n" + groupHash(sum), hash },
  );
  group = 1;
  if (win) {
    step(
      "tool",
      "Rufus’u aç",
      "ISO’yu bir fotoğraf gibi USB’ye kopyalarsan bilgisayar onu nasıl başlatacağını bilemez. Rufus bu dosyayı açılışa uygun biçimde yazar. Örnek bilgisayar için Windows x64 satırını seç.",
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
      "Bilgisayarı açınca önce UEFI adlı program çalışır. Sistemi nereden başlatacağını o bulur. GPT ise diskteki alanların yerini gösteren haritadır. Bu bilgisayar için GPT ve UEFI yazan satırı seç.",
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
      "ISOHybrid sorusu çıkarsa bu provada DD seç. Kalıp USB’ye olduğu gibi yazılır, kalıbın kendi bölüm düzeni kullanılır. Varsayılan ISO modu da çalışabilir. Örneğin USB açılmazsa DD ile yeniden yazmayı deneyebilirsin.",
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
    "Hazırladığımız bellek şimdi Arch’ı taşıyor. Kapalı bilgisayara takıp açacağız. İlk çalışan program UEFI, nereden başlayacağını arayacak. Bu örnekte güvenli açılış ayarı hazır. Kendi cihazında ayar değiştirme.",
    "Hedef PC • " +
      (profileParts(a).cpuName || cpus[a.hardware]) +
      " • " +
      (profileParts(a).gpuName || cardName(a)),
    [["on", "USB’yi tak ve güç düğmesine bas"]],
  );
  step(
    "key",
    "Açılış menüsünü aç",
    "Boot Menu “açılış menüsü” demek. Bilgisayarı bu sefer USB’den açmak için kullanacağız. Bu bilgisayarda F12 satırına dokun. Del ile ayrı bir bilgisayarda kalıcı ayarları da deneyebilirsin. Tuşlar modele göre değişir.",
    "Power-On Self Test • UEFI",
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
    "UEFI, bilgisayarın içindeki açılış programı. Şimdi “Nereden başlayayım?” diye soruyor. Arch için ayırdığımız disk boş, kurulum dosyalarıysa ATOLYE adlı bellekte. Listede adını ve 16 GB bilgisini bul.",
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
    "Install medium, “kurulum ortamı” demek. İlk satır, USB’nin içindeki Linux’u geçici olarak çalıştırır. Bilgisayara Arch kurabilmek için önce bu geçici sistemi açıyoruz.",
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
    "Siyah pencereye terminal denir. Buraya yazdığın isteğe komut diyoruz. UEFI, bilgisayarı başlatan programdı. Şimdi hangi biçimde açıldığını soracağız. cat ile başlayan komut yalnızca bilgi okur.",
    "cat /sys/firmware/efi/fw_platform_size",
    "64",
  );
  step(
    "network",
    "İnternete nasıl bağlanacaksın?",
    "USB bilgisayarı açtı ama kuracağımız programların hepsi içinde yok. Kalanları indirmek için internete bağlanalım. Kabloyu seçebilir veya Wi-Fi ile kablosuz bağlanmayı deneyebilirsin.",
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
      "Bilgisayarın içinde Wi-Fi sinyallerini alan bir parça var. Ağ aracı ona hangi adı vermiş? device list ile bağlı parçaların adlarını görelim.",
      "device list",
      "Name       Powered\nwlan0      on",
    );
    wi(
      "scan",
      "Yakındaki ağları tara",
      "Bir önceki satırda bulduğumuz wlan0 adlı parçadan çevredeki ağları aramasını isteyelim. Komutun sonundaki scan, “tara” demek.",
      "station wlan0 scan",
      "",
    );
    wi(
      "networks",
      "Ağ listesini gör",
      "Tarama bitti. Şimdi get-networks ile bulunan ağların adlarını ekrana yazdıralım. Evde bu listede kendi modeminin adını arardın.",
      "station wlan0 get-networks",
      "Atolye      psk     ****",
    );
    wi(
      "connect",
      "Atolye ağına katıl",
      "connect, “bağlan” demek. Komutun sonuna listede gördüğümüz ağın adını yazıyoruz. Bu provada parola hazır. Kendi parolanı yazma.",
      "station wlan0 connect Atolye",
      "Connected",
    );
    wi(
      "exit",
      "Terminale dön",
      "Şu an komutları ağ aracı okuyor. exit ile onu kapatalım ki sıradaki sorumuzu Linux’a sorabilelim. Wi-Fi bağlantın açık kalacak.",
      "exit",
      "root@archiso ~ #",
    );
  }
  command(
    "ping",
    "Bağlantıyı sına",
    "Bir ağa bağlanmak internete çıkabildiğin anlamına gelmez. ping komutuyla Arch’ın bilgisayarına üç kısa mesaj göndereceğiz. Bakalım kaçına cevap gelecek.",
    "ping -c 3 archlinux.org",
    "3 packets transmitted, 3 received, 0% packet loss",
  );
  command(
    "time",
    "Saati kontrol et",
    "Bilgisayar tarihi yanlışsa indirdiğin dosyaları henüz geçerli değil veya süresi dolmuş sanabilir. timedatectl ile saatin internetten ayarlanıp ayarlanmadığını okuyacağız.",
    "timedatectl",
    "System clock synchronized: yes\nNTP service: active",
  );
  command(
    "lsblk",
    "Diskleri nasıl ayırt ederiz?",
    "Fotoğrafların olduğu diske yanlışlıkla yazmayalım. lsblk, bilgisayara bağlı diskleri ve USB bellekleri gösterir. Hiçbir şeyi değiştirmez. Komutu çalıştırınca çıkan listeyi birlikte okuyacağız.",
    "lsblk -o NAME,SIZE,MODEL",
    "NAME      SIZE  MODEL\nsda       512G  ARSIV\nsdb        16G  ATOLYE USB\nnvme0n1   128G  BOS-SSD",
  );
  command(
    "archinstall",
    "Kurulum menüsünü aç",
    "archinstall, USB’nin içinde hazır gelen kurulum programının adı. Adını aşağıdaki koyu renkli pencereye yazıp çalıştırınca bir seçenek listesi açılır. Bu listeye menü denir. Programı açmak diski silmez.",
    "archinstall",
    "",
  );
  group = 4;
  const menu = (id, title, help, name, options, extra) =>
    step(id, title, help, "archinstall › " + name, options, extra);
  menu(
    "language",
    "Menü dilini belirle",
    "Kurulum programı açıldı. Her satır ayrı bir ayarı açıyor. İlk satır kurulum sorularının dilini belirler. English, İngilizce demek. Prova ekranında her satırın altına Türkçesini de yazdık.",
    "Archinstall language",
    [["en", "English • Menü dili"]],
  );
  menu(
    "locale",
    "Türkçe ayarlarını seç",
    "Sistemin Türkçe harfleri ve tarihleri nasıl göstereceğini seçiyoruz. Türkçe Q klavye için trq ile başlayan satırı seç. UTF-8, ş ve ğ gibi harfleri saklama biçimidir.",
    "Locales",
    [
      ["tr", "trq • tr_TR.UTF-8 • UTF-8"],
      ["us", "us • en_US.UTF-8 • UTF-8"],
    ],
  );
  menu(
    "mirror",
    "Paket kaynağını seç",
    "Programları kurmaya hazır dosya grupları halinde indiririz. Bunlara paket denir. Paketleri gönderen bilgisayarlar aynı dosyaların kopyasını tutar. Bu yüzden onlara “ayna” denir. İlk denemede hazır listeyi koruyabilirsin.",
    "Mirrors and repositories",
    [
      ["default", "Varsayılan aynaları koru"],
      ["local", "Mirror region → Türkiye"],
    ],
  );
  menu(
    "partition",
    "Diski nasıl hazırlayacaksın?",
    "Diski, açılış dosyaları ve sistem için ayrı alanlara böleceğiz. Her alana bölüm denir. İlk seçenek bunu otomatik yapar ve tüm diski kullanır. Bu diskte Windows’u veya dosyalarını korumak istiyorsan burada dur.",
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
    "USB yalnızca kurulumu başlattı. Şimdi Arch’ın kalacağı iç diski seçiyoruz. Listede birlikte bulduğumuz nvme0n1 burada /dev/nvme0n1 olarak görünüyor. Modeli ve boyutu da kontrol et.",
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
    "Açık uygulamalar RAM denen geçici alanı kullanır. Çok uygulama açarsan burası dolabilir. zram, az kullanılan verileri sıkıştırıp yer açmaya yardım eder. Örnekte Yes ile açabilirsin.",
    "Swap",
    [
      ["yes", "Swap on zram → Yes"],
      ["no", "No • Takas kullanma"],
    ],
  );
  menu(
    "loader",
    "Açılış programını seç",
    "USB’yi çıkardığımızda Arch nasıl başlayacak? UEFI, iç diskteki küçük bir açılış programını çalıştıracak. Linux’u başlatan bu programa önyükleyici denir. Burada systemd-boot kullanacağız.",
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
    "Bir uygulama “dosyamı kaydet” dediğinde diske erişimi çekirdek yönetir. Arch’ın kullandığı çekirdeğin adı Linux. Burada standart linux seçeneğini kullanacağız.",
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
    "Yeni program kurmak gibi işler için özel izin gerekir. Bu izne yönetici yetkisi denir. “Yes” seçince ada, sudo komutuyla bu izni alabilecek. Diğer işlerini normal kullanıcı olarak yapacak.",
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
    "Şu ana kadar yazıyla çalıştık. Pencereleri ve uygulama simgelerini de istiyoruz. Bunları birlikte kuran hazır seçime profil denir. Type, profil türünü sorar. Desktop masaüstü demektir.",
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
  if (flow.pickPlasma) {
    menu(
      "desktop",
      "Hangi Plasma paketini kuracaksın?",
      "KDE bu ekranda ne kadar yazılım kuracağını sorar. İlk denemede önerilen plasma-meta paketini seçebilirsin. Güncellemelerde gruba eklenen bileşenleri de getirir.",
      "Select a flavor of KDE Plasma to install",
      [
        ["plasma-meta", "plasma-meta (Recommended)"],
        ["plasma", "plasma"],
        ["plasma-desktop", "plasma-desktop"],
      ],
    );
  } else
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
    "Sürücü, Linux’un görüntü oluşturmak için kartla iletişim kurmasını sağlar. " +
      driverHelp(a),
    "Profile › Graphics driver",
    driverChoices(a),
    {
      url: hasNvidia(a)
        ? "https://wiki.archlinux.org/title/NVIDIA#Installation"
        : "https://wiki.archlinux.org/title/Xorg#Driver_installation",
    },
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
    "pacman",
    "Paket yöneticisini tanı",
    "Pacman, program kuran ve güncelleyen araç. Bu alan onun çalışma ayarları içindir. Ek programları bir sonraki menüden seçeceğiz.",
    "Pacman",
    [["defaults", "Varsayılan ayarları koru"]],
  );
  menu(
    "extras",
    "Ek paketlere karar ver",
    "Additional packages, ayrıca istediğin programları soruyor. Masaüstü profili nano metin düzenleyicisini zaten içeriyor. İstersen dosya sıkıştırmak için zip ekle. Sonradan da program kurabilirsin.",
    "Additional packages",
    [
      ["zip", "zip → Enter"],
      ["empty", "Boş bırak → Enter"],
    ],
  );
  menu(
    "zone",
    "Saati ayarla",
    "Türkiye için Europe/Istanbul seç. Automatic time sync (NTP) internetten saati düzeltir.",
    "Timezone",
    [["tr", "Europe/Istanbul"]],
  );
  menu(
    "ntp",
    "Saati güncel tut",
    "Saat dilimi nerede olduğunu, otomatik eşitleme ise saatin doğru kalmasını sağlar. İnternetteki saat kaynaklarını kullanmak için Yes seç.",
    "Automatic time sync (NTP)",
    [["sync", "Yes · Otomatik eşitle"]],
  );
  menu(
    "summary",
    "Kurulum özetini oku",
    "Hedef diski, ekran kartını, sürücüyü ve masaüstünü kontrol et. Install son onay ekranını açar. Save configuration yalnızca ayarları dosyaya yazar.",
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
    "Seçilen aygıtları kontrol et.",
    "Configuration preview",
    [["yes", "Yes • Sanal diske kur"]],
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
        (a.gpu === "nvidia" ? "nvidia-open, nvidia-utils" : "mesa") +
        "\nInstalling " +
        (a.flavor || desktop) +
        " / " +
        greeter +
        (a.extras === "zip" ? " / nano / zip" : " / nano") +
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
    "Hazırlık " +
      (a.backup === "erase"
        ? "Yedek alınmayacak"
        : a.backup === "checked"
          ? "Kopya kontrol edildi"
          : "Kontrol edilmedi"),
    "CPU      " + (profileParts(a).cpuName || cpus[a.hardware]),
    "GPU      " + (profileParts(a).gpuName || cardName(a)),
    "Sürücü   " + drivers[a.gpu],
    "Boot     systemd-boot • linux",
    "User     ada@arch • sudo",
    "Desktop  " + a.desktop + " • " + greeters[a.desktop],
    ...(a.flavor ? ["Plasma   " + a.flavor] : []),
    "Network  NetworkManager",
    "Locale   " +
      (a.locale === "tr" ? "tr_TR" : "en_US") +
      " • Europe/Istanbul",
    "zram     " + a.swap + "    " + (a.extras === "zip" ? "+ zip" : ""),
  ].join("\n");
}
export function choose(f, value) {
  const item = route(f)[f.index];
  if (!item) return "Prova bitti.";
  if (item.id === "hardware") {
    if (!Object.hasOwn(cpus, value))
      return "İşlemcini seç. Standart Arch, x86-64 işlemci gerektirir. Emin değilsen örnek bilgisayarı dene.";
    if (cardError(f.answers)) return cardError(f.answers);
  }
  if (item.id === "desktop" && !f.pickPlasma && value === "Plasma") {
    f.pickPlasma = true;
    return "";
  }
  const check = gate(item.id, f, value);
  if (check !== undefined) return check;
  if (f.reading === item.id) {
    const lesson = readings[item.id];
    const options = lesson.options ?? [["continue", lesson.next]];
    const answer = options.find(([key]) => key === value);
    if (!answer) return "Önce bilgisayarın verdiği cevabı okuyalım.";
    if (answer[2]) return answer[2];
    delete f.reading;
    value = item.command;
  } else if (item.command) {
    const line = value.trim().replace(/\s+/g, " ");
    if (item.id === "uefi" && /^loadkeys tr[qf]$/.test(line)) {
      f.keymap = line.slice(-3);
      return "";
    }
    if (item.id === "lsblk") {
      const fields =
        line
          .match(/^lsblk (?:-o |--output[= ])([A-Za-z,]+)$/)?.[1]
          ?.toUpperCase()
          .split(",") || [];
      const order = fields.map((field) =>
        ["NAME", "SIZE", "MODEL"].indexOf(field),
      );
      if (order.length !== 3 || new Set(order).size !== 3 || order.includes(-1))
        return "lsblk tek başına da çalışır. Bu görevde ad, boyut ve modeli birlikte okuyacağız. -o sonrasında NAME,SIZE,MODEL sütunlarını virgülle ayır.";
      f.order = order;
    } else if (line !== item.command)
      return "Yazdığın komut bu adımla eşleşmedi. Başındaki # işaretini yazma. Yukarıdaki örneğe dokunup “Çalıştır”ı seçebilirsin.";
    if (readings[item.id]) {
      f.reading = item.id;
      return "";
    }
    value = item.command;
  } else {
    const option = item.options.find((o) => o[0] === value);
    if (!option) return "Ekrandaki seçeneklerden birini seç.";
    if (option[2]) return option[2];
  }
  if (item.id === "desktop" && f.pickPlasma) {
    f.answers.flavor = value;
    value = "Plasma";
    delete f.pickPlasma;
  }
  f.answers[item.id] = value;
  f.index++;
  return "";
}
export function upgrade(s) {
  // Beta 1 had two fixed example PCs. Preserve their original graphics
  // only for people who already passed the hardware step.
  for (const a of [s.configuration, s.setup?.index > 1 && s.setup.answers])
    if (a && !Object.hasOwn(a, "graphics") && Object.hasOwn(cpus, a.hardware))
      a.graphics = a.hardware;
  if (!s.setup || s.setupVersion >= 3) return;
  const f = s.setup,
    steps = route(f);
  const old = steps.filter((t) => !["pacman", "ntp"].includes(t.id));
  const id = old[f.index]?.id;
  if (id) {
    f.index = steps.findIndex((t) => t.id === id);
    for (const [k, v] of [
      ["pacman", "defaults"],
      ["ntp", "sync"],
    ])
      if (f.index > steps.findIndex((t) => t.id === k)) f.answers[k] = v;
    if (f.answers.extras === "nano") f.answers.extras = "empty";
  }
  s.setupVersion = 3;
}
export function back(f) {
  if (f.pickPlasma) {
    delete f.pickPlasma;
    return;
  }
  if (f.check) {
    f.check = {
      backup: null,
      external: "backup",
      photo: "external",
      note: "photo",
      red: "note",
      restore: "red",
      compare: "restore",
      no: null,
      unmark: "no",
      inspect: "unmark",
      identified: "inspect",
    }[f.check];
    return;
  }
  if (f.reading) {
    delete f.reading;
    return;
  }
  if (f.index === 0 || f.answers.confirm) return;
  f.index--;
  const id = route(f)[f.index].id;
  if (id === "desktop") delete f.answers.flavor;
  if (id === "uefi") delete f.keymap;
  if (id === "os") f.answers = {};
  else if (id !== "hardware") delete f.answers[id];
}
export function applySetup(f, s) {
  const steps = route(f);
  if (
    f.index !== steps.length ||
    cardError(f.answers) ||
    !steps.every((item) =>
      item.command
        ? f.answers[item.id] === item.command
        : item.options.some((o) => o[0] === f.answers[item.id] && !o[2]),
    )
  )
    return false;
  // Course achievements outlive a machine. Keep student files in the simulated home.
  if (s.installed) {
    s.previousResults = Array.from(
      new Set([
        ...(s.previousResults || []),
        ...lessons.flatMap((l, i) => (l.done(s) ? [i + 1] : [])),
      ]),
    );
    const { draft, files, dirs, modes, ...clean } = fresh();
    Object.assign(s, clean);
    for (const key of [
      "kernelUpgraded",
      "reviewedUpdate",
      "searched",
      "searchedBeforeInstall",
      "copied",
      "printed",
      "recent",
    ])
      delete s[key];
  }
  const a = f.answers;
  s.cpu = cpus[a.hardware];
  s.gpu = { intel: "Intel", amd: "AMD", nvidia: "NVIDIA", hybrid: "Hibrit" }[
    a.graphics
  ];
  const memory = profileParts(a).ram;
  s.ram = memory ? memory + " GiB" : "8 GB";
  s.configuration = { ...a };
  s.profile = s.installed = s.booted = true;
  s.desktop = a.desktop;
  s.online = a.network === "wired";
  s.interface = s.online ? "enp1s0" : "wlan0";
  s.packages = [
    ...new Set([
      ...s.packages,
      "linux-firmware",
      "pciutils",
      ...(a.gpu === "nvidia" ? ["nvidia-open", "nvidia-utils"] : []),
      ...(a.gpu !== "nvidia" || a.graphics === "hybrid" ? ["mesa"] : []),
      "networkmanager",
      "sudo",
      "pipewire",
      { Plasma: "plasma-desktop", GNOME: "gnome-shell", Xfce: "xfce4-panel" }[
        a.desktop
      ],
      "nano",
      ...(a.desktop === "Plasma" && a.flavor === "plasma-meta"
        ? ["plasma-meta"]
        : []),
      ...(a.extras === "zip" ? ["zip"] : []),
    ]),
  ];
  s.pending = null;
  return true;
}
