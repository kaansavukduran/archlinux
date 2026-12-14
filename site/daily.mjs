/* Isolated, fictional home folders. Buttons never issue system commands. */
const desktops = {
  "daily-plasma": [
    "KDE Plasma",
    "Uygulama Başlatıcı",
    "Dolphin",
    "Kate",
    "Okular",
    "Ark",
    "Kıyı gezisi",
    "Mavi iskele",
    "14.30",
  ],
  "daily-gnome": [
    "GNOME",
    "Etkinlikler",
    "Dosyalar",
    "Metin Düzenleyici",
    "Belge Görüntüleyici",
    "Arşiv Yöneticisi",
    "Kütüphane gezisi",
    "Okuma salonu",
    "11.15",
  ],
  "daily-xfce": [
    "Xfce",
    "Uygulamalar",
    "Thunar",
    "Mousepad",
    "Atril",
    "Engrampa",
    "Gözlem gecesi",
    "Güney bahçesi",
    "20.45",
  ],
};
const tasks = {
  "daily-session": [
    "Oturum değiştir",
    "Aynı hesabı iki farklı masaüstünde aç. Kaydedilen notun nerede kaldığını doğrula.",
  ],
  "daily-plasma": ["KDE Plasma", "Dolphin ile bir gezi planını yedekle."],
  "daily-gnome": [
    "GNOME",
    "Etkinlikler’den Dosyalar’a ulaş ve farklı çalışma alanlarını dene.",
  ],
  "daily-xfce": [
    "Xfce",
    "Thunar ile başka bir klasördeki belgeyi bul ve arşivle.",
  ],
  "daily-sources": [
    "Yazılımın kaynağı",
    "Depo bilgilerini, Flatpak izinlerini ve AUR tarifini karşılaştır.",
  ],
  "daily-pipe": [
    "Günlük ve zamanlayıcı",
    "İki komutu birbirine bağla, bir işi zamanla ve durdur.",
  ],
  "daily-settings": [
    "Ayarları geri al",
    "Kendi görünümünü taşı, uyumsuz ayarı düzelt ve dosyanı koru.",
  ],
};
const esc = (t) =>
  String(t)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const button = (id, text, cls = "", attrs = "") =>
  '<button type="button" data-daily="' +
  id +
  '" class="' +
  cls +
  '" ' +
  attrs +
  ">" +
  text +
  "</button>";
const main = (id, t) => button(id, t, "dyprimary");
const tab = (id, t, active) =>
  button(id, t, "", 'aria-pressed="' + active + '"');
const note = (t) => '<p class="dynote">' + t + "</p>";
const line = (command, tip) =>
  '<div class="dyexample">' +
  button("insert", esc(command)) +
  "<small>" +
  tip +
  "</small></div>";
const title = (head, sub) =>
  '<h1 tabindex="-1">' + head + "</h1><p>" + sub + "</p>";
