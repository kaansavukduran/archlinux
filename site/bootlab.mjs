// Five independent examples from USB startup through iwd, with fixed demonstration data.
// Each option is [id, label, explanation if incorrect]. No command or password is accepted.
const efi = "cat /sys/firmware/efi/fw_platform_size";
const station = "station wlp2s0";
const join = station + " connect Atolye";
const cases = [
  {
    title: "Açılış menüsü nerede?",
    goal: "USB’yi bu kez farklı bir bilgisayara taktın. Güç düğmesine basınca açılışı yöneten UEFI programı kısa bir ipucu verdi.",
    screens: [
      [
        "Açılış ekranı",
        "F2     Setup\nF11    Boot Menu\nF12    Network Boot",
        "Boot Menu, yalnızca bu açılışta hangi aygıtın kullanılacağını seçtiğin liste. Bu bilgisayar hangi tuşu istiyor?",
        [
          [
            "f2",
            "F2",
            "Setup kalıcı ayarları açar. Tek seferlik seçim için Boot Menu satırına bak.",
          ],
          ["f11", "F11"],
          [
            "f12",
            "F12",
            "Network Boot ağdan açılmayı dener. F12 başka bilgisayarda menüyü açabilir. Buradaki yazıya bak.",
          ],
        ],
      ],
      [
        "Boot Menu",
        "Windows Boot Manager\nUEFI: ATOLYE USB   16 GB\nUEFI: PXE IPv4",
        "Kurulum dosyaları ATOLYE adındaki bellekte. Bilgisayarın kendi sistemini değiştirmeden bu belleği nasıl başlatırsın?",
        [
          [
            "disk",
            "Windows Boot Manager",
            "Bu iç diskteki Windows’u açar. Aradığın satırda belleğin adı var.",
          ],
          ["usb", "UEFI: ATOLYE USB"],
          [
            "pxe",
            "UEFI: PXE IPv4",
            "PXE ağ üzerinden açılış içindir. Bilgisayara taktığın belleği bul.",
          ],
        ],
      ],
    ],
    output: "Arch Linux install medium\n(x86_64, UEFI)",
    why: "USB’deki açılış menüsüne geldin. F11 bu örneğin tuşuydu. Başka bilgisayarda Boot Menu yazısını ara. Görünmezse cihazın tam modeliyle üreticinin açılış menüsü bilgisini kontrol et.",
  },
  {
    title: "USB neden açılmadı?",
    goal: "Başka bir bilgisayarda Windows ve kişisel dosyalar var. Kurulum belleğini seçince bu uyarı geldi.",
    screens: [
      [
        "UEFI · Secure Boot",
        "Security Violation\nInvalid signature detected.",
        "Secure Boot, açılışta çalışacak dosyanın imzasına güvenilip güvenilmediğini denetler. Standart Arch kurulum belleği bu özelliği desteklemiyor. İlk güvenli adım hangisi?",
        [
          [
            "off",
            "Hemen güvenlik ayarını değiştir",
            "Bekle. Ayarı değiştirmek Windows’un kurtarma anahtarı istemesine yol açabilir. Önce dosyaları koru.",
          ],
          ["windows", "Ayarları değiştirmeden Windows’a dön"],
        ],
      ],
      [
        "Windows · Cihaz şifrelemesi",
        "BitLocker   Açık\nYedek       Henüz denenmedi",
        "BitLocker diski kilitleyerek dosyalarını korur. Bazı açılış değişikliklerinden sonra Windows bir kurtarma anahtarı isteyebilir. Bu özel anahtarı buraya yazma.",
        [
          ["backup", "Ayrı yedeği aç ve anahtara erişimi kontrol et"],
          [
            "same",
            "Fotoğrafları aynı diskte başka klasöre taşı",
            "Disk kilitlenirse o klasör de açılamaz. Ayrı bir yerdeki kopyayı geri açabilmelisin.",
          ],
        ],
      ],
      [
        "Kontrol sonucu",
        "Yedekteki fotoğraf   Açıldı\nKurtarma anahtarı   Bulunamadı",
        "Kurtarma anahtarı, Windows gerektiğinde diskin kilidini açmanı sağlayan özel koddur. Kendi Microsoft hesabında veya kurumunun sorumlusunda olabilir. Ne yaparsın?",
        [
          [
            "try",
            "Yedek var, devam et",
            "Yedek tek başına Windows’un kilidini açmaz. Önce anahtara güvenli erişim gerekiyor.",
          ],
          ["stop", "Burada dur, ayarlara dokunma"],
        ],
      ],
    ],
    output: "Windows açıldı\nSecure Boot   On\nBitLocker     Açık",
    why: "Durmak doğru karardı. Erişimini korudun. Bu bilgisayarda prova bitti. Gerçekte anahtarı cihaz sahibinin güvenli yerinde doğrulamadan ilerleme. Sonraki örnekte başka bir bilgisayar kullanacağız.",
  },
  {
    title: "Gerçekten UEFI ile mi açıldım?",
    goal: "USB’den çalışan Linux’ta karşına yazıyla komut verebildiğin terminal çıktı. İki farklı bilgisayarın açılış biçimlerini karşılaştır.",
    screens: [
      [
        "Bilgisayar A · Arch ISO",
        "root@archiso ~ #",
        "Linux açılış bilgisini bir dosyada gösterir. cat dosyayı yalnızca okur. Aşağıdaki komutu dene.",
        [["read32", efi]],
      ],
      [
        "Bilgisayar A · Sonuç",
        "# " + efi + "\n32",
        "Bu sayı açılış yazılımının kaç bitlik olduğunu gösterir. Bizim dersimiz 64 bit UEFI için hazırlanmış. Bu bilgisayarda ne yaparsın?",
        [
          [
            "size",
            "Diski 32 GB sanıp değiştir",
            "Bu sayı kapasiteyi söylemez. Açılış programını kontrol ediyoruz.",
          ],
          ["stop32", "64 bitlik yolu durdur, uyumluluğu araştır"],
        ],
      ],
      [
        "Bilgisayar B · Arch ISO",
        "A   32 bit UEFI\nB   Henüz bakmadık",
        "A bilgisayarı 32 bit UEFI kullandığı için farklı bir açılış programı gerekebilir. Şimdi B’de aynı dosyayı oku.",
        [["checkefi", efi]],
      ],
      [
        "Bilgisayar B · Sonuç",
        "# " +
          efi +
          "\ncat: /sys/firmware/efi/fw_platform_size: No such file or directory",
        "Linux bu dosyayı bulamadı. Bilgisayar eski BIOS uyumluluk kipinde açılmış olabilir. Bu çıktı tek başına bilgisayarda UEFI bulunmadığını kanıtlamaz.",
        [
          [
            "force",
            "64 bit olduğunu varsayıp kuruluma geç",
            "Açılış biçimini doğrulamadan seçilen açılış programı çalışmayabilir.",
          ],
          ["retryuefi", "Dur, yeniden başlat ve UEFI yazan USB girişini dene"],
        ],
      ],
    ],
    output: "UEFI: ATOLYE USB\n# " + efi + "\n64",
    why: "B bilgisayarında aynı belleğin UEFI girişini seçince 64 gördün. Bu provanın beklediği sonuç bu. Gerçekte böyle bir giriş bulamazsan kurulumu durdur ve cihazın desteklediği açılış biçimini öğren.",
  },
  {
    title: "Wi-Fi neden görünmüyor?",
    goal: "Bu bilgisayarda ağ kablosu yok. Wi-Fi parçası bilgisayara takılı ama sinyal alıp göndermesi engellenmiş olabilir.",
    screens: [
      [
        "Arch ISO · Ağ denetimi",
        "ping: archlinux.org: Temporary failure in name resolution",
        "Bu mesaj bir adresin bulunamadığını söylüyor. Sebebi tek başına göstermez. Önce kablosuz bağlantının kapalı olup olmadığını rfkill ile kontrol et.",
        [
          ["rfkill", "rfkill list"],
          [
            "erase",
            "Kurulum belleğini yeniden hazırla",
            "Bu mesaj USB’nin bozuk olduğunu göstermiyor. Önce ağın durumuna bak.",
          ],
        ],
      ],
      [
        "rfkill · Kablosuz bağlantı",
        "0: phy0: Wireless LAN\n   Soft blocked: yes\n   Hard blocked: no",
        "Soft blocked, yazılımın bağlantıyı engellediğini gösterir. Hard blocked fiziksel engeldir. Burada hangisini kaldırman gerekiyor?",
        [
          [
            "switch",
            "Fiziksel anahtarı değiştir",
            "Hard blocked satırında no yazıyor. Fiziksel engel yok. yes olsaydı uçak modunu ve cihazın anahtarını kontrol ederdin.",
          ],
          ["unblock", "rfkill unblock wifi"],
        ],
      ],
      [
        "Engeli kaldırdın",
        "# rfkill unblock wifi\n# rfkill list\n   Soft blocked: no\n   Hard blocked: no",
        "İlk komut sessizce bitti. Durumu tekrar okuduğumuzda iki engel de kalkmış. Ağ aracını aç.",
        [["iwctl", "iwctl"]],
      ],
      [
        "Kablosuz ağ aracı",
        "[iwd]#",
        "Satırın başı değişti. Şimdi komutlarını ağ aracı okuyor. Bağlantı parçasının adını öğren.",
        [
          ["list", "device list"],
          [
            "guess",
            "station wlan0 scan",
            "wlan0 her bilgisayarda aynı olmaz. Önce aygıt adını bul.",
          ],
        ],
      ],
      [
        "Devices",
        "Name     Powered    Mode\nwlp2s0   on         station",
        "Name aygıtın adını, Powered ise açık olup olmadığını gösterir. Ağ ararken hangi adı kullanırsın?",
        [
          [
            "wlan0",
            "wlan0",
            "Bu örnekte listede wlan0 yok. Name altındaki adı aynen kullan.",
          ],
          ["wlp2s0", "wlp2s0"],
          [
            "on",
            "on",
            "on aygıtın açık olduğunu söyler. Aygıtın adı soldaki sütunda.",
          ],
        ],
      ],
    ],
    output: "wlp2s0   Powered on\n[iwd]#",
    why: "Aygıtın adı wlp2s0. Bu, bilgisayarındaki bağlantı parçasının adı. Birazdan onunla Atolye adlı ağı bulacağız. Liste boşsa aygıt veya sürücü sorununu araştırmadan rastgele ad yazma.",
  },
  {
    title: "Parola kabul edilmedi",
    goal: "wlp2s0 açık. Yakındaki ağları bulacak, örnek bir bağlantı hatasını düzeltecek ve sonucu kontrol edeceksin. Kendi parolanı kullanma.",
    screens: [
      [
        "[iwd] · Tarama",
        "Name     Powered\nwlp2s0   on",
        "scan, kablosuz bağlantı parçasından yakındaki ağları aramasını ister.",
        [["scan", station + " scan"]],
      ],
      [
        "[iwd] · Ağları listele",
        "[iwd]# " + station + " scan\n[iwd]#",
        "Tarama bitince ağların adları kendiliğinden görünmez. get-networks ile listeyi iste.",
        [["networks", station + " get-networks"]],
      ],
      [
        "Available networks",
        "Network name   Security   Signal\nAtolye         psk        ****\nMisafir        open       **",
        "Atolye bizim örnek ağımız. psk parola gerektiğini anlatıyor. connect komutunun sonuna bağlanmak istediğin ağın adı gelir.",
        [
          [
            "other",
            station + " connect Misafir",
            "Bu sana ait bir ağ değil. Tanıdığın Atolye ağına bağlan.",
          ],
          ["connect", join],
        ],
      ],
      [
        "[iwd] · Parola isteği",
        "[iwd]# " + join + "\nPassphrase:",
        "Önce eski örnek parolayı deneyelim. Gerçekte parolayı yazarken karakterler görünmeyebilir.",
        [["old", "Eski örnek parolayı dene · ••••••••"]],
      ],
      [
        "Bağlantı kurulamadı",
        "Operation failed\n[iwd]#",
        "Bu genel hata tek başına sebebi söylemez. Burada ağın adını kontrol ettik ve örnek parolanın değiştiğini öğrendik. Yeniden bağlanmayı dene.",
        [
          [
            "skip",
            "Bağlandım sanıp devam et",
            "Bağlantı henüz kurulmadı. Aynı ağa güncel örnek parolayla bağlanmayı dene.",
          ],
          ["retry", join],
        ],
      ],
      [
        "[iwd] · İkinci deneme",
        "[iwd]# " + join + "\nPassphrase:",
        "Hangi örnek parolayı kullanacaksın?",
        [
          [
            "again",
            "Eski örnek parola",
            "Bu parola artık geçerli değil. Ağ sahibi güncel parolayı verdi.",
          ],
          ["new", "Güncel örnek parola · ••••••••"],
        ],
      ],
      [
        "[iwd] · Son kontrol",
        "[iwd]#",
        "Bu kez hata çıkmadı. show, bağlantının durumunu gösterir. State ve Connected network satırlarını birlikte inceleyeceğiz.",
        [["status", station + " show"]],
      ],
    ],
    output: "State               connected\nConnected network   Atolye",
    why: "connected bağlantının kurulduğunu, Atolye hangi ağa katıldığını gösterir. İnterneti ayrıca sınamalısın. Gerçekte exit ile ağ aracından çıkıp ping -c 3 archlinux.org ile sunucudan cevap gelip gelmediğine bakabilirsin.",
  },
];
export function bootScreen(s) {
  const lesson = cases[s.index];
  return {
    lesson,
    screen: lesson.screens[s.step],
    count: s.passed.filter(Boolean).length,
  };
}
export function initBootlab(s) {
  if (!s.passed)
    Object.assign(s, {
      index: 0,
      step: 0,
      passed: cases.map(() => false),
      feedback: "",
    });
  return s;
}
export function bootAction(s, id) {
  const { screen, count } = bootScreen(s);
  s.feedback = "";
  if (id === "replay") {
    s.step = 0;
    return;
  }
  if (!screen) {
    if (id === "next" && s.index < cases.length - 1) {
      s.index++;
      s.step = 0;
    }
    if (id === "finish" && count === cases.length) {
      s.finished = true;
      return "bootlab";
    }
    return;
  }
  const option = screen[3].find((row) => row[0] === id);
  if (!option) return;
  if (option[2]) {
    s.feedback = option[2];
    return;
  }
  s.step++;
  if (!bootScreen(s).screen) s.passed[s.index] = true;
}
const button = (id, text) =>
  '<button type="button" data-boot-action="' + id + '">' + text + "</button>";
