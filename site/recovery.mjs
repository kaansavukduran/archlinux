// Bounded, deterministic transcripts. Nothing typed here is executed or saved.
const shell = "[ada@atolye ~]$";
const usb = "root@archiso ~ #";
const disk = "[root@archiso /]#";
const command = (title, why, cmd, output, prompt = shell) => ({
  title,
  why,
  cmd,
  output,
  prompt,
});
const choice = (title, why, choices, output, env = "Terminal") => ({
  title,
  why,
  choices,
  output,
  env,
});
const full = "sudo pacman -Syu";
const syncHelp =
  "pacman paketleri yönetir. -Syu hem listeyi yeniler hem de tüm sistemi birlikte günceller. sudo yönetici izni ister. Burada parola girme.";
const cache = "/var/cache/pacman/pkg/notluk-1.3-1-x86_64.pkg.tar.zst";
const conf = "/etc/mkinitcpio.conf";
const hooks =
  "HOOKS=(base systemd autodetect microcode modconf kms keyboard sd-vconsole block filesystems fsck)";
const bad = hooks.replace("block", "blok");
const silent = "Komut sessizce tamamlandı.";
export const recoveryCases = [
  {
    title: "İndirme yarıda kaldı",
    goal: "Yeni paket listesi geldi ama sunucuda dosya bulunamadı. Tam güncellemeyi güvenle bitir.",
    start:
      "$ sudo pacman -Syu\n:: Synchronizing package databases...\n:: Retrieving packages...\nerror: failed retrieving file 'nano-9.3-1-x86_64.pkg.tar.zst' from a.example: 404\nErrors occurred, no packages were upgraded.",
    sources: ["Pacman", "Mirrors", "System_maintenance"],
    steps: [
      choice(
        "Son satır ne anlatıyor?",
        "Paket, bir programın kurulacak dosyalarını içerir. 404, istenen dosyanın o adreste bulunamadığını söyler. Bu hata hangi aşamada oldu?",
        [
          [
            "installed",
            "nano kuruldu, açılamıyor",
            "no packages were upgraded, hiçbir paketin yükseltilmediğini söylüyor.",
          ],
          ["fetch", "Paket indirilemedi, kurulum başlamadı"],
          [
            "network",
            "Bilgisayarın interneti tamamen kesildi",
            "Sunucudan 404 yanıtı aldın. Burada önce dosyanın kaynağını denetle.",
          ],
        ],
        "Yeni liste indirildi. Kurulu sürüm hâlâ eski olabilir.",
      ),
      command(
        "Kurulu olanı sorgula",
        "-Q, kendi diskindeki paket kaydını okur. nano, metin düzenleyicisinin adı.",
        "pacman -Q nano",
        "nano 9.2-1",
      ),
      command(
        "Paket listesini karşılaştır",
        "-Si, son alınan depo listesindeki bilgiyi gösterir. Kurulu sürüm 9.2-1 idi.",
        "pacman -Si nano",
        "Repository  : core\nName        : nano\nVersion     : 9.3-1\n\nKurulu      9.2-1\nListedeki   9.3-1",
      ),
      choice(
        "Hangi sunucuya geçersin?",
        "Ayna, aynı paketleri sunan başka bir sunucudur. Arch ayna durumu sayfasının bu örneğinde tamamlanma ve son eşitleme zamanına bak. Adresler kurgusal. Liste yedeklendi. Seçtiğin aynayı /etc/pacman.d/mirrorlist içinde ilk sıraya taşıyacağız.",
        [
          [
            "old",
            "a.example · %72 · 19 saat önce",
            "Bu ayna 404 verdi ve geriden geliyor. Tam bir eşleşme ara.",
          ],
          ["fast", "b.example · %100 · 5 dakika önce"],
          [
            "empty",
            "İmza kontrolünü kapat",
            "İmza, paketin kaynağını denetler. Kapatmak eksik dosyayı getirmez.",
          ],
        ],
        "/etc/pacman.d/mirrorlist\nServer = https://b.example/$repo/os/$arch\n\nGüncel ayna ön sırada. Örnek duyurular, yedek ve boş alan kontrol edildi.",
        "Arch · Ayna durumu",
      ),
      command(
        "Tam güncellemeyi yeniden başlat",
        "Sadece nano’yu kurarsan diğer parçalar eski kalabilir. " + syncHelp,
        full,
        ":: Starting full system upgrade...\nPackages (2) nano-9.3-1  tree-2.3.2-1\n:: Proceed with installation? [Y/n]",
      ),
      choice(
        "İşlem listesini denetle",
        "İki paketin birlikte yüklenmesi bekleniyor. Bu bilgisayarda ön kontroller yapıldı. Gerçek bir yükseltmede beklemediğin bir değişiklik görürsen n ile dur.",
        [
          ["cancel", "n · İptal et ve komuta dön"],
          ["yes", "y · İki paketi de güncelle"],
        ],
        "(2/2) checking keys in keyring\n(2/2) checking package integrity\n(1/2) upgrading nano\n(2/2) upgrading tree\n:: Running post-transaction hooks...",
      ),
      command(
        "İki sürümü de doğrula",
        "İndirme hatasının giderildiğini paket kayıtlarından kontrol et. Bu kez iki adı birlikte sorguluyorsun.",
        "pacman -Q nano tree",
        "nano 9.3-1\ntree 2.3.2-1",
      ),
      choice(
        "İndirme sorunu çözüldü mü?",
        "Kurulum listesindeki nano 9.3-1 ve tree 2.3.2-1 ile terminal çıktısını karşılaştır.",
        [
          [
            "again",
            "Eski nano sürümü duruyor",
            "İlk çıktıda 9.2-1 vardı. Son çıktının ikinci sütununa bak.",
          ],
          ["both", "İki paket de beklenen sürümde"],
        ],
        "✓ nano 9.3-1\n✓ tree 2.3.2-1",
      ),
    ],
    result:
      "Eksik dosya için güncel aynaya geçtin. Liste yenilendikten sonra tek paketi öne çekmeden bütün işlemi tamamladın.",
  },
  {
    title: "Yeni sürüm açılmıyor",
    goal: "Bir uygulamanın son çalışan paketine geçici olarak dön. Hata düzelince güncel sürüme geri gel.",
    start:
      "[ada@atolye ~]$ notluk\nError: unable to render document\n\nÖrnek geliştirici bildirimi\nnotluk 1.4-1 · Açılış hatası doğrulandı\nDosya biçimi değişmedi.",
    sources: ["Downgrading_packages", "Pacman"],
    steps: [
      command(
        "Güncellemenin izini bul",
        "Notluk bu atölyenin kurgusal, bağımsız çizim uygulaması. grep, günlükten istediğin sözcüğün geçtiği satırları getirir. Parantez içinde önceki ve sonraki sürümü bul.",
        "grep notluk /var/log/pacman.log",
        "[10:04] [ALPM] installed notluk (1.3-1)\n[15:08] [ALPM] upgraded notluk (1.3-1 -> 1.4-1)",
      ),
      choice(
        "Son çalışan sürümü seç",
        "Okun solu eski sürüm. Bu sanal bilgisayarda kayıtlı çizimlerin ayrı kopyası açıldı, uygulama kapatıldı.",
        [
          ["latest", "1.4-1", "Okun sağında hatanın başladığı sürüm duruyor."],
          ["stable", "1.3-1"],
        ],
        "Kurulu   1.4-1\nHedef    1.3-1",
      ),
      command(
        "Önbelleği incele",
        "Önbellek, daha önce indirilen paketleri tutar. ls burada notluk ile başlayan dosyaları listeliyor. .sig, dosyanın imzasıdır.",
        "ls /var/cache/pacman/pkg/notluk*",
        cache + "\n" + cache + ".sig\n" + cache.replace("1.3", "1.4"),
      ),
      choice(
        "Geri dönüş için sınır koy",
        "Bu örnekte eski paketin imzası güvenilir anahtarla doğrulandı. Bağımlılık yani gereken diğer yazılımlar değişmedi. Hangi kapsam uygun?",
        [
          [
            "all",
            "Tüm sistem kütüphanelerini eskiye döndür",
            "Bir kütüphaneyi birçok program paylaşabilir. Uyumsuz sürüm başka programları bozabilir.",
          ],
          ["app", "Yalnızca doğrulanmış bağımsız paketi dene"],
          [
            "random",
            "Sürümü aynı görünen rastgele bir dosya kur",
            "Aynı ad, güvenilir kaynak anlamına gelmez. Güvenilir ve doğrulanmış paket gerekir.",
          ],
        ],
        "✓ notluk 1.3-1 · x86_64\n✓ İmza ve bağımlılıklar doğrulandı\n✓ Kopya açıldı",
      ),
      command(
        "Yerel paketi hazırla",
        "-U, dosya yoluyla kurulum başlatır. file:// önekiyle önbellekteki paketi gösteriyoruz. Bu yolu yalnızca bu örnekte kullan. Çekirdek ve ortak kütüphanelerin birlikte değerlendirilmesi gerekir.",
        "sudo pacman -U file://" + cache,
        "warning: downgrading package notluk (1.4-1 => 1.3-1)\nPackages (1) notluk-1.3-1\n:: Proceed with installation? [Y/n]",
      ),
      choice(
        "Yönü ve paket sayısını oku",
        "downgrading eski sürüme dönüldüğünü anlatır. Onaylamadan önce hedefi oku.",
        [
          ["cancel", "n · İptal et ve komuta dön"],
          [
            "bad",
            "Birden fazla paket değişecek",
            "Packages (1) tek paketi gösterir.",
          ],
          ["approve", "y · Yalnız notluk 1.3-1’e dön"],
        ],
        "(1/1) downgrading notluk",
      ),
      command(
        "Uygulamayı yeniden aç",
        "Sürüm değişikliği zaten açık bir süreci değiştirmez. Yeni bir süreç başlatıp deneme dosyasına bak.",
        "notluk deneme.svg",
        "Notluk 1.3-1\ndeneme.svg · Çizim açıldı",
      ),
      choice(
        "Geçici çözümü kalıcı bırakma",
        "İki gün sonra dağıtımcı hatayı düzeltti. Düzeltme 1.4-2 sürümünde. Duyuruları, boş alanı ve yedekleri kontrol ettin. Ne yaparsın?",
        [
          [
            "hold",
            "Eski sürümü süresiz sabitle",
            "Kalıcı olarak güncellemeleri engellemek uyumsuzluklara yol açabilir. Düzeltmeyi doğrula.",
          ],
          ["fix", "Çizimi kapat ve tam güncellemeye dön"],
        ],
        "Yeni depo sürümü · notluk 1.4-2\nBekleyen düzeltme · açılış hatası",
      ),
      command(
        "Güncellemeye dön",
        syncHelp,
        full,
        "Packages (1) notluk-1.4-2\n:: Proceed with installation? [Y/n]",
      ),
      command(
        "Düzeltmeyi onayla",
        "Listede yalnız beklediğin düzeltme var. Onay için y, komuta dönmek için n yaz.",
        "y",
        "(1/1) upgrading notluk",
        "[Y/n]",
      ),
      command(
        "Aynı dosyayı yeni sürümde dene",
        "Paketin kurulmasının yanında, ilk hatanın tekrarlanmadığını da denetle.",
        "notluk deneme.svg",
        "Notluk 1.4-2\ndeneme.svg · Çizim açıldı",
      ),
    ],
    result:
      "Son çalışan sürümü günlükten buldun. Geçici geri dönüşün ardından tam güncellemeye döndün ve aynı çizimi düzeltilmiş sürümle açtın.",
  },
  {
    title: "Arch açılışta kaldı",
    goal: "Başlangıç dosyası eksik. Canlı USB’den kurulu sisteme girip son ayar değişikliğini geri al.",
    start:
      "Linux Boot Manager\nArch Linux\n\nFailed to open initrd: Not Found\n\\initramfs-linux.img",
    sources: ["Mkinitcpio", "Chroot", "Installation_guide"],
    steps: [
      choice(
        "İç diski silmeden geri dön",
        "initramfs, Linux’un diske erişirken kullandığı ilk araçları içerir. Bu bilgisayarda ayrı bir başlangıç dosyası eksik. Elimizde doğrulanmış bir Arch USB ve yedek var. Neyi başlatırsın?",
        [
          [
            "ssd",
            "Linux Boot Manager",
            "Aynı eksik dosyada takıldın. Bu sefer kurtarma için USB’yi başlat.",
          ],
          ["usb", "UEFI · Arch USB → Arch Linux install medium"],
          [
            "format",
            "Diski yeniden oluştur",
            "Diskin içeriğini kaybedersin. Mevcut sistemi kontrol etmek için USB’den aç.",
          ],
        ],
        "Welcome to Arch Linux!\nroot@archiso ~ #",
        "UEFI · Boot Menu",
      ),
      command(
        "Diskleri ayır",
        "USB’den çalışan geçici sistemdesin. -f, dosya sistemlerini ve bölüm kimliklerini gösterir. Bu örnekte Linux ext4, açılış bölümü FAT32. Adresleri kendi cihazına kopyalama.",
        "lsblk -f",
        "NAME         FSTYPE   LABEL     UUID\nnvme0n1\n├─nvme0n1p1  vfat     EFI       B713-09DD\n└─nvme0n1p2  ext4     ARCH      0a3d…c2ac\nsdb\n└─sdb1       iso9660  ARCH_USB",
        usb,
      ),
      command(
        "Kurulu Linux’u bağla",
        "Bağlamak dosyalara bir klasörden erişim sağlar. Bu örnekte ARCH etiketli ext4 bölümü önceden doğrulanmış, şifresiz tek Linux kökü. /mnt geçici çalışma klasörümüz.",
        "mount /dev/nvme0n1p2 /mnt",
        silent,
        usb,
      ),
      command(
        "Açılış bölümünün yerini doğrula",
        "Kurulu sistemin fstab dosyası, hangi bölümün hangi klasöre bağlanacağını listeler. Burada /boot satırının kimliğine bak.",
        "cat /mnt/etc/fstab",
        "UUID=0a3d…c2ac /     ext4 defaults 0 1\nUUID=B713-09DD /boot vfat defaults 0 2\n\nlsblk · nvme0n1p1    B713-09DD",
        usb,
      ),
      command(
        "Açılış bölümünü bağla",
        "Bu bilgisayarda EFI bölümü /boot altında olmalı. USB açısından bu klasör /mnt/boot. Bölüm bağlı olmazsa yeni dosya yanlış diske yazılabilir.",
        "mount /dev/nvme0n1p1 /mnt/boot",
        silent,
        usb,
      ),
      command(
        "İki bağlantıyı birlikte denetle",
        "findmnt, bağlı bölümleri gösterir. -R ile alt klasörleri de oku.",
        "findmnt -R /mnt",
        "TARGET       SOURCE          FSTYPE\n/mnt         /dev/nvme0n1p2  ext4\n└─/mnt/boot  /dev/nvme0n1p1  vfat",
        usb,
      ),
      command(
        "Komutların çalıştığı yeri değiştir",
        "arch-chroot ile kurulu sistemin araçlarına ve ayarlarına geç. Bundan sonra /mnt içindeki dosyalara / ile ulaşacaksın.",
        "arch-chroot /mnt",
        "[root@archiso /]#",
        usb,
      ),
      command(
        "Son hatayı bul",
        "tail günlükteki son satırları gösterir. Çekirdek kurulsa da onu başlatmaya yarayan dosyanın oluşturulması başarısız olabilir.",
        "tail -n 12 /var/log/pacman.log",
        "[ALPM] upgraded linux\n[ALPM] transaction completed\n[ALPM] running '90-mkinitcpio-install.hook'...\n[ALPM-SCRIPTLET] ==> ERROR: Hook 'blok' cannot be found\n[ALPM-SCRIPTLET] ==> Image generation FAILED",
        disk,
      ),
      command(
        "Son değişiklikle karşılaştır",
        "mkinitcpio başlangıç dosyasını üretir. HOOKS satırı kullanılacak araç gruplarını sıralar. diff, bu bilgisayarda önceden aldığımız çalışan kopyayla etkin dosyanın farkını gösterir.",
        "diff -u " + conf + ".onceki " + conf,
        "--- " + conf + ".onceki\n+++ " + conf + "\n-" + hooks + "\n+" + bad,
        disk,
      ),
      command(
        "Dosyayı aç",
        "nano basit bir metin düzenleyicisidir. Bu provada sadece hatalı satır görünecek.",
        "nano " + conf,
        bad,
        disk,
      ),
      choice(
        "Hatalı kelimeyi düzelt",
        "Eksiyle başlayan eski satırda block var. Yeni satırda blok yazılmış. Bu yazım hatasını örnek düzenleyicide geri al. Gerçekte nano’da Ctrl + O ve Enter ile kaydet, Ctrl + X ile çık. Başka makinedeki HOOKS satırını kopyalama.",
        [
          [
            "omit",
            "block ve blok kelimelerini kaldır",
            "Disk desteği eksik kalabilir. Önce bu sistemin çalışan kopyasına bak.",
          ],
          ["restore", "blok → block · Kaydet ve çık"],
          [
            "same",
            "blok olarak bırak",
            "Günlükte bulunamayan bileşenin adı blok. Önceki satırla yazımı karşılaştır.",
          ],
        ],
        "Kaydedildi · " + conf + "\n" + hooks,
        "nano · /etc/mkinitcpio.conf",
      ),
      command(
        "Başlangıç dosyasını yeniden oluştur",
        "Bu makinede yalnız linux çekirdeği ve standart önayar kurulu. -P tüm kurulu önayarları işler. Hata kalırsa yeniden başlatma.",
        "mkinitcpio -P",
        "==> Building image from preset: linux.preset\n==> Creating initcpio image: /boot/initramfs-linux.img\n==> Image generation successful",
        disk,
      ),
      command(
        "Dosya hedefte mi?",
        "ls -lh, boyutu okunabilir biçimde gösterir. Başarı mesajına ek olarak doğru konumu kontrol et.",
        "ls -lh /boot/initramfs-linux.img",
        "-rwxr-xr-x 1 root root 31M Dec 12 18:54 /boot/initramfs-linux.img",
        disk,
      ),
      command(
        "USB’ye geri dön",
        "Kurulu sistemdeki kabuğu kapat. Şimdi USB’de açık olan kabuğa dönüyorsun.",
        "exit",
        "exit",
        disk,
      ),
      command(
        "Hedef diski ayır",
        "umount bağlantıyı kaldırır. -R ile /mnt altındaki /boot da ayrılır. Gerçekte hata çıkarsa işlemi durdur ve açık dosyaları kontrol et.",
        "umount -R /mnt",
        silent,
        usb,
      ),
      choice(
        "İç diskten sınama yap",
        "İki bağlantı da ayrıldı. Yeniden başlatırken USB’yi çıkar ve kurulu sisteme dön.",
        [
          [
            "usb",
            "Arch USB",
            "Bu giriş tekrar geçici ortamı açar. İç diskin çalıştığını görmek için Linux Boot Manager’ı seç.",
          ],
          ["boot", "Yeniden başlat → Linux Boot Manager"],
        ],
        "Arch Linux\n[ OK ] Reached target Graphical Interface\nada · Oturum açıldı",
        "Yeniden başlatma",
      ),
      command(
        "Çalışan sistemi kanıtla",
        "Masaüstünde terminali açtın. / klasörünün kaynağını sorgula. USB mi, daha önce bağladığın Linux bölümü mü?",
        "findmnt -no SOURCE /",
        "/dev/nvme0n1p2",
      ),
      choice(
        "Son çıktıyı yorumla",
        "Başlangıçta ARCH etiketi nvme0n1p2 üzerinde, USB ise sdb1 üzerindeydi.",
        [
          ["internal", "Kurulu Arch iç diskten çalışıyor"],
          [
            "live",
            "Hâlâ USB’deyim",
            "Son yanıtın sonundaki p2, önceden bağladığın Linux bölümünü gösteriyor.",
          ],
        ],
        "✓ /dev/nvme0n1p2 → /\n✓ Arch oturumu açıldı",
      ),
    ],
    result:
      "USB’yi yalnızca kurtarma için kullandın. Bu sistemin önceki ayarına döndün, başlangıç dosyasını yeniden oluşturdun ve iç diskten açıldığını doğruladın.",
  },
];

