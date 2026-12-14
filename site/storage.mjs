// Fictional hardware and sample data only. No credentials, commands or device APIs.
const cases = ["LUKS kilidini aç", "Yedeği geri getir", "Windows’u koru"];
const original = "İlk çizim · Kırmızı vapur";
const lost = "Yeni çizim · Üstüne boyandı";
export function startStorage() {
  return {
    step: 0,
    passed: 0,
    tries: 0,
    lock: "Kapalı",
    copy: "",
    file: original,
    snapshot: "",
    backup: "",
    win: "Kurtarma bilgisi belirsiz",
    target: "",
    efi: "Var olan EFI",
    verified: false,
  };
}
const stages = [
  [
    "Elindeki diski tanı",
    "LUKS, Linux’ta disk içeriğini şifrelemek için kullanılan bir biçim. Bilgisayarın açılmıyor. Önce ayrı yerde saklanan deneme kurtarma bilgisinin bu diske ait olduğunu doğrula.",
    [
      [
        "new",
        "Yeni bir şifreli bölüm oluştur",
        "Yeni bölüm eski verilere erişim sağlamaz. Üzerine yazmak veri kaybettirebilir.",
      ],
      ["recover", "Kasa → AT-41 kurtarma kartını kontrol et"],
    ],
    (s) => {
      s.card = true;
      return "AT-41 ile eşleşen, önceden tanımlanmış örnek kurtarma parolası bulundu.";
    },
  ],
  [
    "Parolanı kaybettin",
    "Bu örnekte ikinci bir parola önceden tanımlanmıştı. Gerçek bir sırrı buraya yazma. Kilit açılınca şifreli bölümden erişilebilir bir sanal aygıt oluşur.",
    [
      ["unlock", "AT-41 → Deneme parolasıyla salt okunur aç"],
      [
        "reset",
        "Parolayı atla",
        "Geçerli bir anahtar yoksa dur. Okunabilir bağımsız yedek ara. LUKS için evrensel bir kurtarma parolası yoktur.",
      ],
      [
        "other",
        "AT-14 kartını dene",
        "Bu kart başka diske ait. Aygıtın kimliği AT-41.",
      ],
    ],
    (s) => {
      s.lock = "Açık · salt okunur";
      return "/dev/mapper/kasa artık görünüyor. Önce veri kaynağını koru.";
    },
  ],
  [
    "Nereye bağlamalısın?",
    "Kilit açıldı. Dosyaları okumak için içerideki dosya sisteminden bir klasöre yol açman gerekiyor. Bu örnekte temiz bir ext4 var.",
    [
      [
        "raw",
        "Şifreli dış bölümü doğrudan bağla",
        "Dış bölüm şifreyi taşıyor. İçerideki dosya sistemi için açılan aygıtı seç.",
      ],
      ["readonly", "/dev/mapper/kasa → /mnt/oku · salt okunur"],
    ],
    (s) => {
      s.mounted = true;
      return "Belge bulundu. Asıl diskteki dosyalar korunuyor.";
    },
  ],
  [
    "Belgeyi güvene al",
    "Kullanılabilir kopyayı başka fiziksel diske taşı. İçeriğini yeniden açarak kontrol et.",
    [
      [
        "same",
        "Aynı şifreli alana kopyala",
        "Kaynak yalnız okunuyor. Aynı diskteki iki kopya da disk bozulunca kaybolabilir.",
      ],
      ["extract", "Yedek B’ye kopyala ve kopyayı aç"],
    ],
    (s) => {
      s.copy = s.file;
      return "Yedek B → resim.txt → " + s.copy;
    },
  ],
  [
    "Bağlantıyı doğru sırayla kapat",
    "Klasör hâlâ sanal aygıtı kullanıyor. Okuma işin bittiğinde önce dosya sistemini ayır.",
    [
      ["release", "/mnt/oku bağlantısını ayır → kasayı kapat"],
      [
        "busy",
        "Önce kasayı kapat",
        "Aygıt hâlâ kullanılıyor. Klasörü ayırmadan bağlantıyı kesme.",
      ],
    ],
    (s) => {
      s.mounted = false;
      s.lock = "Kapalı";
      return "Kasa kapandı. İkinci deneyde Btrfs dosya sistemli başka bir bilgisayara geçtin.";
    },
  ],
  [
    "Değişiklikten önce",
    "Btrfs aynı disk üzerinde bir klasör ağacının o andaki görünümünü tutabilir. Buna anlık görüntü denir. @home içindeki çizimini korumak için doğru alanı seç.",
    [
      [
        "wrong",
        "Sadece @ sistem alanının görüntüsünü al",
        "@home ayrı bir alt birim. @ görüntüsü onun içeriğini otomatik kapsamaz.",
      ],
      ["snapshot", "@home için salt okunur anlık görüntü al"],
    ],
    (s) => {
      s.snapshot = s.file;
      s.file = lost;
      return "Çizimin üstüne boya döküldü. Anlık görüntüde ilk çizim kaldı.";
    },
  ],
  [
    "İki farklı sürüm var",
    "Aynı diskteki görüntüden ilk çizimi geri alabilirsin. Disk arızasına da hazırlan. İlk sürümü ayrı bir fiziksel diske yedekle.",
    [
      [
        "current",
        "Güncel çizimi Yedek C’ye al",
        "Şimdiki dosya boyalı. Eski çizimi taşıyan görüntüyü aç.",
      ],
      ["backup", "@home görüntüsünden Yedek C’ye aktar ve doğrula"],
      [
        "nothing",
        "Anlık görüntü yeterli",
        "Aynı disk bozulursa görüntüyü de kaybedersin.",
      ],
    ],
    (s) => {
      s.backup = s.snapshot;
      return "Yedek C’den açıldı. " + s.backup;
    },
  ],
  [
    "Diski kaybedersek ne olur?",
    "Şimdi kaynak diskin arızalandığını canlandır. Hem dosya hem anlık görüntü bu diskte. Harici yedek hazır.",
    [["unplug", "Kaynak diski arızalı olarak işaretle"]],
    (s) => {
      s.failed = true;
      s.file = "";
      s.snapshot = "";
      return "Kaynak disk ve anlık görüntüye erişilemiyor. Yeni disk boş.";
    },
  ],
  [
    "İlk sürümü geri getir",
    "Yeni bir diskin var. Kurtarmak istediğin çizimi hangi kaynaktan alabilirsin?",
    [
      [
        "offline",
        "Kaynak diskteki anlık görüntüyü aç",
        "Anlık görüntü aynı arızalı diskteydi. Ayrı yedeği kullan.",
      ],
      ["restore", "Yedek C → yeni disk → çizimi aç"],
    ],
    (s) => {
      s.file = s.backup;
      return "Yeni disk üzerinde dosyayı açtın. Yedekle karşılaştır.";
    },
  ],
  [
    "Dosya gerçekten kurtuldu mu?",
    "Dosya adının yanında içeriğini de kontrol et. İlk resimde ne vardı?",
    [
      ["verify", "Kırmızı vapur"],
      ["green", "Yeşil tramvay", "Açılan dosyanın içeriğini tekrar oku."],
    ],
    (s) => {
      s.verified = s.file === original;
      return "Dosya kurtuldu. Şimdi Windows ve Arch’ın aynı bilgisayarı kullanacağı sanal bir kopyaya geçtin.";
    },
  ],
  [
    "Çift açılış için hazır mısın?",
    "BitLocker, Windows verilerini kilitleyebilir. Açılış değişiklikleri kurtarma anahtarı sorulmasına yol açabilir. Ayrı yedek ve kurtarma bilgisi doğrulanmadı.",
    [
      [
        "auto",
        "Tüm diski otomatik bölümle",
        "Bu işlem Windows ve fotoğrafları silebilir. Önce dur.",
      ],
      ["stop", "Dur · diske dokunma"],
      [
        "change",
        "Açılış güvenliğini değiştir",
        "Kurtarma bilgisi olmadan ayar değiştirme. Önce güvenliğini doğrula.",
      ],
    ],
    (s) => {
      s.stopped = true;
      return "Kurulum bekletildi. Disk değişmedi. Bir sonraki adımı yalnız deneme kopyasında uygulayacağız.";
    },
  ],
  [
    "Bağımsız kayıtları denetle",
    "Kurtarma kaydının erişilebilir ve doğru cihaza ait olması gerekir. Burada yalnız örnek kayıt kullanılır. Gerçek anahtarını kimseyle paylaşma.",
    [
      [
        "skip",
        "Yalnızca masaüstündeki kopyaya güven",
        "Bilgisayar açılmazsa aynı bilgisayardaki kayda erişemeyebilirsin.",
      ],
      [
        "check",
        "Ayrı yedekten belge aç ve bu cihaza ait örnek kurtarma kaydını doğrula",
      ],
    ],
    (s) => {
      s.win = "Yedek ve kurtarma kaydı doğrulandı";
      return "Windows kapalı. Bu kopyada Arch için önceden ayrılan boş alan ve yeterli EFI alanı doğrulandı.";
    },
  ],
  [
    "Arch hangi alana yerleşsin?",
    "Bu laboratuvarda UEFI ile açılan bir deneme diski var. EFI bölümünde Windows’u başlatan dosyalar duruyor. NTFS bölümünde Windows ve belgeler var. İkisini de koru.",
    [
      [
        "ntfs",
        "Windows · NTFS · 380 GiB",
        "Bu bölümde kullanımda olan dosyalar var. Ayrılmamış alana bak.",
      ],
      [
        "esp",
        "EFI · FAT32 · 1 GiB",
        "EFI bölümü işletim sistemlerinin başlangıç dosyalarına ayrılmış.",
      ],
      ["free", "Ayrılmamış · 119 GiB → Arch için ayır"],
    ],
    (s) => {
      s.target = "Arch · 119 GiB";
      return "Yeni kök alanı seçildi. Windows ve EFI alanları aynı boyutta.";
    },
  ],
  [
    "Var olan EFI bölümüne ne olacak?",
    "Bu kopyada iki sistemin açılış dosyalarına yetecek yer var. Mevcut Windows dosyalarını korurken Arch için ayrı bir açılış kaydı planla.",
    [
      [
        "wipe",
        "EFI bölümünü biçimlendir",
        "Windows açılış dosyaları kaybolabilir. Mevcut bölümü biçimlendirmeden kullan.",
      ],
      ["preserve", "EFI’yi koru · ayrı bir Arch açılış kaydı ekle"],
    ],
    (s) => {
      s.efi = "EFI · Windows + Arch";
      return "Deneme planı uygulandı. Windows Boot Manager ve Linux Boot Manager kayıtları mevcut.";
    },
  ],
  [
    "İki yolu da doğrula",
    "Bir sistemin açılması diğerinin çalıştığını göstermez. Açılış menüsünden her ikisini de ayrı ayrı dene.",
    [
      [
        "arch",
        "Yalnızca Arch’ı aç",
        "Windows’un ve oradaki belgelerin de açılması gerekiyor.",
      ],
      ["both", "Arch’ı aç → yeniden başlat → Windows’u ve belgeyi aç"],
    ],
    (s) => {
      s.both = true;
      return "İki sistem de açıldı. Windows belgeleri korundu.";
    },
  ],
];
export function storageAct(s, key) {
  const task = stages[s.step];
  if (!task) return { error: "Prova tamamlandı." };
  const choice = task[2].find(([id]) => id === key);
  if (!choice || choice[2]) {
    s.tries++;
    return { error: choice?.[2] || "Görünen seçenekleri kullan." };
  }
  s.note = task[3](s);
  s.step++;
  s.passed = Math.floor(s.step / 5);
  return { done: s.step === stages.length };
}
function disks(s) {
  if (s.step < 5)
    return (
      "<strong>AT-41 · İç disk</strong><span>LUKS · " +
      s.lock +
      "</span>" +
      (s.card ? "<span>✓ AT-41 kurtarma kartı</span>" : "") +
      (s.mounted ? "<span>/mnt/oku/resim.txt<br>" + original + "</span>" : "") +
      "<b>Yedek B · ayrı disk</b>" +
      (s.copy || "Boş")
    );
  if (s.step < 10)
    return (
      "<strong>Btrfs · kaynak disk</strong><span>" +
      (s.failed ? "Disk çevrimdışı" : "@home · " + s.file) +
      "</span><span>Görüntü · " +
      (s.snapshot || "Yok") +
      "</span><b>Yedek C · harici disk</b>" +
      (s.backup || "Boş") +
      (s.failed ? "<b>Yeni disk</b>" + (s.file || "Boş") : "")
    );
  return (
    "<strong>Sanal disk · 500 GiB</strong><span>" +
    s.efi +
    " · 1 GiB</span><span>Windows · NTFS · 380 GiB</span><span>" +
    (s.target || "Ayrılmamış · 119 GiB") +
    "</span><b>BitLocker</b>" +
    s.win
  );
}
export function mountStorage(container, { state: s, save, exit, complete }) {
  // Resume from the checkpoint, reconstructing only trusted sample values.
  const n =
    Number.isInteger(s.step) && s.step >= 0 && s.step <= stages.length
      ? s.step
      : 0;
  const resume = startStorage();
  for (let i = 0; i < n; i++)
    storageAct(resume, stages[i][2].find((o) => !o[2])[0]);
  resume.tries = Number.isSafeInteger(s.tries) ? s.tries : 0;
  for (const key of Object.keys(s)) delete s[key];
  Object.assign(s, resume);

  const button = (id, t) =>
    '<button type="button" data-storage="' + id + '">' + t + "</button>";
  function paint() {
    const t = stages[s.step];
    container.innerHTML =
      '<div class="storage"><div class="st-wrap"><div class="st-head">' +
      button("exit", "← Dersler") +
      '<strong>Depolama · Sanal prova</strong></div><div class="st-body"><div><small>' +
      (t
        ? "Deney " +
          (s.passed + 1) +
          " / 3 · " +
          cases[s.passed] +
          " · " +
          ((s.step % 5) + 1) +
          "/5"
        : "Üç deney tamamlandı") +
      '</small><h1 tabindex="-1">' +
      (t ? t[0] : "Dosyaların güvende") +
      "</h1>" +
      (s.note
        ? '<div class="st-good" role="status">' + s.note + "</div>"
        : "") +
      "<p>" +
      (t
        ? t[1]
        : "Kilitli dosyayı dışarı aldın, anlık görüntüden ayrı bir yedek hazırladın ve iki işletim sistemini de sınadın. Gerçek bilgisayarda EFI alanı, şifreleme ve kurtarma yöntemleri farklı olabilir. Bu çalışma disk kopyası üzerinde kısaltılmış bir provadır.") +
      '</p></div><div class="st-map">' +
      disks(s) +
      '</div><div class="st-actions"><div role="alert"></div>' +
      (t
        ? t[2].map(([id, label]) => button(id, label)).join("")
        : button("retry", "Tekrar dene") +
          button("exit", "Ders haritasına dön")) +
      "</div></div></div></div>";
    container.querySelector(".storage").onclick = (e) => {
      const id = e.target.closest("[data-storage]")?.dataset.storage;
      if (!id) return;
      if (id === "exit") return exit();
      if (id === "retry") {
        for (const k of Object.keys(s)) delete s[k];
        Object.assign(s, startStorage());
      } else {
        const r = storageAct(s, id);
        if (r.error) {
          const alert = container.querySelector('[role="alert"]');
          alert.textContent = r.error;
          alert.scrollIntoView({ block: "nearest" });
          save();
          return;
        }
        if (r.done) complete("storage");
      }
      save();
      paint();
      container.querySelector("h1").focus({ preventScroll: true });
    };
  }
  paint();
}