export function mountBootlab(container, { state: s, save, exit, complete }) {
  initBootlab(s);
  function draw() {
    const { lesson, screen, count } = bootScreen(s);
    const last = s.index === cases.length - 1;
    const title = screen
      ? lesson.title
      : last && s.finished
        ? "Beş sorunu da çözdün"
        : "Sorunu çözdün";
    container.innerHTML =
      '<section class="bootlab" aria-label="Açılış ve bağlantı alıştırmaları"><div class="bootbar">' +
      button("exit", "← Derse dön") +
      "<b>" +
      count +
      " / 5 çözüldü</b></div>" +
      '<div class="bootbody"><nav aria-label="Alıştırmalar">' +
      cases
        .map(
          (c, i) =>
            '<button data-case="' +
            i +
            '" aria-label="' +
            (i + 1) +
            ". " +
            c.title +
            '" ' +
            (s.index === i ? 'aria-current="step"' : "") +
            ">" +
            (s.passed[i] ? "✓ " : "") +
            (i + 1) +
            "</button>",
        )
        .join("") +
      "</nav>" +
      '<h1 tabindex="-1">' +
      title +
      "</h1><p>" +
      (screen ? lesson.goal : lesson.why) +
      "</p>" +
      '<div class="bootterm"><div>' +
      (screen ? screen[0] : "Sonuç · " + lesson.title) +
      "</div><pre>" +
      (screen ? screen[1] : lesson.output) +
      "</pre></div>" +
      (screen
        ? "<p>" +
          screen[2] +
          '</p><div class="bootchoices">' +
          screen[3].map(([id, text]) => button(id, text)).join("") +
          "</div>"
        : '<div class="bootchoices">' +
          (last
            ? count < 5
              ? button("remaining", "Çözmediğim soruna git")
              : s.finished
                ? button("exit", "Derse dön")
                : button("finish", "Beş deneyi tamamla")
            : button("next", "Sıradaki soruna geç →")) +
          button("replay", "Bu sorunu tekrar çöz") +
          "</div>") +
      '<div role="alert"></div><small>Sanal alıştırma · Gerçek ayarlar değişmez. Ekranlar örnektir.</small></div></section>';
    const root = container.querySelector(".bootlab");
    root.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const id = b.dataset.bootAction;
      if (id === "exit") return exit();
      if (b.hasAttribute("data-case") || id === "remaining") {
        const idx =
          id === "remaining" ? s.passed.indexOf(false) : Number(b.dataset.case);
        if (idx === s.index) return;
        s.locations ??= {};
        s.locations[s.index] = s.step;
        s.index = idx;
        s.step = s.locations[idx] || 0;
        s.feedback = "";
      } else {
        const result = bootAction(s, id);
        if (result) complete(result);
      }
      save();
      if (s.feedback) {
        const error = root.querySelector("[role=alert]");
        error.textContent = s.feedback;
        error.scrollIntoView({ block: "nearest" });
        return;
      }
      draw();
    };
    root.querySelector("h1").focus({ preventScroll: true });
    root.scrollIntoView({
      block: root.offsetHeight > window.innerHeight ? "start" : "nearest",
    });
  }
  draw();
}
