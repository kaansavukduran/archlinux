// Single-disk UEFI/GPT training image. All sizes are in MiB. No disk access.
const C = 510 * 1024;
export function startDual() {
  return {
    step: "guard",
    path: [],
    size: 0,
    draft: "",
    applied: false,
    arch: false,
    windows: false,
  };
}
export function diskLayout(s) {
  const size = s.size;
  const root =
    s.applied || ["mount", "efi", "loader", "review"].includes(s.step);
  return [
    { id: "efi", tag: "p1", name: "EFI · FAT32", mib: 1024 },
    { id: "msr", tag: "p2", name: "Microsoft ayrılmış alanı", mib: 16 },
    { id: "win", tag: "p3", name: "Windows (C:) · NTFS", mib: C - size },
    ...(size
      ? [
          root
            ? {
                id: "linux",
                tag: "p5",
                name: s.applied ? "Arch · ext4" : "Arch · yeni bölüm planı",
                mib: size,
              }
            : { id: "free", tag: "—", name: "Ayrılmamış", mib: size },
        ]
      : []),
    { id: "recovery", tag: "p4", name: "Windows kurtarma", mib: 1008 },
  ];
}
const wrongPartition = {
  efi: "EFI bölümünde Windows’un açılış dosyaları var. Bu bölümü koru.",
  msr: "Windows bu küçük alanı bölüm yönetimi için ayırdı. Değiştirme.",
  recovery: "Kurtarma araçlarını Windows’u onarmak için sakla.",
  win: "Windows ile dosyaların burada. Bu bölümün dışında ayırdığın boş alanı seç.",
};
function validSize(value) {
  if (
    !["number", "string"].includes(typeof value) ||
    !/^\d{1,6}$/.test(String(value))
  )
    return false;
  const n = Number(value);
  return n >= 65536 && n <= 163840 && n % 1024 === 0;
}
const phases = [
  "Windows’u hazırla",
  "Yer ayır",
  "Arch’ı yerleştir",
  "İki sistemi dene",
];
// [section, title, task, simulated window title, [command, caption, destination, optional feedback]]
const steps = {
  guard: [
    0,
    "Windows’u da kullanmak istiyorum",
    "Bu ayrı provada açılışta Windows veya Arch’ı seçebileceksin. İlk bilgisayarda BitLocker, Windows dosyalarını şifreliyor. Açılış değişirse kurtarma anahtarı istenebilir. Bu örnekte devam etmek güvenli mi?",
    "Windows · Cihaz şifrelemesi",
    [
      [
        "risk",
        "Yedek var, kuruluma geç",
        null,
        "Yedek dosyayı kurtarabilir ama şifreli diski açamaz. Kurtarma anahtarı bulunana kadar bu bilgisayarda dur.",
      ],
      ["stop", "Dur ve hazır bir deneme bilgisayarına geç", "power"],
    ],
  ],
  power: [
    0,
    "Tam kapanmayı hazırla",
    "Bu ikinci bilgisayarda yedek denenmiş ve şifreleme kapalı. Hızlı Başlat, kapatırken oturumun bir kısmını diskte saklar. Başka bir sistem diske yazarsa veri bozulabilir. Önce bu riski gider.",
    "Deneme bilgisayarı · Güç seçenekleri",
    [
      ["power", "Hızlı Başlat ve hazırda bekletmeyi kapat", "drives"],
      [
        "sleep",
        "Uyku moduna geç",
        null,
        "Uyku açık oturumu korur. Diskte işlem yapmadan önce açık dosyaları kaydet ve tam kapanmaya hazırlan.",
      ],
    ],
  ],
  drives: [
    1,
    "Windows’un içinden yer ayır",
    "Başlat’a sağ tıklayıp Disk Yönetimi’ni açtık. Disk tek fiziksel aygıt, bölümler ise üzerinde ayrılmış alanlardır. Windows’un kurulu olduğu C: bölümüne sağ tıkla. Burada dokunmak veya Enter da aynı menüyü açar.",
    "Disk Yönetimi · Disk 0",
    [],
  ],
  menu: [
    1,
    "C: bölümünün sınırını değiştir",
    "Bu örnekte C: içindeki dosyalar korunacak. Küçültme, bölümün sonundan kullanılabilir alanı geri verir. Silme veya biçimlendirme Windows’u kaybettirir.",
    "Disk Yönetimi · Windows (C:)",
    [
      [
        "extend",
        "Birimi Genişlet…",
        null,
        "Genişletmek C: için daha çok alan ister. Arch’a yer açmak için küçült.",
      ],
      ["shrink", "Birimi Küçült…", "shrink"],
      [
        "remove",
        "Birimi Sil…",
        null,
        "Bu işlem Windows’u ve belgeleri silebilir. Silme seçeneğini kullanmadan bölümü küçült.",
      ],
    ],
  ],
  shrink: [
    1,
    "Arch’a ne kadar yer verirsin?",
    "Kutunun istediği değer C: bölümünden çıkarılacak miktardır. Bu alıştırmada 64 ile 160 GiB arasında tam sayı seç. 1 GiB için kutuya 1024 yazılır. Gerçek sınır, diskteki taşınamayan dosyalara göre değişir.",
    "Küçült · C:",
    [["resize", "Küçült", "gap"]],
  ],
  gap: [
    1,
    "Yeni boşluğu tanı",
    "Siyah şerit ayrılmamış alanı gösterir. Henüz bir bölüme ait olmayan bu alanı Arch kullanacak. Windows’ta yeni bir sürücü oluşturursan alan yeniden dolmuş olur.",
    "Disk Yönetimi · Değişiklik uygulandı",
    [
      [
        "volume",
        "Yeni Basit Birim…",
        null,
        "Buna Windows sürücü harfi verme. Arch için alanı ayrılmamış bırak.",
      ],
      ["leave", "Ayrılmamış bırak ve Windows’u tamamen kapat", "usb"],
    ],
  ],
  usb: [
    2,
    "Aynı açılış biçimini kullan",
    "Hazırladığımız Arch USB belleği takılı. Bu bilgisayar Windows’u UEFI ile açıyor. İki sistemi aynı menüden seçebilmek için belleğin UEFI girişini bul.",
    "Boot Menu · Tek seferlik seçim",
    [
      [
        "windows",
        "Windows Boot Manager",
        null,
        "Bu kayıt iç diskteki Windows’u başlatır. Şimdi USB belleği açacaksın.",
      ],
      ["uefi", "UEFI: ATOLYE USB · 16 GiB", "layout"],
      [
        "legacy",
        "Legacy: ATOLYE USB",
        null,
        "Bu eski BIOS biçimidir. Windows burada UEFI ile açılıyor. UEFI yazan USB girişini seç.",
      ],
    ],
  ],
  layout: [
    2,
    "Yeni bölümü nereye açarsın?",
    "USB’den geçici Arch açıldı. Açılış denetimi 64 bit UEFI gösteriyor. Windows’ta ayırdığın alanı boyutuyla eşleştir. Bu elle bölümleme provasında seçimin, sen onaylayana kadar yalnızca bir plan.",
    "Elle bölümleme · /dev/nvme0n1",
    [],
  ],
  mount: [
    2,
    "Arch’ın kökünü bağla",
    "Yeni bölüm p5 adını aldı. Kök dizin /, Arch’ın dosyalarının başladığı yer. Sadece yeni bölümü ext4 adlı Linux dosya sistemiyle hazırlayıp köke bağlayacağız. Kurulum sırasında bu klasör /mnt altında görünür.",
    "Yeni bölüm · /dev/nvme0n1p5",
    [
      [
        "home",
        "ext4 → /home",
        null,
        "/home kişisel klasörler içindir. Sistem dosyalarının kendisine hâlâ bir kök gerekiyor.",
      ],
      ["root", "ext4 → /", "efi"],
      [
        "useboot",
        "FAT32 → /boot",
        null,
        "Açılış için hazır bir EFI bölümü var. p5’i sistem dosyalarının kökü olarak ayır.",
      ],
    ],
  ],
  efi: [
    2,
    "Windows’un açılış dosyalarını koru",
    "EFI sistem bölümü (ESP) bilgisayarı başlatan dosyaları tutar. Bu örnekte p1 üzerinde iki sisteme yetecek boş alan doğrulandı. p1’i /boot klasörüne bağla. Biçimlendirme, eski dosya sistemini siler.",
    "Var olan EFI · /dev/nvme0n1p1",
    [
      [
        "format",
        "FAT32 olarak biçimlendir → /boot",
        null,
        "EFI bölümünü biçimlendirirsen Windows Boot Manager kaybolur. Bu provada yazma durduruldu. Mevcut FAT32 dosya sistemini koru.",
      ],
      ["esp", "Mevcut FAT32’yi koru → /boot", "loader"],
      [
        "skip",
        "EFI alanı yetersizse de devam et",
        null,
        "Yer yetersizse gerçek kurulumu durdur. Ayrı bir açılış bölümü veya başka bir düzen gerekebilir. Windows’un bölümünü silme.",
      ],
    ],
  ],
  loader: [
    2,
    "İki sistemi nasıl başlatacaksın?",
    "Açılış yöneticisi, çalışacak sistemi seçtiğin menüyü gösterir. Bu örnekte systemd-boot, kendi EFI bölümünde bulunan Windows Boot Manager’ı bulabilir. Windows’un dosyaları yerinde kalmalı.",
    "UEFI · Açılış yöneticisi",
    [
      [
        "bios",
        "Eski BIOS için açılış kodu",
        null,
        "Bu bilgisayar UEFI ile açıldı. İki sistem için de aynı EFI düzenini kullan.",
      ],
      ["systemd", "systemd-boot · Aynı EFI bölümünü kullan", "review"],
      [
        "winonly",
        "Yalnız Windows Boot Manager",
        null,
        "Bu örnekte Windows’un yöneticisi Arch’ı başlatacak bir kayıt içermiyor.",
      ],
    ],
  ],
  review: [
    2,
    "Son kez kontrol et",
    "Yalnızca yeni p5 biçimlendirilmeli. EFI’de mevcut dosyalar kalacak, Linux’un açılış dosyaları eklenecek. Tüm diski silen otomatik düzeni bu senaryoda kullanma. Paket ve kullanıcı adımlarını burada kısaltıyoruz.",
    "Yazma öncesi · Plan özeti",
    [
      ["edit", "Planı düzelt", "mount"],
      ["apply", "Planı sanal diske uygula", "firmware"],
    ],
  ],
  firmware: [
    3,
    "Neden yine Windows açıldı?",
    "Kurulum bitti, USB’yi çıkardın. Bu örnekte Windows ilk sırada kaldı. Arch kaybolmuş olmayabilir. Yeniden başlatıp tek seferlik açılış menüsüne girdin. Linux’un yöneticisini bul.",
    "UEFI · Boot Menu",
    [
      [
        "windows",
        "Windows Boot Manager",
        null,
        "Bu giriş yine doğrudan Windows’u açtı. Yeniden başlattık. Linux Boot Manager satırını dene.",
      ],
      ["linuxBoot", "Linux Boot Manager", "choose"],
      [
        "again",
        "Diski yeniden bölümle",
        null,
        "Burada iki açılış kaydı da görünüyor. Bölümlemeyi tekrarlamak veri kaybettirebilir.",
      ],
    ],
  ],
  choose: [
    3,
    "Açılış menüsünü dene",
    "Bu örnekte menü görünür olacak şekilde ayarlandı. İki sistemi ayrı ayrı açıp birer kanıt bul. İşaretli satırlar daha önce kontrol ettiklerini gösterir.",
    "systemd-boot · Açılış seçimi",
    [
      ["arch", "Arch Linux", "arch"],
      ["windows", "Windows Boot Manager", "windows"],
    ],
  ],
  arch: [
    3,
    "Kök bölümünü doğrula",
    "Arch açıldı. findmnt, hangi bölümü hangi klasörde kullandığını gösterir. Çıktıda / satırının karşısındaki aygıtı seç. /boot satırını da planınla karşılaştır.",
    "Terminal · ada@arch",
    [
      [
        "p1",
        "/dev/nvme0n1p1",
        null,
        "Bu satır /boot için. Burada EFI dosyaları var. Sadece / yazan satırı oku.",
      ],
      ["p5", "/dev/nvme0n1p5", "restart"],
    ],
  ],
  windows: [
    3,
    "Windows belgeleri hâlâ orada mı?",
    "Windows’un oturum açma ekranına ulaştın. Deneme hesabı açıldı. Kurulumdan önceki gezi notunu açarak dosyanın içeriğinin hâlâ okunabildiğini doğrula.",
    "Dosya Gezgini · Belgeler",
    [
      [
        "desktop",
        "Masaüstü göründü, yeter",
        null,
        "Oturum açıldı ama henüz dosyanın içeriğini görmedin. gezi.txt dosyasını aç.",
      ],
      ["document", "gezi.txt dosyasını aç", "restart"],
    ],
  ],
  restart: [
    3,
    "Bir sistem daha kaldı",
    "İlk açılış kontrolü geçti. Bir sistemi doğrulamak diğerinin de çalıştığını göstermez. İkinci sistem için aynı açılış menüsüne dön.",
    "Açılış kontrolü",
    [["restart", "Yeniden başlat → Linux Boot Manager", "choose"]],
  ],
  done: [
    3,
    "İki sistem de açıldı",
    "Windows belgesini açtın ve Arch’ın doğru bölümden çalıştığını gösterdin. Ana derse döndüğünde yine ayrı bir boş diske kurulum yapacaksın. Gerçek diskte bölüm numaraları, boş alan, şifreleme ve açılış kayıtları değişir.",
    "Çift açılış · Prova tamamlandı",
    [],
  ],
};
function options(s) {
  if (["drives", "layout"].includes(s.step)) {
    const target = s.step === "drives" ? "win" : "free";
    return diskLayout(s).map((p) => [
      p.id,
      p.name,
      p.id === target ? (target === "win" ? "menu" : "mount") : null,
      wrongPartition[p.id],
    ]);
  }
  return steps[s.step][4];
}
function restore(s, source) {
  for (const key of Object.keys(s)) delete s[key];
  Object.assign(s, source);
}
function canBack(s) {
  return !s.applied && !["gap", "guard", "power"].includes(s.step);
}
export function dualAct(s, key, value) {
  if (key === "retry" && s.step === "done") {
    restore(s, startDual());
    return "";
  }
  if (key === "back" && canBack(s)) {
    restore(s, resumeDual({ path: s.path.slice(0, -1) }));
    return "";
  }
  const row = options(s).find((r) => r[0] === key);
  if (!row) return "Bu adımın seçeneklerini kullan.";
  if (!row[2]) return row[3];
  if (key === "resize") {
    if (!validSize(value))
      return "64–160 GiB için 65536 ile 163840 arasında, 1024’ün katı olan bir değer yaz. Örneğin 96 GiB için 98304 gir.";
    s.size = Number(value);
    s.draft = String(s.size);
  }
  if (s.step === "choose" && s[key])
    return "Bu sistemi zaten denedin. Diğer satırı aç.";
  if (key === "apply") s.applied = true;
  if (key === "p5") s.arch = true;
  if (key === "document") s.windows = true;
  // Editing the plan starts from its last safe checkpoint, without growing history.
  if (key === "edit") {
    s.path = s.path.slice(
      0,
      s.path.findIndex(([k]) => k === "root"),
    );
  } else s.path.push(key === "resize" ? [key, s.size] : [key]);
  s.step = s.arch && s.windows ? "done" : row[2];
  return "";
}
export function resumeDual(raw) {
  const s = startDual();
  if (Array.isArray(raw?.path)) {
    for (const event of raw.path.slice(0, 32)) {
      if (
        !Array.isArray(event) ||
        !options(s).some((r) => r[0] === event[0]) ||
        dualAct(s, ...event.slice(0, 2))
      )
        break;
    }
  }
  if (
    s.step === "shrink" &&
    typeof raw?.draft === "string" &&
    /^\d{0,6}$/.test(raw.draft)
  )
    s.draft = String(raw.draft);
  return s;
}