const fileNames = ["İndirilenler", "Belgeler", "GEZİ • USB"];
const original = "Buluşma saati henüz yazılmadı.";
export const dailyIds = Object.keys(tasks);
export function newDailyTask() {
  return {
    app: "home",
    area: 1,
    folder: 0,
    text: original,
    draft: original,
    connected: true,

    reviewed: [],
    theme: "light",
    targetTheme: "light",
    monitors: 1,
    commands: [],
    draftCmd: "",
  };
}
function archiveProblem(s) {
  if (!s.source) return "Önce Belgeler’deki nottan bir ZIP arşivi oluştur.";
  if (!s.connected) return "USB şu anda çıkarılmış. Belleği yeniden tak.";
  if (s.source !== s.text)
    return "Düzenlediğin not arşivden daha yeni. Belgeler’de yeniden sıkıştır.";
  return "";
}
function desktopAction(id, s, k, input) {
  const [, launcher, manager, , , , , , time] = desktops[id];
  const valid = (t) =>
    t
      .replaceAll(":", ".")
      .match(/\d+\.\d+/g)
      ?.includes(time);
  switch (k) {
    case "toggle":
      s.app = s.app === "menu" ? "home" : "menu";
      return;
    case "space":
      s.area = 3 - s.area;
      s.otherSpace = true;
      return s.area === 1
        ? "İlk çalışma alanındasın. Penceren burada kaldı."
        : "İkinci çalışma alanında açık pencere yok. İlkine geri dön.";
    case "home":
      s.app = "home";
      return;
    case "files":
      s.app = "files";
      return;
    case "web":
      s.app = "web";
      return;
    case "download":
      s.downloaded = true;
      return (
        "Program.pdf İndirilenler’e kaydedildi. " +
        launcher +
        " üzerinden " +
        manager +
        " uygulamasını aç."
      );
    case "pdf":
      if (!s.downloaded) return "PDF henüz indirilmedi.";
      s.read = true;
      s.app = "pdf";
      return;
    case "edit":
      s.app = "edit";
      return;
    case "save":
      if (!s.read)
        return "Önce etkinlik belgesini açarak buluşma saatini öğren.";
      s.draft = String(input || "")
        .trim()
        .slice(0, 100);
      if (!valid(s.draft))
        return "PDF’deki saati bu nota yaz. Örneğin 09.30 gibi. Program.pdf dosyasını tekrar açabilirsin.";
      if (s.text !== s.draft) {
        s.clipboard = null;
        s.solved = false;
      }
      s.text = s.draft;
      s.saved = true;
      s.app = "files";
      s.folder = 1;
      return "Not kaydedildi. İçeriği değiştirirsen arşivi de yenile.";
    case "compress":
      if (!s.saved) return "Önce buluşma saatini notuna ekle ve kaydet.";
      s.app = "compress";
      return;
    case "zip":
      if (!s.saved) return "Kaydedilmiş notun bulunamadı.";
      s.source = s.text;
      s.app = "files";
      s.folder = 1;
      return "Gezi.zip oluşturuldu. ZIP bir dosyayı veya dosya grubunu tek arşivde saklar.";
    case "copy": {
      const reason = archiveProblem(s);
      if (reason) return reason;
      s.clipboard = s.source;
      return "Arşivi seçtin. Şimdi GEZİ adlı USB’yi açıp Yapıştır’a bas. Henüz belleğe yazılmadı.";
    }
    case "paste":
      if (!s.connected || s.folder !== 2) return "Önce hedef USB klasörünü aç.";
      if (!s.clipboard) return "Önce Belgeler’deki Gezi.zip dosyasını kopyala.";
      s.usb = s.clipboard;
      s.ejected = false;
      s.reconnected = false;
      s.clipboard = null;
      return "Kopyalama bitti. Yazma sürerken belleği çekmek dosyayı bozabilirdi. Güvenle çıkarabilirsin.";
    case "eject":
      if (!s.connected) return;
      s.connected = false;
      s.ejected = !!s.usb;
      s.folder = 0;
      return "Bellek ayrıldı. Dosyaların kalıp kalmadığını görmek için yeniden tak.";
    case "attach":
      s.connected = true;
      s.reconnected = s.ejected;
      s.folder = 2;
      return "USB takıldı. İçindekiler tekrar okunabilir.";
    case "inspect":
      if (!s.usb || !s.connected || s.folder !== 2)
        return "Önce USB içindeki arşivi bul.";
      s.app = "archive";
      return;
    case "verify":
      if (!s.reconnected || !s.connected)
        return "Önce Dosyalar’dan belleği güvenle çıkar ve tekrar tak. Sonra arşivi yeniden aç.";
      if (!s.saved || !s.read || s.usb !== s.text || !valid(s.usb))
        return "Bu kopya önceki sürüm. Güncel notu arşivle ve tekrar kopyala.";
      s.app = "proof";

      if (id === "daily-gnome" && !s.otherSpace)
        return "Dosya sağlam. Son adımda çalışma alanı 2’ye geçip geri dön.";
      return true;
    default:
      if (k.startsWith("folder-")) {
        const n = Number(k.slice(7));
        if (n === 2 && !s.connected) return "Önce belleği tak.";
        if (fileNames[n]) {
          s.folder = n;
          s.app = "files";
        }
      }
  }
}
function objective(id, s) {
  const [, launcher, manager, editor, , , trip] = desktops[id];
  if (!s.downloaded)
    return (
      launcher +
      " menüsünden Firefox’u bul. " +
      trip +
      " için PDF biçimindeki etkinlik duyurusunu indir."
    );
  if (!s.read)
    return (
      launcher +
      " → " +
      manager +
      " → İndirilenler yolunu izle. Duyuruyu aç ve buluşma saatini bul."
    );
  if (s.app === "pdf")
    return "Buluşma saatini aklında tut. Belgeler klasörüne geçip notuna ekle.";
  if (s.app === "edit")
    return "Gezi notundaki eski cümleyi sil. PDF’deki buluşma saatini yazıp Kaydet’e bas.";
  if (!s.saved)
    return (
      manager +
      " içinde Belgeler’e geç. Gezi.txt dosyasını " +
      editor +
      " ile açıp saati yaz ve kaydet."
    );
  if (s.solved)
    return "Yedeğini açıp doğruladın. Sonuç bilgisini aşağıda görebilirsin.";
  if (s.source !== s.text)
    return "Belgeler içindeki güncel Gezi.txt dosyasını ZIP arşivine dönüştür.";
  if (!s.connected)
    return "USB belleği yeniden tak. Arşivi geri açarak saklanan notu denetle.";
  if (s.usb !== s.text)
    return s.clipboard
      ? "GEZİ adlı USB’yi aç. Yapıştır ile arşivi belleğe yaz."
      : "Belgeler’de Gezi.zip dosyasını kopyala. Hedefin GEZİ adlı USB bellek.";
  if (!s.reconnected)
    return "Dosya yöneticisinde “Güvenle çıkar” seçeneğiyle USB’yi ayır. Bu, bellekteki dosyaları silmez.";
  if (id === "daily-gnome" && !s.otherSpace)
    return "Çalışma alanı 2’ye geç. Penceren kaybolmuş gibi görünecek. Aynı düğmeyle ilk alana dön.";
  return "USB’de Gezi.zip arşivini aç. İçinden Gezi.txt dosyasını okuyup saatini kontrol et.";
}
function desktop(id, s) {
  const [name, launcher, manager, editor, pdf, archive, trip, place, time] =
    desktops[id];
  const area =
    id === "daily-gnome"
      ? button("space", s.area === 1 ? "Alan 2’ye geç" : "Alan 1’e dön")
      : "";
  const panel =
    '<div class="dypanel">' +
    (s.area === 1 ? button("toggle", launcher) : "") +
    area +
    "</div>";
  const box = (title, body) =>
    '<div class="dybox"><div class="dytitle"><strong>' +
    title +
    "</strong>" +
    button("home", "Kapat") +
    '</div><div class="dybody">' +
    body +
    "</div></div>";
  const folders =
    '<div class="dyfold">' +
    fileNames
      .map((t, i) =>
        i === 2 && !s.connected ? "" : tab("folder-" + i, t, s.folder === i),
      )
      .join("") +
    "</div>";
  const disk = button(
    s.connected ? "eject" : "attach",
    s.connected ? "GEZİ’yi güvenle çıkar" : "USB’yi tak",
  );
  const panes = [
    s.downloaded
      ? button("pdf", "▤ Program.pdf")
      : "<p>Bu klasöre henüz bir dosya indirmedin.</p>",
    button("edit", "Gezi.txt • Düzenle") +
      button("compress", "Gezi.txt → Sıkıştır…") +
      (s.source ? button("copy", "Gezi.zip • Kopyala") : ""),
    (s.usb
      ? button("inspect", "Gezi.zip • Arşivi aç")
      : "<p>GEZİ belleğinde dosya yok.</p>") + button("paste", "Yapıştır"),
  ];
  const screens = {
    home:
      '<div class="dyempty"><span>' +
      name +
      "</span><small>Sanal masaüstü</small></div>",
    menu: box(
      launcher,
      button("web", "Firefox") +
        button("files", manager) +
        "<p>" +
        manager +
        " dosya yöneticisidir. Klasörlerin ve takılı disklerin burada görünür.</p>",
    ),
    web: box(
      "Firefox",
      '<div class="dyurl">etkinlik.example / takvim</div><h2>' +
        trip +
        "</h2><p>Toplanma yerimiz ve saatimiz dosyada. PDF, sayfayı farklı cihazlarda aynı düzende gösterir.</p>" +
        main("download", "Program.pdf indir") +
        (s.downloaded ? note("✓ İndirilenler / Program.pdf") : ""),
    ),
    files: box(
      manager,
      folders + '<div class="dyfiles">' + panes[s.folder] + "</div>" + disk,
    ),
    pdf: box(
      pdf,
      '<div class="dypaper"><b>' +
        trip +
        "</b><p>" +
        place +
        "<br>Buluşma • " +
        time +
        "</p><small>Program.pdf &nbsp; 1 / 1</small></div>" +
        button("folder-1", "Belgeler’i aç"),
    ),
    edit: box(
      editor + " • Gezi.txt",
      '<label>Gezi notun<input data-draft="draft" maxlength="100" autocomplete="off" value="' +
        esc(s.draft) +
        '"></label><small>Yalnızca örnek saati yaz. Kişisel bilgi girme.</small>' +
        main("save", "Kaydet") +
        button("folder-0", "PDF’ye geri dön"),
    ),
    compress: box(
      archive + " • Sıkıştır",
      "<p>Gezi.txt → Gezi.zip</p>" +
        main("zip", "ZIP oluştur") +
        button("folder-1", "İptal"),
    ),
    archive: box(
      archive + " • GEZİ / Gezi.zip",
      button("verify", "Gezi.txt dosyasını oku") +
        button("files", manager + " uygulamasına dön"),
    ),
    proof: box(
      "GEZİ / Gezi.zip / Gezi.txt",
      "<pre>" + esc(s.usb) + "</pre>" + button("verify", "Aslıyla karşılaştır"),
    ),
  };
  return (
    title(
      trip,
      "Bu oturumda Firefox, " +
        editor +
        ", " +
        pdf +
        " ve " +
        archive +
        " kurulu. Örnek uygulama ve dosyalar bu deneyde kalır.",
    ) +
    note(
      s.area === 2
        ? "İlk alana dön. Açık pencereni orada bulacaksın."
        : objective(id, s),
    ) +
    '<div class="dywork dy' +
    id +
    '">' +
    (id === "daily-plasma" ? "" : panel) +
    (s.area === 2 ? screens.home : screens[s.app]) +
    (id === "daily-plasma" ? panel : "") +
    "</div>"
  );
}
const catalog = [
  [
    "Resmî depo",
    "Arch paket deposunda sürüm ve paketleyici bilgisini bul. Bu örnekte güncel sistem üzerinde metin düzenleyicisi kurmak istiyoruz.",
    "pacman -Si kate\nRepository : extra\nName       : kate\nPackager   : Arch Linux paketleyicisi",
  ],
  [
    "Flatpak",
    "Bu sanal Flatpak örneği tüm ev klasörüne erişmek istiyor. Yalnızca seçtiğin metni düzenlemek için bu iznin gerekip gerekmediğini değerlendir.",
    "Örnek düzenleyici\nYayıncı doğrulanmamış\nfilesystems=home;",
  ],
  [
    "AUR",
    "Arch User Repository topluluk tariflerini barındırır. PKGBUILD bir programı derlemek için çalıştırılabilen talimatlar içerir. Aşağıdaki kısa parçayı yalnızca oku.",
    'pkgname=ornek-not\nsource=("https://ornek.invalid/not.tar.gz")\nsha256sums=("SKIP")\n# package() içeriği verilmemiş',
  ],
];
function sourcesView(s) {
  const [name, tip, excerpt] = catalog[s.catalog ?? 0];
  return (
    title(
      "Aynı iş için üç kaynak",
      "Bir metin düzenleyicisine ihtiyacın var. Önce üç kaynağın bilgilerini aç. Bu örneklerin hiçbiri gerçek kurulum başlatmaz.",
    ) +
    '<div class="dyrow">' +
    catalog
      .map(([title], i) =>
        tab(
          "catalog-" + i,
          (s.reviewed.includes(i) ? "✓ " : "") + title,
          s.catalog === i,
        ),
      )
      .join("") +
    "</div>" +
    (s.catalog === undefined
      ? note("İlk kaynağı seçerek başlayabilirsin.")
      : '<div class="dybox"><div class="dybody"><h2>' +
        name +
        "</h2><p>" +
        tip +
        "</p><pre>" +
        esc(excerpt) +
        "</pre>" +
        [
          button("review-0", "Depo ve paketleyiciyi doğruladım"),
          button("trust", "Her uygulamaya ev klasörümü açarım") +
            button("review-1", "Yalnız gerekli erişimleri kabul ederim"),
          button("trust", "Tarifi doğrudan çalıştırırım") +
            button("review-2", "Kaynak ve tarif belirsiz, çalıştırmam"),
        ][s.catalog] +
        "</div></div>") +
    (s.reviewed.length === 3
      ? "<h2>Bu koşullarda hangi adımı seçersin?</h2>" +
        main("repo", "Resmî paketin işlem özetini incele") +
        button("trust", "Bilinmeyen tarifi çalıştır")
      : "") +
    (s.summary
      ? note(
          "Örnek işlem • Kate ve gereken bağımlılıklar. Sadece kurulum için yönetici izni gerekiyor. Güncel sistemde önceden incelediğin paketi onayla.",
        ) +
        main("install", "Sanal kurulumu onayla") +
        button("cancel", "Vazgeç")
      : "")
  );
}
const pipe = "journalctl --user -b | grep -i hata";
const commands = [
  [
    pipe,
    "journalctl bu açılışın kullanıcı kayıtlarını okur. | çıktıyı grep komutuna verir. -i harf büyüklüğünü yok sayar.",
  ],
  [
    "systemctl --user daemon-reload",
    "Yeni birim dosyalarını kullanıcı hizmet yöneticisine okut.",
  ],
  [
    "systemctl --user enable --now ozet.timer",
    "Zamanlayıcıyı şimdi başlat ve kullanıcı hizmet yöneticisi açıldığında etkinleşmesini sağla.",
  ],
  ["systemctl --user list-timers", "Sonraki çalışmayı listele."],
  [
    "journalctl --user -u ozet.service",
    "Zaman geldiğinde hizmetin ürettiği kaydı kontrol et.",
  ],
  [
    "systemctl --user disable --now ozet.timer",
    "Zamanlayıcıyı durdur ve sonraki oturumda başlamasını kaldır.",
  ],
  ["systemctl --user is-active ozet.timer", "Artık çalışmadığını kontrol et."],
];
export function dailyCommand(s, raw) {
  let cmd = String(raw)
    .trim()
    .replace(/\s+/g, " ")
    .replace(/ *\| */g, " | ");
  const idx = commands.findIndex(([c]) => c === cmd);
  let out = "";
  if (idx === 0 || cmd === "journalctl --user -b | grep hata") {
    out = "09:30 — hata, yazıcı çevrimdışı";
    if (idx === 0) {
      out += "\n09:44 — HATA, bağlantı kesildi";
      s.filtered = true;
    }
  } else if (cmd === "journalctl --user -b")
    out =
      "09:30 — hata, yazıcı çevrimdışı\n09:35 — oturum açıldı\n09:44 — HATA, bağlantı kesildi";
  else if (idx === 1 && s.created) {
    s.loaded = true;
  } else if (idx >= 1 && !s.loaded)
    out = s.created
      ? "Önce yeni dosyaları hizmet yöneticisine okut."
      : "Henüz ozet.timer dosyasını hazırlamadın.";
  else if (idx === 2) {
    s.timer = true;
    s.stopped = false;
    s.checked = false;
    s.ticked = false;
    s.listed = false;
    out = "Created symlink …/timers.target.wants/ozet.timer";
  } else if (idx === 3) {
    out = s.timer
      ? "NEXT 10:00 • ozet.timer → ozet.service"
      : "0 timers listed.";
    s.listed = !!s.timer;
  } else if (idx === 4) {
    out = s.ticked
      ? "10:00 • ozet.service • 2 hata satırı"
      : "-- No entries --";
    s.checked = !!s.ticked;
  } else if (idx === 5) {
    s.timer = false;
    s.stopped = true;
    out = "Removed …/timers.target.wants/ozet.timer";
  } else if (idx === 6) {
    out = s.timer ? "active" : "inactive";
  } else
    out =
      "Bu alıştırmada sadece görevdeki örnekler var. Gerçek sisteme komut gönderilmedi.";
  s.commands.push("$ " + cmd + (out ? "\n" + out : ""));
  s.commands = s.commands.slice(-8);
  s.draftCmd = "";
  if (idx === 6 && s.filtered && s.checked && s.stopped && !s.timer)
    return true;
}
function pipeView(s) {
  const idx = !s.filtered
    ? 0
    : !s.created
      ? -1
      : !s.loaded
        ? 1
        : !s.timer
          ? s.checked && s.stopped
            ? 6
            : 2
          : !s.listed
            ? 3
            : !s.ticked
              ? -2
              : !s.checked
                ? 4
                : 5;
  const task = commands[idx];
  return (
    title(
      "Bir işi zamanla, sonra geri al",
      "Örnek kullanıcı günlüğünde “hata” ve “HATA” geçen satırları bul. Zamanlayıcı, belirlediğin anda eşleşen hizmeti başlatır. Komuta dokunup Çalıştır’ı seçebilir veya komutu kendin yazabilirsin.",
    ) +
    '<pre class="dyterminal" aria-live="polite">' +
    esc(
      s.commands.slice(-2).join("\n") ||
        "09:30 — hata, yazıcı çevrimdışı\n09:35 — oturum açıldı\n09:44 — HATA, bağlantı kesildi",
    ) +
    "</pre>" +
    (idx === -1
      ? "<h2>Kullanıcı için iki dosya</h2><p>~/.config/systemd/user içinde aynı isimli bir hizmetle onu çağıran zamanlayıcının örnek bölümlerini incele. Bu örnekte %h ev klasörünü gösterir. Önceden hazırlanmış ozet programı, oturum açıkken her gün saat 10.00’da çalışsın.</p><pre># ozet.service\n[Service]\nType=oneshot\nExecStart=%h/bin/ozet\n\n# ozet.timer\n[Timer]\nOnCalendar=*-*-* 10:00:00\n[Install]\nWantedBy=timers.target</pre>" +
        main("prepare", "Örnek dosyaları kaydet")
      : idx === -2
        ? main("tick", "Sanal saati 10.00’a getir")
        : line(...task)) +
    '<label>Komut<input data-draft="draftCmd" value="' +
    esc(s.draftCmd) +
    '" maxlength="140" autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
    main("run", "Çalıştır")
  );
}
function settingsView(s) {
  return (
    title(
      "Ayarını başka bir oturuma taşı",
      "Ada iki ekranla çalışıyor. Deniz’in bilgisayarında tek ekran var. Yalnızca uyumlu ayarı taşı, değişikliği sınayıp geri al. Örnek profiller bu alıştırmaya ait.",
    ) +
    '<div class="dysplit"><div><h2>Ada · İki ekran</h2><div class="dydevice dark-mode">▣ Ekran 1 &nbsp; ▣ Ekran 2<br>Koyu tema</div><p>Aktarılacak ayarları işaretle.</p>' +
    tab(
      "theme",
      (s.theme === "dark" ? "✓ " : "") + "Koyu tema",
      s.theme === "dark",
    ) +
    tab(
      "monitors",
      (s.monitors === 2 ? "✓ " : "") + "İkinci ekran",
      s.monitors === 2,
    ) +
    "</div>" +
    '<div><h2>Deniz · Tek ekran</h2><div class="dydevice ' +
    (s.targetTheme === "dark" ? "dark-mode" : "") +
    '">▣ Ekran 1<br>' +
    (s.targetTheme === "dark" ? "Koyu" : "Açık") +
    " tema<br>▤ Ders.txt</div>" +
    button("backup", "Önceki ayarı sakla") +
    button("apply", "Seçilen ayarları uygula") +
    button("restore", "Eski ayara dön") +
    button("read", "Ders.txt dosyasını aç") +
    "</div></div>" +
    (s.backup ? note("Saklanan ayar • Açık tema, tek ekran") : "") +
    (s.opened ? "<pre>Ders.txt\nBugün ayarlarımı yedekledim.</pre>" : "")
  );
}
const originalSessionText = "Salı • Ders 1";
const newSessionText = "Salı • Ders 2";
function sessionView(s) {
  const intro = title(
    "Oturumu değiştir, notu koru",
    "Bu örnekte GNOME ve Xfce aynı bilgisayara kurulu. Oturum, giriş yaptıktan sonra açık tuttuğun çalışma ortamıdır. Ada’nın notunu koruyup Xfce ile yeniden aç.",
  );
  const page = s.loginStep || "pick";
  const dm = s.dm === "GDM" ? "GDM" : "LightDM";
  const change =
    dm === "GDM"
      ? "Sağ alttaki dişli simgesini aç."
      : "Üst paneldeki oturum menüsünü aç.";
  const open = button(
    "choose-session",
    dm === "GDM" ? "⚙ Oturum seçenekleri" : "Oturum ▾",
  );
  const menu = s.choosing
    ? '<div class="dyfold">' +
      ["GNOME", "Xfce"]
        .map((name) => tab("use-" + name, name, name === s.chosen))
        .join("") +
      "</div>"
    : "";
  const screen = (name, text) =>
    '<div class="dybox"><div class="dytitle"><b>' +
    name +
    '</b></div><div class="dybody">' +
    text +
    "</div></div>";
  if (page === "pick")
    return (
      intro +
      note(
        "Giriş ekranını sağlayan programa görüntü yöneticisi denir. İki örnek makineden birini seç. Birinde GDM, diğerinde LightDM çalışıyor. Ekran düzeni temaya göre değişebilir.",
      ) +
      button("dm-gdm", "GDM örneği") +
      button("dm-lightdm", "LightDM örneği")
    );
  if (page === "locked")
    return (
      intro +
      screen(
        "Ekran kilitli",
        "<p>Pencere ve kaydetmediğin yazı hâlâ açık. Kilidi açınca eski masaüstüne dönersin.</p>" +
          button("resume", "Kilidi aç • ada"),
      )
    );
  if (page === "switch")
    return (
      intro +
      screen(
        dm + " • Kullanıcı değiştir",
        "<p>Başka biri kendi oturumuna girebilir. Ada’nın programları hâlâ çalışıyor. Aynı hesabı başka bir masaüstüyle açmadan önce oturumundan çık.</p>" +
          button("resume", "ada oturumuna dön"),
      )
    );
  if (page === "warning")
    return (
      intro +
      screen(
        "Kaydedilmemiş değişiklikler",
        "<p>Bu düzenleyicinin açık notunda değişiklikler var. Oturumu kapatınca uygulamalar kapanır, kaydetmediğin satır kaybolabilir.</p>" +
          button("abort-logout", "Vazgeç ve notuna dön") +
          button("discard", "Kaydetmeden çık"),
      )
    );
  if (page === "confirm")
    return (
      intro +
      screen(
        "Oturum kapatılsın mı?",
        "<p>Notun diskte. Açık uygulamalar kapanacak. Kayıtlı dosyaların kendi ev klasöründe kalacak.</p>" +
          button("abort-logout", "Vazgeç") +
          main("logout-now", "Oturumu kapat"),
      )
    );
  if (page === "user")
    return (
      intro +
      screen(
        dm + " • Kullanıcı",
        "<p>Önce dosyayı kaydeden hesabı seç. Kullanıcı değişirse ev klasörü de değişir.</p>" +
          button("ada", "ada") +
          button("wrong-account", "deniz"),
      )
    );
  if (page === "selector")
    return (
      intro +
      note(change + " Xfce’yi seç ve oturum aç. Buraya hiçbir parola yazma.") +
      screen(
        dm + " • ada",
        (dm === "LightDM" ? open + menu : "") +
          "<p>Seçilen masaüstü • " +
          (s.chosen === "Xfce" ? "Xfce" : "GNOME") +
          "</p>" +
          button("enter-session", "Örnek parolayla giriş yap") +
          (dm === "GDM" ? open + menu : ""),
      )
    );
  const xfce = s.running === "Xfce";
  const program = xfce ? "Mousepad" : "Metin Düzenleyici";
  const launch = xfce ? "Thunar" : "Dosyalar";
  const controls =
    button("lock", "Kilitle") +
    button("switch", "Kullanıcı değiştir") +
    button("logout", "Oturumu kapat…");
  const document = s.fileOpen
    ? screen(
        program + (s.changed ? " • Ders.txt *" : " • Ders.txt"),
        "<pre>" +
          esc(s.changed ? newSessionText : s.onDisk) +
          "</pre>" +
          (s.changed
            ? button("save-text", "Kaydet")
            : s.onDisk === originalSessionText
              ? button("redo-edit", "Ders 2 değişikliğini tekrar yap")
              : "<small>✓ Diske kaydedildi</small>"),
      )
    : screen(
        launch + " • /home/ada",
        button("open-text", "Ders.txt dosyasını aç"),
      );
  const tip = s.changed
    ? "Yıldızlı değişiklik henüz kaydedilmedi. Ders 2 bilgisini koru. Kilitleme ve kullanıcı değiştirmeyi de deneyebilirsin."
    : s.onDisk === originalSessionText
      ? "Eski kaydın duruyor. Notu açıp “Ders 2” değişikliğini yeniden yap, kaydet ve oturumu kapat."
      : xfce
        ? "Thunar ile aynı notu aç. “Ders 2” diskte kalmış mı?"
        : "Oturumu kapat, sonra giriş ekranında aynı hesabı Xfce ile aç.";
  return (
    intro +
    note(tip) +
    '<div class="dywork dydaily-' +
    (xfce ? "xfce" : "gnome") +
    '"><div class="dypanel"><b style="color:white">' +
    (xfce ? "Xfce" : "GNOME") +
    " · ada</b>" +
    controls +
    "</div>" +
    document +
    "</div>"
  );
}
function sessionAction(s, k) {
  const page = s.loginStep || "pick";
  if (page === "pick" && ["dm-gdm", "dm-lightdm"].includes(k)) {
    s.dm = k === "dm-gdm" ? "GDM" : "LightDM";
    s.running = "GNOME";
    s.onDisk = originalSessionText;
    s.changed = true;
    s.fileOpen = true;
    s.loginStep = "in";
    return;
  }
  if (page === "in") {
    if (k === "lock") {
      s.loginStep = "locked";
      return;
    }
    if (k === "switch") {
      s.loginStep = "switch";
      return;
    }
    if (k === "logout") {
      s.loginStep = s.changed ? "warning" : "confirm";
      return;
    }
    if (k === "open-text") {
      s.fileOpen = true;
      if (s.running === "Xfce" && s.onDisk === newSessionText && !s.changed)
        return true;
      return;
    }
    if (k === "save-text" && s.fileOpen && s.changed) {
      s.changed = false;
      s.onDisk = newSessionText;
      return "Ders 2 kalıcı olarak saklandı.";
    }
    if (k === "redo-edit" && s.fileOpen) {
      s.changed = true;
      return;
    }
  }
  if (k === "resume" && ["switch", "locked"].includes(page)) {
    s.loginStep = "in";
    return;
  }
  if (k === "abort-logout" && ["warning", "confirm"].includes(page)) {
    s.loginStep = "in";
    return;
  }
  if (
    (k === "discard" && page === "warning") ||
    (k === "logout-now" && page === "confirm")
  ) {
    s.fileOpen = false;
    s.changed = false;
    s.chosen = s.running;
    s.running = null;
    s.loginStep = "user";
    if (k === "discard")
      return "Kaydedilmemiş değişiklik kayboldu. Oturum açıp notu tekrar düzenleyebilirsin.";
    return;
  }
  if (page === "user" && k === "wrong-account")
    return "Deniz’in klasörü farklı. Belge Ada’nın /home/ada klasöründe.";
  if (page === "user" && k === "ada") {
    s.loginStep = "selector";
    return;
  }
  if (page === "selector") {
    if (k === "choose-session") {
      s.choosing = !s.choosing;
      return;
    }
    if (s.choosing && ["use-Xfce", "use-GNOME"].includes(k)) {
      s.chosen = k.slice(4);
      s.choosing = false;
      return;
    }
    if (k === "enter-session") {
      s.running = s.chosen;
      s.loginStep = "in";
      s.choosing = false;
      return s.running === "GNOME"
        ? "Aynı masaüstüne geri geldin. Oturumu kapatıp girişte Xfce’yi seç."
        : "Xfce oturumundasın. Programlar kurulu kalır. Açık pencere listesi değişebilir.";
    }
  }
}