const validId = (id) => Number.isInteger(id) && recoveryCases[id] !== undefined;
export function recoveryView(s) {
  const passed = recoveryCases.filter((_, i) => s.passed?.[i] === true).length;
  if (!validId(s.active)) return { passed };
  const c = recoveryCases[s.active];
  const index = s.positions?.[s.active];
  const at =
    Number.isInteger(index) && index >= 0 && index <= c.steps.length
      ? index
      : 0;
  return { passed, c, at, step: c.steps[at], last: c.steps[at - 1] };
}
function commandError(typed, cmd) {
  if (/\bpacman\s+-Sy+y?(?:\s|$)/.test(typed))
    return "Yalnızca listeyi yenileyip tek paket kurmak kısmi güncellemeye yol açabilir. Önce tam yükseltme için -Syu kullan.";
  if (/\b(mkfs|wipefs|dd|rm|fdisk|parted)\b/.test(typed))
    return "Dur. Bu onarımda disk silmeye, yeniden bölümlemeye veya dosya kaldırmaya gerek yok. Her şey olduğu gibi kaldı.";
  if (typed.startsWith("mount ")) {
    if (typed.includes("sdb"))
      return "Bu örnekte sdb USB belleği gösterir. İç diskin bölümünü ve hedef klasörü kontrol et.";
    return "Hedef bağlanmadı. Bu makinede p2 kök bölümü /mnt altına, p1 açılış bölümü /mnt/boot altına gelir.";
  }
  if (typed === "mkinitcpio -P")
    return "Önce hedef /boot bölümünü, içinde bulunduğun ortamı ve ayar dosyasını kontrol et.";
  if (typed.startsWith("sudo pacman -U"))
    return "Eski paketin adı ve sürümü tam eşleşmeli. Başka paketleri değiştirmedik.";
  if (typed.startsWith("$") || typed.startsWith("#"))
    return "Başlangıçtaki $ veya # işaretini terminal zaten yazar. Yalnızca komutu gir.";
  if (cmd === "y")
    return "Bu örnekte onay için küçük y yaz. Vazgeçmek için bir adım geri git.";
  return "Komut bu adımla eşleşmedi. Büyük harflere, boşluklara ve yola bak. Örneğe dokunarak satırı doldurabilirsin.";
}
export function recoveryStep(s, action, value) {
  const v = recoveryView(s);
  if (action === "case" && validId(value)) {
    s.active = value;
    return "";
  }
  if (action === "list") {
    delete s.active;
    return "";
  }
  if (!v.c) return "Önce bir arıza seç.";
  const { at, c, step } = v;
  let next = at;
  if (action === "again" && !step) next = 0;
  else if (action === "back" && at) next--;
  else if (action === "command" && step?.cmd && typeof value === "string") {
    const typed = value.trim().replace(/\s+/g, " ");
    if (step.cmd === "y" && typed.toLowerCase() === "n")
      return recoveryStep(s, "back");
    if (typed !== step.cmd) return commandError(typed, step.cmd);
    next++;
  } else if (action === "choose" && step?.choices) {
    const entry = step.choices.find((row) => row[0] === value);
    if (!entry) return "Bu ekrandaki seçeneklerden birini seç.";
    if (entry[0] === "cancel") return recoveryStep(s, "back");
    if (entry[2]) return entry[2];
    next++;
  } else return "Bu ekrandaki işlemi tamamla.";
  s.positions ??= {};
  s.positions[s.active] = next;
  if (next === c.steps.length) {
    s.passed ??= {};
    s.passed[s.active] = true;
  }
  return "";
}