const sizeLabel = (n) => (n % 1024 === 0 ? n / 1024 + " GiB" : n + " MiB");
const button = (key, text, cls = "") =>
  `<button type="button" data-dual="${key}" class="${cls}">${text}</button>`;
function disk(s, interactive = false) {
  const parts = diskLayout(s);
  const bar = parts
    .map((p) => `<i class="db-${p.id}" style="flex-grow:${p.mib}"></i>`)
    .join("");
  const rows = parts
    .map((p) => {
      const contents = `<i class="db-${p.id}" aria-hidden="true"></i><span>${p.tag}</span><strong>${p.name}</strong><b>${sizeLabel(p.mib)}</b>`;
      return interactive
        ? button(p.id, contents, "db-part")
        : `<div class="db-part">${contents}</div>`;
    })
    .join("");
  return `<div class="db-device">
 <div class="db-stats"><strong>Disk 0 · SSD</strong><span>512 GiB · GPT</span></div>
 <div class="db-bar" aria-hidden="true">${bar}</div>${rows}
 <small>Şeritler yaklaşık boyutları gösterir. Küçük bölümleri büyüttük. Windows p2’yi gizleyebilir.</small>
 </div>`;
}
function table(rows) {
  return `<dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
}
function preview(value) {
  return validSize(value)
    ? `<p>C: → <strong>${sizeLabel(C - Number(value))}</strong> · Ayrılmamış → <strong>${sizeLabel(Number(value))}</strong></p><div class="db-bar" aria-hidden="true"><i class="db-win" style="flex-grow:${C - Number(value)}"></i><i class="db-free" style="flex-grow:${Number(value)}"></i></div>`
    : `<p>Bir miktar seçince yeni dağılımı burada göreceksin.</p>`;
}
function resize(s) {
  return (
    table([
      ["Küçültmeden önceki toplam boyut", "522240 MB"],
      ["Kullanılabilir küçültme alanı", "163840 MB"],
    ]) +
    `<form class="db-shrink">
 <label for="db-mb">Küçültülecek alan miktarını MB olarak girin</label>
 <div class="db-entry"><input inputmode="numeric" id="db-mb" maxlength="6" value="${s.draft}" placeholder="Ör. 98304" autocomplete="off" aria-describedby="db-hint"><b>MB</b></div>
 <div class="db-sizes">${[64, 96, 128, 160].map((g) => `<button type="button" data-gib="${g}">${g} GiB</button>`).join("")}</div>
 <div id="db-hint" role="status">${preview(s.draft)}</div>
 <button type="submit" class="db-primary">Küçült</button></form>`
  );
}
function panel(s) {
  switch (s.step) {
    case "guard":
      return (
        `<div class="db-device-title">Windows 11 · Kişisel bilgisayar</div>` +
        table([
          ["C: · BitLocker", "Koruma açık"],
          ["Yedek · Harici disk", "Belge açıldı"],
          ["Kurtarma anahtarı", '<span class="db-risk">Bulunamadı</span>'],
        ]) +
        '<p class="db-aside">Gerçek anahtarını burada paylaşma. Bu provada gerçek diske erişim yok.</p>'
      );
    case "power":
      return table([
        ["Açılış", "UEFI · Secure Boot kapalı"],
        ["Disk 0", "512 GiB · GPT"],
        ["BitLocker", "Kapalı"],
        ["Ayrı yedek", "gezi.txt · Okundu"],
        ["Hızlı Başlat", "Açık"],
        ["Hazırda bekletme", "Açık"],
      ]);
    case "drives":
    case "layout":
      return disk(s, true);
    case "menu":
      return "<strong>Windows (C:) · 510 GiB · NTFS</strong><p>Sağlıklı · 213 GiB boş alan</p>";
    case "shrink":
      return resize(s);
    case "gap":
      return disk(s);
    case "usb":
      return "<p>Windows tamamen kapatıldı. Bellek takılı.</p>";
    case "mount":
      return `<pre>Yeni bölüm     nvme0n1p5
Boyut          ${sizeLabel(s.size)}
Önceki içerik  Ayrılmamış
Durum          Planlandı</pre>`;
    case "efi":
      return `<pre>nvme0n1p1    vfat    1 GiB
Boş alan     812 MiB
/EFI/Microsoft/Boot/bootmgfw.efi
</pre><p>Örnekte gereken ek alan 320 MiB.</p>`;
    case "loader":
      return "<pre>UEFI      64 bit\n/         p5 · ext4\n/boot     p1 · FAT32\nWindows   EFI kaydı bulundu</pre>";
    case "review":
      return table([
        ["Tüm diski sil", "Hayır"],
        ["p1 · EFI", "/boot · FAT32’yi koru"],
        ["p2, p3 ve p4", "Dokunma"],
        [
          "p5 · " + sizeLabel(s.size),
          '<strong class="db-risk">/ · ext4 ile biçimlendir</strong>',
        ],
        ["Açılış yöneticisi", "systemd-boot"],
      ]);
    case "firmware":
      return "<p>İç disk · USB çıkarıldı</p>";
    case "choose":
      return "<p>Linux Boot Manager</p>";
    case "arch":
      return `<pre>$ findmnt -no SOURCE,TARGET /
/dev/nvme0n1p5  /

$ findmnt -no SOURCE,TARGET /boot
/dev/nvme0n1p1  /boot</pre>`;
    case "windows":
      return (
        '<div class="db-device-title">Bu bilgisayar › Belgeler</div>' +
        table([["gezi.txt", "1 KB · Metin belgesi"]])
      );
    case "restart":
    case "done":
      return (
        table([
          ["Arch Linux", s.arch ? "✓ Kök · p5" : "Henüz açılmadı"],
          ["Windows", s.windows ? "✓ gezi.txt okundu" : "Henüz açılmadı"],
        ]) +
        (s.windows
          ? "<blockquote>gezi.txt · “İskelede buluşalım.”</blockquote>"
          : "") +
        (s.step === "done" ? disk(s) : "")
      );
  }
}
const glossary = [
  [
    [
      "BitLocker",
      "Windows’un diskteki bilgileri şifreleyerek koruma özelliği. Erişim için gereken özel kurtarma anahtarını yalnızca güvenilir bir yerde sakla.",
    ],
    [
      "UEFI ve GPT",
      "UEFI bilgisayarı başlatan yazılım, GPT diskteki bölümleri kaydeden tablodur. Secure Boot, açılış yazılımının güvenilir olup olmadığını denetler. Gerçek cihazındaki güvenlik ayarlarını bu denemeye bakarak değiştirme.",
    ],
  ],
  [
    [
      "Bölüm ve birim",
      "Diski ayırdığın parçalara bölüm denir. Windows, dosyaları okuduğun alanı birim olarak adlandırır. Burada her birim tek bölümden oluşuyor.",
    ],
    [
      "NTFS ve C:",
      "NTFS, Windows’un dosyaları düzenleme biçimi. C: o bölümün Windows içindeki harfi.",
    ],
    [
      "GiB ve MiB",
      "1 GiB, 1024 MiB’dir. Windows’un bu kutuda MB dediği değer burada MiB olarak hesaplanır.",
    ],
  ],
  [
    [
      "nvme0n1p5",
      "nvme0n1 bu örnekte iç disktir. Sondaki p5 beş numaralı bölümü belirtir. Yeni bölüm diskte p4’ten önce olsa da p4 zaten kullanıldığı için p5 numarasını aldı.",
    ],
    [
      "Bağlamak",
      "Bir bölümün içeriğini belirli bir klasörden görünür hale getirir. Bu provada /mnt kurulumdan sonra /, /mnt/boot ise /boot olacak.",
    ],
    [
      "EFI için yer yoksa",
      "Gerçek Windows bilgisayarlarında EFI bölümü daha küçük olabilir. Alan yetmiyorsa burada dur. Mevcut bölümü biçimlendirmek çözüm değildir.",
    ],
  ],
  [
    [
      "Linux Boot Manager",
      "UEFI’nin açtığı systemd-boot kaydıdır. Bu örnekte aynı EFI bölümündeki Windows başlatıcısını da bulur.",
    ],
    [
      "UEFI ve açılış sırası",
      "Tek seferlik seçim sonraki açılışın sırasını değiştirmez. Yalnızca Windows açılıyorsa silme kararı vermeden önce UEFI menüsünde başka bir kayıt var mı kontrol et.",
    ],
  ],
];
function markup(s) {
  const [phase, title, help, name] = steps[s.step];
  const interactive = ["layout", "drives", "shrink"].includes(s.step);
  const terminal =
    phase >= 2 && !["review", "windows", "restart", "done"].includes(s.step);
  const choices = interactive
    ? ""
    : options(s)
        .map(([key, text]) =>
          button(
            key,
            (s.step === "choose" && s[key] ? "✓ " : "") + text,
            ["apply", "restart"].includes(key) ? "db-primary" : "",
          ),
        )
        .join("");
  return `<section class="db-lab" aria-label="Windows’u koruyarak Arch kur">
 <div class="db-head">${button("exit", "← Derse dön")}<strong>Windows + Arch</strong><span>Çift açılış provası</span></div>
 <ol>${phases.map((p, i) => `<li ${i === phase ? 'aria-current="step"' : ""}><b>${i < phase || s.step === "done" ? "✓" : i + 1}</b> <span>${p}</span></li>`).join("")}</ol>
 <div class="db-grid">
 <div class="db-copy">
 <h1 tabindex="-1">${title}</h1>
 <p>${help}</p>
 <details><summary>Terimleri açıkla</summary>
 ${glossary[phase].map(([term, body]) => `<p><strong>${term}</strong> · ${body}</p>`).join("")}
 </details></div>
 <div class="db-window ${terminal ? "db-console" : ""}"><div class="db-title">${name}</div>
 <div class="db-content">
 ${panel(s)}
 ${choices}
 ${s.step === "done" ? button("retry", "Tekrar dene") + button("exit", "Derse dön", "db-primary") : ""}
 <div role="alert" class="db-alert"></div>
 </div></div></div>
 <div class="db-foot">${canBack(s) ? button("back", "← Geri") : ""}<span>Yalnızca sanal bilgisayar</span></div></section>`;
}
export function mountDual(root, { state: s, save, exit, complete }) {
  restore(s, resumeDual(s));
  const get = (sel) => root.querySelector(sel);
  function paint() {
    root.innerHTML = markup(s);
    get("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    const input = get("#db-mb");
    if (input) {
      input.oninput = () => {
        s.draft = /^\d{0,6}$/.test(input.value) ? input.value : "";
        input.value = s.draft;
        get("#db-hint").innerHTML = preview(s.draft);
        get(".db-alert").textContent = "";
        save();
      };
      get("form").onsubmit = (e) => {
        e.preventDefault();
        act("resize", input.value);
      };
    }
  }
  function act(key, value) {
    if (key === "exit") return exit();
    const msg = dualAct(s, key, value);
    if (msg) {
      const alert = get(".db-alert");
      alert.textContent = msg;
      alert.scrollIntoView({ block: "nearest" });
      return;
    }
    if (s.step === "done") complete("dual");
    save();
    paint();
  }
  root.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-gib")) {
      const input = get("#db-mb");
      input.value = String(Number(b.dataset.gib) * 1024);
      input.oninput();
    }
    if (b.hasAttribute("data-dual")) act(b.dataset.dual);
  };
  root.oncontextmenu = (e) => {
    const key = e.target.closest(".db-part")?.dataset.dual;
    if (!key || s.step !== "drives") return;
    e.preventDefault();
    act(key);
  };
  paint();
}