export function dailyAction(id, s, k, input) {
  if (id === "daily-session") return sessionAction(s, k);
  if (Object.hasOwn(desktops, id)) return desktopAction(id, s, k, input);
  if (k.startsWith("catalog-")) {
    s.catalog = Number(k.slice(-1));
    return;
  }
  if (k.startsWith("review-")) {
    const n = Number(k.slice(-1));
    if (s.catalog !== n) return;
    if (!s.reviewed.includes(n)) s.reviewed.push(n);
    return [
      "Resmî deposunu tanıdın. Bir sonraki kaynağı incele.",
      "Flatpak uygulamaları da geniş izin isteyebilir. Her iznin uygulamanın yapacağı iş için gerekli olup olmadığını sorgula.",
      "SKIP bu kontrolün atlandığını gösteriyor. Tam tarifi, değişiklikleri ve kaynak doğrulamasını incelemeden çalıştırma.",
    ][n];
  }
  switch (k) {
    case "trust":
      return "Bir topluluk paketi ya da izin isteği tek başına güven kanıtı değildir. Kaynağı ve gereken erişimi denetle.";
    case "repo":
      if (s.reviewed.length === 3) s.summary = true;
      return;
    case "cancel":
      s.summary = false;
      return "Örnek kurulum iptal edildi. Paketler değişmedi.";
    case "install":
      if (s.summary && s.reviewed.length === 3) {
        s.installed = true;
        s.summary = false;
        return true;
      }
      return;
    case "prepare":
      if (s.filtered) {
        s.created = true;
        return "Dosyalar hazır. Şimdi hizmet yöneticisinin okumasını sağla.";
      }
      return;
    case "tick":
      if (s.timer && s.listed) {
        s.ticked = true;
        return "Sanal saatte 10.00 oldu. Gerçek bilgisayarın saati değişmedi.";
      }
      return;
    case "run":
      return dailyCommand(s, input);
    case "theme":
      s.theme = s.theme === "dark" ? "light" : "dark";
      return;
    case "monitors":
      s.monitors = 3 - s.monitors;
      return;
    case "backup":
      if (s.applied)
        return "Eski ayarın duruyor. Değiştirdiğin ayarı yedeğin üzerine yazma.";
      s.backup = s.targetTheme;
      return "Açık temayı ve tek ekran düzenini geri almak için sakladın.";
    case "apply":
      if (!s.backup) return "Önce Deniz’in çalışan ayarını sakla.";
      if (s.monitors === 2)
        return "Bu bilgisayarda ikinci ekran yok. “İkinci ekran” işaretini kaldır.";
      if (s.theme !== "dark") return "Taşımak istediğin koyu temayı seç.";
      s.targetTheme = s.theme;
      s.applied = true;
      s.restored = false;
      return "Renkler değişti. İkinci ekran ayarı taşınmadı. Eski ayara geri dön.";
    case "restore":
      if (!s.applied) return "Önce farklı bir tema uygula.";
      s.targetTheme = s.backup;
      s.restored = true;
      s.applied = false;
      return "Ayar geri yüklendi. Kişisel dosyayı tekrar aç ve denetle.";
    case "read":
      s.opened = true;
      if (s.restored && s.targetTheme === "light") return true;
      return "Ayarı değiştirdikten sonra eski ayara dönüp dosyayı tekrar kontrol et.";
  }
}
const finalNotes = {
  "daily-session":
    "Aynı hesapla GNOME’dan Xfce’ye geçtin. Metin Düzenleyici kapanınca kaydedilmiş notun /home/ada klasöründe kaldı. Xfce’de başka bir programla aynı dosyayı açabildin.",
  "daily-sources":
    "Bu örnekte resmî depodaki paket yeterliydi. Flatpak ve AUR farklı güven kontrolleri gerektirir. Aynı kararı her uygulamaya otomatik uygulama.",
  "daily-pipe":
    "Hata satırlarını ayırdın. Zamanlayıcı kullanıcı hizmetini çağırdı. Sonunda inactive sonucu şu an çalışmadığını gösteriyor. Açılış bağlantısını da önceki adımda kaldırdın.",
  "daily-settings":
    "Deniz’in ayarını geri aldın. Kullanıcı belgesinin içeriği aynı kaldı.",
};
export function mountDaily(container, { state, save, exit, complete }) {
  const root = document.createElement("div");
  root.className = "dailylab";
  container.replaceChildren(root);
  state.runs ||= {};
  state.passed ||= {};
  const count = () => dailyIds.filter((id) => state.passed[id]).length;
  const screen = () => {
    const id = state.active;
    if (!dailyIds.includes(id))
      return (
        title(
          "Günlük kullanım",
          "Derslerin ayrı örnek bilgisayarları var. Her birini kaldığın yerden açabilirsin. Hiçbir işlem cihazına erişmez.",
        ) +
        '<div class="dylist">' +
        dailyIds
          .map((key) =>
            button(
              "open-" + key,
              "<b>" +
                (state.passed[key] ? "✓ " : "") +
                tasks[key][0] +
                "</b><span>" +
                tasks[key][1] +
                "</span>",
            ),
          )
          .join("") +
        "</div>"
      );
    const s = (state.runs[id] ||= newDailyTask());
    const view = Object.hasOwn(desktops, id)
      ? desktop(id, s)
      : id === "daily-session"
        ? sessionView(s)
        : id === "daily-sources"
          ? sourcesView(s)
          : id === "daily-settings"
            ? settingsView(s)
            : pipeView(s);
    return (
      '<div class="dypath">' +
      button("list", "← Deneyler") +
      "<b>" +
      tasks[id][0] +
      "</b></div>" +
      view +
      '<div role="status" id="dyresult" tabindex="-1"></div>' +
      (s.solved
        ? '<div class="dywon" tabindex="-1"><b>✓ Tamamladın</b><p>' +
          (finalNotes[id] ||
            "Belleği çıkarıp yeniden taktın. Kopya, kaydettiğin son notla eşleşiyor. Fiziksel bir bellekte de yedekleme bitince dosyayı yeniden açıp kontrol et.") +
          "</p>" +
          main("list", "Diğer deneyleri aç") +
          "</div>"
        : "") +
      "<details><summary>Denemeyi yenile</summary><p>Yalnızca bu örnek çalışma temizlenir. Tamamladığın görevlerin kaydı kalır.</p>" +
      button("restart", "Bu denemeyi sıfırla") +
      "</details>"
    );
  };
  function draw() {
    root.innerHTML =
      '<div class="dyhead"><strong>Günlük kullanım · ' +
      count() +
      "/" +
      dailyIds.length +
      "</strong>" +
      button("exit", "← Derse dön") +
      '</div><div class="dyinner">' +
      screen() +
      "</div>";
  }
  function show(k, input = "") {
    const id = state.active;
    let result,
      move = false;
    if (k === "exit") {
      save();
      exit();
      return;
    }
    if (k === "list") {
      state.active = "";
      move = true;
    } else if (k.startsWith("open-") && dailyIds.includes(k.slice(5))) {
      state.active = k.slice(5);
      move = true;
    } else if (k === "restart") {
      state.runs[id] = newDailyTask();
      move = true;
    } else {
      const s = state.runs[id];
      result = dailyAction(id, s, k, input);
      if (result === true) {
        s.solved = true;
        if (!state.passed[id]) {
          state.passed[id] = true;
          save();
          complete(id);
        }
      }
    }
    draw();
    save();
    const notification = root.querySelector("#dyresult");
    if (typeof result === "string") notification.textContent = result;
    const focus = move
      ? root.querySelector("h1")
      : result === true
        ? root.querySelector(".dywon")
        : result
          ? notification
          : k === "run"
            ? root.querySelector(".dyterminal")
            : root.querySelector('[data-daily="' + k + '"]') ||
              root.querySelector(".dybody") ||
              root.querySelector("h1");
    if (focus) {
      if (focus.tagName !== "BUTTON") focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
      focus.scrollIntoView({ block: move ? "start" : "nearest" });
    }
  }
  root.addEventListener("input", (e) => {
    const field = e.target.dataset.draft;
    if (field) {
      state.runs[state.active][field] = e.target.value;
      save();
    }
  });
  root.addEventListener("keydown", (e) => {
    const field = e.target.dataset.draft;
    if (field && e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      show(field === "draft" ? "save" : "run", e.target.value);
    }
  });
  root.addEventListener("click", (e) => {
    const el = e.target.closest("[data-daily]");
    if (!el) return;
    const k = el.dataset.daily;
    const field = root.querySelector("[data-draft]");
    if (k === "insert" && field) {
      field.value = el.textContent;
      state.runs[state.active].draftCmd = field.value;
      save();
      root.querySelector('[data-daily="run"]').focus();
      return;
    }
    show(k, field?.value);
  });
  draw();
}