const esc = (str) =>
  String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (id, text, cls = "") =>
  `<button type="button" data-rec="${id}" class="${cls}">${esc(text)}</button>`;
function home(s, passed) {
  return `<div class="rc-list"><h1 tabindex="-1">Bozulan sistemi geri getir</h1><p>Her alıştırma başka bir sanal bilgisayar. Hatayı oku, nedeni araştır, bir düzeltme yap ve işe yaradığını kontrol et. Kendi cihazın ve dosyaların değişmez.</p>
 ${recoveryCases
   .map((c, i) => {
     const n = s.positions?.[i] || 0;
     const status =
       n === c.steps.length ? "Sonucu gör" : n ? "Devam et" : "Başla";
     return `<article><span>${i + 1}</span><div><h2>${c.title}</h2><p>${c.goal}</p><small>${s.passed?.[i] ? "✓ Tamamlandı · " : ""}${n} / ${c.steps.length} adım</small></div>${button("case-" + i, status + " →", "rc-main")}</article>`;
   })
   .join("")}
 ${passed === 3 ? '<p class="rc-done">✓ Üç arızayı da çözdün ve sonuçları doğruladın.</p>' : ""}
 </div>`;
}
function transcript(c, at) {
  const last = c.steps[at - 1];
  if (!last) return esc(c.start);
  const header = last.cmd
    ? last.prompt + " " + last.cmd
    : last.choices.find((a) => a[0] !== "cancel" && !a[2])[1];
  return `<span>${esc(header)}</span>\n${esc(last.output)}`;
}
function exercise(s, { c, at, step, passed }) {
  const shellId = step?.prompt;
  const context =
    shellId === usb
      ? "Canlı USB"
      : shellId === disk
        ? "Kurulu disk · chroot"
        : shellId === "[Y/n]"
          ? "Pacman"
          : step?.env || "Terminal";
  const help = step?.cmd
    ? `<button type="button" data-rec="copy" class="rc-example"><small>Örneği satıra aktar ↓</small><code>${esc(step.cmd)}</code></button>`
    : "";
  const interaction = step?.cmd
    ? `<form><label for="rc-input">${esc(step.prompt)}</label><div><input id="rc-input" aria-label="Komut satırı" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" maxlength="200"><button class="rc-run">Çalıştır ↵</button></div></form>`
    : step
      ? `<div class="rc-options">${step.choices.map(([id, label]) => button("pick-" + id, label)).join("")}</div>`
      : "";
  const title =
    step?.title ||
    (passed === 3 ? "Üç arızayı da çözdün" : "Onarımı doğruladın");
  const later = recoveryCases.findIndex((_, i) => !s.passed?.[i]);
  const footer = !step
    ? (later >= 0
        ? button("case-" + later, "Sıradaki arıza →", "rc-main")
        : button("list", "Tüm sonuçları gör", "rc-main")) +
      button("again", "Bu arızayı yeniden dene")
    : (at ? button("back", "← Bir adım geri") : "") +
      button("list", "Arıza listesi");
  return `<div class="rc-strip"><span>${s.active + 1} · ${c.title}</span><span>${at} / ${c.steps.length} adım</span></div>
 <progress value="${at}" max="${c.steps.length}" aria-label="Tamamlanan adımlar"></progress>
 <div class="rc-grid"><div><h1 tabindex="-1">${step ? "" : "✓ "}${title}</h1><p>${step?.why || c.result}</p>${help}
 <details><summary>Önceki işlemler ve kaynaklar</summary>
 <p>${c.goal}</p>${
   at
     ? `<div class="rc-past">${c.steps
         .slice(0, at)
         .map(
           (item, i) =>
             `<details><summary>${i + 1} · ${item.title}</summary><pre>${transcript(c, i + 1)}</pre></details>`,
         )
         .join("")}</div>`
     : ""
 }
 <p>Bu bilgisayarın çıktıları kısaltılmış örneklerdir. Gerçek disk adları, ayarlar ve sürümler değişir.</p>
 ${c.sources.map((t) => `<a target="_blank" rel="noopener" href="https://wiki.archlinux.org/title/${t}">ArchWiki · ${t.replaceAll("_", " ")} ↗</a>`).join("")}</details></div>
 <div class="rc-terminal"><div class="rc-env">${esc(context)}<span>Sanal bilgisayar</span></div>
 <div class="rc-panel"><pre aria-label="Son çıktı">${transcript(c, at)}</pre>${interaction}
 <div role="alert"></div></div></div></div>
 <div class="rc-foot">${footer}</div>`;
}
export function mountRecovery(container, { state: s, save, exit, complete }) {
  const root = document.createElement("section");
  root.className = "rc-lab";
  root.setAttribute("aria-label", "Sistem onarımı");
  container.replaceChildren(root);
  function draw() {
    const v = recoveryView(s);
    root.innerHTML = `<div class="rc-bar">${button("exit", "← Derse dön")}<strong>Sistem onarımı</strong><span>${v.passed} / 3 arıza</span></div>${v.c ? exercise(s, v) : home(s, v.passed)}`;
    root.querySelector("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function act(name, value) {
    const before = recoveryView(s).passed;
    const error = recoveryStep(s, name, value);
    if (error) {
      const alert = root.querySelector('[role="alert"]');
      alert.textContent = error;
      alert.scrollIntoView({ block: "nearest" });
      return;
    }
    if (before < 3 && recoveryView(s).passed === 3) complete("recovery");
    save();
    draw();
  }
  root.addEventListener("click", (event) => {
    const id = event.target.closest("[data-rec]")?.dataset.rec;
    if (!id) return;
    if (id === "exit") return exit();
    if (id === "copy") {
      const input = root.querySelector("input");
      input.value = recoveryView(s).step.cmd;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      root.querySelector(".rc-run").focus();
      return;
    }
    if (id.startsWith("case-")) return act("case", Number(id.slice(5)));
    if (id.startsWith("pick-")) return act("choose", id.slice(5));
    act(id);
  });
  root.addEventListener("input", () => {
    root.querySelector('[role="alert"]').textContent = "";
  });
  root.addEventListener("submit", (event) => {
    event.preventDefault();
    act("command", root.querySelector("input").value);
  });
  draw();
}
