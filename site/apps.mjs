import { icon } from "./art.mjs";

// No process starts. All actions are scoped to one of six simulated workspaces.
const jobs = {
  web: [
    "Web",
    "Tarayıcılar",
    ["firefox", "chromium"],
    ["List_of_applications/Internet"],
  ],
  editor: [
    "Kod",
    "Editörler",
    ["code", "yay", "vscode"],
    ["Visual_Studio_Code", "Arch_User_Repository", "AUR_helpers"],
  ],
  music: ["Müzik", "Müzik", ["flatpak", "spotify"], ["Flatpak"]],
  call: [
    "Görüşme",
    "Ses ve bağlantı",
    ["discord"],
    ["Bluetooth", "WirePlumber"],
  ],
  office: [
    "Sunum",
    "Masaüstü ayarları",
    [],
    ["Locale", "CUPS", "Power_management"],
  ],
  game: [
    "Oyun",
    "Oyun araçları",
    ["steam", "wine"],
    ["Steam", "Wine", "NVIDIA", "PRIME"],
  ],
};
const tasks = Object.keys(jobs);
const packages = {
  firefox: ["Firefox", "firefox", "extra", "Tarayıcı · Gecko"],
  chromium: ["Chromium", "chromium", "extra", "Tarayıcı · Blink"],
  code: ["Code OSS", "code", "extra", "Açık kaynaklı editör"],
  vscode: [
    "Visual Studio Code",
    "visual-studio-code-bin",
    "AUR",
    "Microsoft’un ikili sürümü",
  ],
  yay: ["yay", "yay", "AUR", "Topluluk paketleri için yardımcı"],
  flatpak: [
    "Flatpak",
    "flatpak",
    "extra",
    "Uygulamaları ayrı ortamlarda çalıştırır",
  ],
  spotify: [
    "Spotify",
    "com.spotify.Client",
    "Flathub",
    "Flatpak · Müzik oynatıcı",
  ],
  discord: ["Discord", "discord", "extra", "Görüşme ve sohbet"],
  steam: ["Steam", "steam", "multilib", "Oyun kütüphanesi"],
  wine: ["Wine", "wine", "extra", "Windows uygulamalarını çalıştırır"],
};
const gpu = {
  nvidia: ["GeForce RTX 4060", "nvidia", "lib32-nvidia-utils"],
  hybrid: ["Intel + RTX 4060", "nvidia", "lib32-nvidia-utils"],
  nouveau: ["GTX 1060", "nouveau", "lib32-vulkan-nouveau"],
  amd: ["AMD Radeon", "amdgpu", "lib32-vulkan-radeon"],
  intel: ["Intel Graphics", "i915", "lib32-vulkan-intel"],
};
function profile(p) {
  const choice = p.graphics;
  if (
    ["hybrid", "nvidia"].includes(choice) &&
    (p.family === "older" || p.gpu === "nouveau")
  )
    return "nouveau";
  return Object.hasOwn(gpu, choice) ? choice : "nvidia";
}
function freshJob(id) {
  return {
    installed: [],
    tool: id === "office" ? "locale" : "center",
    note: "",
    output: id === "music" ? "hdmi" : "speaker",
    input: "internal",
  };
}
export function createApps(machine = {}, answers = {}) {
  const hardware = machine || {};
  return {
    active: "web",
    passed: {},
    card: profile(hardware.graphics ? hardware : answers || {}),
    kind: hardware.kind === "desktop" ? "desktop" : "laptop",
    data: Object.fromEntries(tasks.map((id) => [id, freshJob(id)])),
  };
}
const esc = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const term = (cmd) => '<pre class="ap-command">' + esc(cmd) + "</pre>";
const note = (text) => "<p>" + text + "</p>";
const area = (content) => '<div class="ap-row">' + content + "</div>";
const bar = (caption, on = false) =>
  '<div class="ap-signal ' +
  (on ? "on" : "") +
  '"><span>' +
  caption +
  "</span><i></i><i></i><i></i><i></i><i></i><i></i></div>";
const tools = {
  center: ["install", "Yazılımlar"],
  browser: ["pc", "Bağlantı aç"],
  editor: ["term", "AUR incele"],
  source: ["settings", "Flathub"],
  audio: ["settings", "Ses"],
  radio: ["wifi", "Bluetooth"],
  locale: ["settings", "Dil ve güç"],
  screens: ["pc", "Ekranlar"],
  print: ["files", "Yazdır"],
  graphics: ["pc", "Ekran kartı"],
  repo: ["settings", "Depolar"],
};
function deskTools(id) {
  return [
    "center",
    ...{
      web: ["browser"],
      editor: ["editor"],
      music: ["source", "audio"],
      call: ["radio", "audio"],
      office: ["locale", "screens", "print"],
      game: ["graphics", "repo"],
    }[id],
  ].filter((k) => id !== "office" || k !== "center");
}
const met = (d, k) => d.installed.includes(k);
const images = {
  firefox: [
    "#b34b1e",
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 4-6 14 0 18 6-4 6-14 0-18Z"/>',
  ],
  chromium: [
    "#185d9e",
    '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M5 6.5h1m2 0h1m-3 9 3-3 2 2 2-2 4 4"/>',
  ],
  discord: [
    "#5444b5",
    '<path d="M3 19V10a9 9 0 0 1 18 0v9M3 13h4v6H3zM21 13h-4v6h4M19 19q-1 3-7 3"/>',
  ],
  spotify: [
    "#117657",
    '<path d="M9 16V6l12-3v13M9 10l12-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  ],
  steam: [
    "#1c466d",
    '<path d="M7 6h10q3 0 4 5l1 5q0 6-6 0H8q-6 6-6 0l1-5q1-5 4-5ZM6 11h4m-2-2v4m7-1h.1m3-2h.1"/>',
  ],
  code: ["#036885", '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18"/>'],
  vscode: [
    "#2449a8",
    '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m8 9-3 3 3 3m8-6 3 3-3 3m-3-8-2 10"/>',
  ],
};
function appIcon(key) {
  const image = images[key];
  if (!image)
    return icon(tools[key]?.[0] || (key === "wine" ? "term" : "install"));
  const [fill, shape] = image;
  return (
    '<svg aria-hidden="true" viewBox="-4 -4 32 32" fill="none" stroke="#fff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="-4" y="-4" width="32" height="32" rx="7" fill="' +
    fill +
    '" stroke="none"/>' +
    shape +
    "</svg>"
  );
}

// Each instruction follows the state of the computer, even when actions are taken out of order.
function guide(s) {
  const id = s.active,
    d = s.data[id],
    has = (k) => met(d, k);
  if (d.done)
    return [
      "Görev tamamlandı",
      {
        web: "Bir bağlantı seçtiğin tarayıcıda açıldı. Diğer tarayıcıyı kaldırdıktan sonra aynı bağlantıyı tekrar açarak sonuca baktın.",
        editor:
          "İki editörde de aynı dosyayı açtın. Sürümü seçerken eklenti, lisans ve paket kaynağına bak. AUR paketlerinin bakımından kullanıcı sorumludur.",
        music:
          "Spotify’nın paket kimliğini doğruladın, ses çıkışını seçtin ve örnek parçayı oynattın.",
        call: "Kulaklıkla dinlerken bağımsız mikrofonu kullandın. Bozuk ses çıkarsa uygulamadaki ve sistemdeki aygıtları ayrı ayrı kontrol et.",
        office:
          "İkinci ekranda sunumu açtın, güç profilini seçtin ve test sayfasını aldın.",
        game: "Steam oyununda Proton, bağımsız Windows programında Wine kullandın. Uyumluluk her oyunda ve her sürümde değişebilir.",
      }[id],
      "Bu çalışma alanında denemeye devam edebilirsin. Bir görevi tekrarlaman önceki başarını korur.",
    ];
  switch (id) {
    case "web":
      if (!d.preview?.firefox || !d.preview?.chromium) {
        const target = d.preview?.firefox ? "chromium" : "firefox";
        return [
          "Bir sayfayı iki tarayıcıda dene",
          "Firefox ve Chromium aynı sayfayı farklı yazılım motorlarıyla çizer. İkisini de kur, örnek sayfayı her birinde aç.",
          has(target)
            ? "Yazılımlar’da " +
              packages[target][0] +
              " için Aç’ı seç. Sayfayı doğrula’ya bas, ardından Yazılımlar’a dön."
            : "Yazılımlar’da " +
              packages[target][0] +
              " için Kur’u seç. Bu eğitim paneli, gerçek terminalde kullanacağın komutları gösterir. Paket adını inceleyip onayla.",
        ];
      }
      if (!has(d.default))
        return [
          "Bağlantılar nerede açılsın?",
          "Varsayılan tarayıcı, bir mesajdaki bağlantıya dokunduğunda açılır. Birden çok tarayıcı kurduğunda bu tercihi ayrıca belirleyebilirsin.",
          "Yazılımlar’dan sevdiğin tarayıcıyı açıp varsayılan olarak ayarla. Kaldırdıysan yeniden kurabilirsin.",
        ];
      if (has(d.default === "firefox" ? "chromium" : "firefox"))
        return [
          "Kullanmadığını kaldır",
          "Varsayılan tarayıcın " +
            packages[d.default][0] +
            ". Diğerini kaldırarak bir paket silindiğinde nelerin değiştiğini gör.",
          "Yazılımlar’ı aç. Varsayılan olarak seçmediğin tarayıcıda Kaldır’ı kullan. Gerçekte işlem özetindeki diğer paketlere de bak.",
        ];
      return [
        "Dışarıdan bağlantı aç",
        "Tarayıcı seçiminin gerçekten uygulandığını bir bağlantıyı açarak doğrula.",
        "Alt panelden Bağlantı aç’ı seç. Mesajdaki ders sayfasını aç.",
      ];
    case "editor":
      if (!d.ossSeen && has("vscode"))
        return [
          "Editör çakışması",
          "İlk örnekte Code OSS kullanılacak. İki paket aynı komutun sahibi olamaz.",
          "Yazılımlar’dan Visual Studio Code’u kaldır. Denetlediğin tarifi bu provada tekrar kullanabilirsin.",
        ];
      if (!d.ossSeen)
        return [
          "Önce resmî depoyu dene",
          "Code OSS, Visual Studio Code’un açık kaynak kodundan derlenir. Arch bunu code adıyla sunar. Örnekteki dosyayı bu sürümle aç.",
          "Yazılımlar’dan Code OSS’yi kurup aç. Dosyanın içeriğini doğrula.",
        ];
      if (!d.reviewed)
        return [
          "Topluluk tarifini oku",
          "AUR, kullanıcıların paket hazırlama tariflerini paylaştığı yerdir. PKGBUILD derleme sırasında komut çalıştırabilir. Örnekte yay tarifine ve ek dosyalarına bak.",
          "AUR incele’yi aç. Şüpheli komut içeren değişikliği reddet. Kaynağı ve yapılan işleri doğrulamadan gerçek bir tarifi çalıştırma.",
        ];
      if (!has("yay"))
        return [
          "Yardımcıyı kur",
          "yay, AUR işlerini kolaylaştırır. Önce tarifi elle denetledin. Normal kullanıcının makepkg aracıyla yay paketini oluşturmasını dene.",
          "Yazılımlar’da yay için Kur’u seç. Hazırlık paketleri, tarif ve derleme sırasını oku. yay zorunlu değildir.",
        ];
      if (has("code"))
        return [
          "Çakışmayı çöz",
          "code ve visual-studio-code-bin aynı komut adını sağlar. Örnekte çalışmanı kaydettik. İkinci editörü denemeden önce Code OSS’yi kaldır.",
          "Yazılımlar → Code OSS → Kaldır. Dosyan kullanıcı klasöründe kalır.",
        ];
      if (!d.vendorReview)
        return [
          "İkinci tarifi de denetle",
          "yay kullanmak, paketi güvenilir yapmaz. Microsoft’un derlenmiş uygulamasını alan tarifi ayrıca incele.",
          "AUR incele’yi aç. Kaynak ve doğrulama bilgilerini karşılaştır. Yalnız bu provada sunulan denetlenmiş örneği onayla.",
        ];
      return [
        "Aynı dosyayı karşılaştır",
        "Yazılımlar’da Visual Studio Code’u kurup aç. İki dağıtım aynı metni okuyabilir. Eklenti listeleri ve lisans koşulları farklı olabilir.",
        "Onay ekranında paket adını incele. Editörü açıp önceki dosyayı kontrol et.",
      ];
    case "music":
      if (!has("flatpak"))
        return [
          "Flatpak’i hazırla",
          "Flatpak ayrı çalışma ortamları sağlar. İçine uygulama eklemek için önce yöneticisini kur.",
          "Yazılımlar → Flatpak → Kur. Örnekte paket yöneticisi pacman, flatpak paketini Arch’ın extra deposundan alır.",
        ];
      if (!d.flathub)
        return [
          "Bir kaynak ekle",
          "Flathub, Flatpak uygulamaları sunar. Kaynağı sadece kendi hesabına ekleyeceksin.",
          "Alt panelden Flathub’ı aç. Adresi incele, kaynağı ekle ve listede göründüğünü kontrol et.",
        ];
      if (!has("spotify"))
        return [
          "Spotify’yı kur",
          "Bir Flatpak uygulaması da izin ister. com.spotify.Client adını, kaynağı ve izinlerin neye eriştiğini incele.",
          "Yazılımlar → Spotify → Kur. Bu örnek Flathub dağıtımını kullanır. Gerçek kurulumda yayıncıyı ayrıca doğrula.",
        ];
      if (d.output !== "speaker")
        return [
          "Ses gelmiyor",
          "Ses HDMI üzerinden sessiz ekrana gidiyor. Ses çıkışını bilgisayarın hoparlörüne yönlendir.",
          "Ses → Hoparlör. Çıkış, sesi duyduğun aygıttır.",
        ];
      return [
        "Örnek parçayı dinlemeyi dene",
        "Ses çubuğunu kontrol et. Bu provada ses dalgasını göreceksin. Gerçek müzik çalmaz ve hesap açılmaz.",
        "Yazılımlar’dan Spotify’yı aç. Örneği oynat ve ses göstergesine bak.",
      ];
    case "call":
      if (!has("discord"))
        return [
          "Görüşmeyi hazırla",
          "Discord’u resmî Arch deposundan kur. Ardından kulaklığı eşleştirecek ve mikrofonu deneyeceksin.",
          "Yazılımlar → Discord → Kur.",
        ];
      if (!d.paired)
        return [
          "Kulaklığı bağla",
          "Bluetooth yakındaki cihazların kablosuz bağlantısıdır. Bu örnekte kendi kulaklığının adı Ada BT. Komşunun aygıtını bağlama.",
          "Bluetooth’u aç. Kulaklığı eşleştirme moduna al, aygıt adına bak ve bağla.",
        ];
      if (d.output !== "bt" || d.input !== "usb")
        return [
          "Dinleme ve konuşmayı ayır",
          "A2DP kulaklığa kaliteli ses gönderir. Mikrofon için ayrı USB aygıtı seçerek kulaklığın görüşme profiline geçmesini önle.",
          "Ses’i aç, çıkışı Ada BT, girişi USB mikrofon olarak ayarla.",
        ];
      return [
        "Toplantıdan önce dene",
        "Discord’daki mikrofon denemesi, seçili girişten ses alındığını gösterir. Giriş sessizdeyse aç.",
        "Yazılımlar’dan Discord’u aç, mikrofonu etkinleştir ve prova yap. Gerçek ses alınmaz.",
      ];
    case "office":
      if (!d.turkish || !d.power)
        return [
          "Sunum için sistemi hazırla",
          "Türkçe tarih ve sayılar için bölgesel ayarı değiştir. Güç profilini seç. Bu örnekte Türkçe çeviriler ve tr_TR.UTF-8 önceden hazırlanmış.",
          "Dil ve güç’te Türkçe’yi seçip oturumu yeniden aç. " +
            (s.kind === "desktop"
              ? "Masaüstünde Dengeli profili kullan."
              : "Pil azalıyor. Güç tasarrufunu seç."),
        ];
      if (!d.extended)
        return [
          "Sunumu ikinci ekrana taşı",
          "Ekranı genişletirsen notların sende kalır. Hz, görüntünün bir saniyede kaç kez yenilendiğini gösterir. Bu örnekte projektör 60 Hz destekler.",
          "Ekranlar → Genişlet → 60 Hz. Uygula ve görüntü gelirse ayarları koru. 120 Hz denersen ayarı geri al.",
        ];
      if (!d.show)
        return [
          "Sunumu göster",
          "İki ekranda farklı içerik gösterebilirsin. Notların öğrenciler tarafından görülmediğini kontrol et.",
          "Ekranlar’da sunumu ikinci ekrana gönder.",
        ];
      return [
        "Ders notlarını yazdır",
        "CUPS yazdırma işlerini sıralar. Atölye yazıcısı bu örnekte daha önce eklenmiş. Kuyruğu inceleyip bir sayfa gönder.",
        "Yazdır’ı aç. A4 boyutunu ve bir kopyayı seç. İşi gönder ve çıktıyı kontrol et.",
      ];
    case "game":
      if (!d.driverSeen)
        return [
          "Oyun ekran kartını bul",
          "Sürücü, Linux ile kart arasında bağlantı kurar. Bu bilgisayarda çalışan sürücüyü kontrol et. Paket adını sadece markadan tahmin etme.",
          "Ekran kartı → Etkin sürücüyü göster. Birden çok kart varsa oyunu çalıştıracak olanı incele.",
        ];
      if (!d.multilib || !d.provider)
        return [
          "32 bit bileşeni eşleştir",
          "Steam için multilib deposunu aç ve mevcut 64 bit sürücüye uygun 32 bit Vulkan paketini seç. Bu örnekte ana sürücü hazır.",
          "Depolar’ı aç, multilib’i etkinleştir. " +
            gpu[s.card][0] +
            " için " +
            gpu[s.card][2] +
            " seç. Gerçekte sağlayıcı sorusu kurulum sırasında da gelebilir.",
        ];
      if (!d.ranSteam)
        return [
          "Bir Windows oyunu çalıştır",
          "Proton, Windows için hazırlanmış bazı oyunların Linux’ta çalışmasını sağlar. Örnek oyunun ayarını değiştir.",
          "Yazılımlar’dan Steam’i kurup aç, Uyumluluk’tan Proton’u seç, ardından Oyna’ya bas.",
        ];
      return [
        "Bağımsız bir program dene",
        "Bir Windows uygulamasını Steam dışında Wine ile açabilirsin. Wine güvenli bir yalıtım sağlamaz. Kaynağı belirsiz dosyaları açma.",
        "Yazılımlar’dan Wine’ı kurup aç. Kaynağını bildiğin örnek Notlar.exe dosyasını çalıştır.",
      ];
  }
}

// Commands are display strings. Only buttons in the current simulated window can change it.
function transaction(s, key, remove = false) {
  const d = s.data[s.active],
    has = (k) => met(d, k);
  const [name, pkg, repo] = packages[key];
  const msg = (error) => ({ error });
  if (remove) {
    if (key === "flatpak" && has("spotify"))
      return msg(
        "Önce Spotify’yı Flatpak üzerinden kaldır. Böylece aynı yöneticiyle kaldırmayı denemiş olursun.",
      );
    if (key === d.default)
      return msg(
        "Bu tarayıcı varsayılan. Diğer tarayıcıyı açıp varsayılan yaptıktan sonra yeniden dene.",
      );
    return {
      cmd:
        key === "spotify"
          ? "flatpak uninstall --user " + pkg
          : "sudo pacman -R " + pkg,
      body:
        "Kaldırılacak paket · " +
        pkg +
        ". Bu provadaki belgelerin korunur. Gerçekte diğer paketlerin bu programa ihtiyaç duyup duymadığını incele.",
    };
  }
  if (key === "vscode") {
    if (!has("yay"))
      return msg(
        "Bu yol yay aracını kullanıyor. AUR incele ile başlayıp yay’ı kur.",
      );
    if (has("code"))
      return msg(
        "Paket çakışması · code zaten kurulu. Çalışmanı kaydet, Code OSS’yi kaldır ve yeniden dene.",
      );
    if (!d.vendorReview)
      return msg("Önce AUR incele bölümünden bu paketin tarifini denetle.");
    return {
      cmd: "yay -S visual-studio-code-bin",
      body: "Normal kullanıcı olarak çalıştır. yay, AUR tarifini indirir ve bağımlılıkları hazırlar. Bu simülasyonda incelediğin tarifin sürümü değişmedi.",
    };
  }
  if (key === "code" && has("vscode"))
    return msg(
      "İki paket aynı komutu kullanıyor. Önce Visual Studio Code’u kaldır.",
    );
  if (key === "yay") {
    if (!d.reviewed)
      return msg("Tarif henüz incelenmedi. Alt panelde AUR incele’yi aç.");
    return {
      cmd: "sudo pacman -Syu --needed base-devel git\ngit clone https://aur.archlinux.org/yay.git\ncd yay\n# PKGBUILD ve ek dosyaları denetle\nmakepkg -si",
      body: "Özet · Araçları yükle, tarifi indir ve dosyaları oku. makepkg normal kullanıcı olarak paketi derler. -s bağımlılıkları alır, -i kurar. Gerçekte komutları incelemeden topluca çalıştırma.",
    };
  }
  if (key === "spotify") {
    if (!has("flatpak") || !d.flathub)
      return msg("Önce Flatpak’i kur ve alt panelde Flathub kaynağını ekle.");
    return {
      cmd: "flatpak install --user flathub com.spotify.Client",
      body: "İzinlerden örnekler · Ağ, ses, Müzik ve Resimler klasörlerini okuma. Flathub’daki dağıtımın geliştiricisi, uygulamanın yayıncısından farklı olabilir.",
    };
  }
  if (key === "steam" && (!d.provider || !d.multilib))
    return msg(
      "Steam multilib deposunda. Önce Ekran kartı ve Depolar bölümlerinde paketi eşleştir.",
    );
  return {
    cmd:
      "sudo pacman -Syu " + pkg + (key === "steam" ? " " + gpu[s.card][2] : ""),
    body:
      "Resmî " +
      repo +
      " deposu · " +
      name +
      ". sudo yönetici izni ister. -Syu tüm sistemi günceller ve bu paketi bağımlılıklarıyla kurar. Örnekte Arch duyuruları ve boş alan kontrol edildi. Gerçek sisteme kurarken işlem listesinin tamamını oku.",
  };
}
function view(s) {
  const id = s.active,
    d = s.data[id],
    has = (k) => met(d, k),
    actions = {};
  const button = (key, label, fn, cls = "", pressed) => {
    actions[key] = fn;
    return (
      '<button type="button" data-apps="' +
      key +
      '" class="' +
      cls +
      '"' +
      (pressed === undefined ? "" : ' aria-pressed="' + pressed + '"') +
      ">" +
      label +
      "</button>"
    );
  };
  const pick = (field, value, label) =>
    button(
      field + "-" + value,
      label,
      () => {
        d[field] = value;
      },
      "choice",
      d[field] === value,
    );
  const error = (m) => {
    d.error = m;
  };
  const say = (m) => {
    d.note = m;
  };
  const win = (name) => {
    d.tool = name;
    delete d.tx;
  };
  const finish = (m) => {
    say(m);
    d.done = true;
    s.passed[id] = true;
  };
  const check = (key, remove) => {
    const t = transaction(s, key, remove);
    if (t.error) error(t.error);
    else d.tx = { key, remove };
  };
  const links = jobs[id][3]
    .map(
      (k) =>
        '<a target="_blank" rel="noopener" href="https://wiki.archlinux.org/title/' +
        k +
        '">' +
        k.replaceAll("_", " ") +
        " ↗</a>",
    )
    .join(" · ");
  const tx = d.tx;
  function center() {
    if (tx) {
      const { key, remove } = tx,
        t = transaction(s, key, remove);
      return (
        "<h3>İşlem özeti · " +
        packages[key][0] +
        "</h3>" +
        term("$ " + t.cmd) +
        note(t.body) +
        (t.cmd.startsWith("sudo pacman -Syu")
          ? "<details><summary>Komutu parça parça oku</summary><p><b>sudo</b> bu işlem için yönetici yetkisi ister. <b>pacman</b> Arch paketlerini yönetir. <b>-S</b> depodaki paketle eşitler, <b>y</b> paket listesini yeniler ve <b>u</b> sistemi yükseltir. Birlikte gereken diğer paketlere bağımlılık denir. Sadece listeyi yenileyip tek programı kurmak sürümleri uyumsuz bırakabilir.</p></details>"
          : "") +
        area(
          button("cancel", "Vazgeç", () => {
            delete d.tx;
            say("İşlem iptal edildi. Paketler değişmedi.");
          }) +
            button(
              "apply",
              remove ? "Kaldırmayı onayla" : "Kurulumu onayla",
              () => {
                if (t.error) return error(t.error);
                if (remove) {
                  d.installed = d.installed.filter((k) => k !== key);
                  if (key === "flatpak") delete d.flathub;
                } else if (!has(key)) d.installed.push(key);
                delete d.tx;
                say(
                  packages[key][0] +
                    (remove ? " kaldırıldı." : " kuruldu.") +
                    (remove
                      ? ""
                      : " Paket sorgusu · " +
                        (key === "spotify"
                          ? "flatpak info --user "
                          : "pacman -Q ") +
                        packages[key][1] +
                        " → kurulu"),
                );
              },
              "main",
            ),
        )
      );
    }
    return (
      '<div class="ap-counter">Bu görevde ' +
      d.installed.length +
      " / " +
      jobs[id][2].length +
      " kurulu</div>" +
      jobs[id][2]
        .map((key) => {
          const [name, pkg, repo, desc] = packages[key];
          return (
            '<div class="ap-package">' +
            appIcon(key) +
            "<div><strong>" +
            name +
            "</strong><small>" +
            desc +
            "</small><small>" +
            repo +
            " · " +
            pkg +
            (has(key) ? " · ✓ Kurulu" : "") +
            "</small></div>" +
            area(
              has(key)
                ? button("open-" + key, "Aç", () => win(key), "main") +
                    button("remove-" + key, "Kaldır", () => check(key, true))
                : button(
                    "install-" + key,
                    "Kur",
                    () => check(key, false),
                    "main",
                  ),
            ) +
            "</div>"
          );
        })
        .join("")
    );
  }
  function renderTool() {
    switch (d.tool) {
      case "center":
        return center();
      case "firefox":
      case "chromium": {
        const browser = d.tool;
        return (
          '<div class="ap-url">←　↻　 file:///home/ada/ders.html</div><div class="ap-page"><strong>Merhaba, Arch!</strong><small>1. ders · Kendi sistemini tanı</small></div>' +
          area(
            button(
              "preview",
              "Sayfayı doğrula",
              () => {
                d.preview ??= {};
                d.preview[browser] = true;
                say("✓ " + packages[browser][0] + " dosyayı gösterdi.");
              },
              "main",
            ) +
              button(
                "default",
                d.default === browser ? "✓ Varsayılan" : "Varsayılan yap",
                () => {
                  d.default = browser;
                  say(packages[browser][0] + " artık varsayılan tarayıcın.");
                },
              ),
          ) +
          note("İşin bitince alt panelden Yazılımlar’a dön.")
        );
      }
      case "browser":
        return (
          note("Gelen kutusu · Ada’dan yeni ders bağlantısı") +
          button(
            "link",
            "Ders sayfasını aç ↗",
            () => {
              if (!has(d.default))
                return error("Bir tarayıcı açıp varsayılan yap.");
              const other = d.default === "firefox" ? "chromium" : "firefox";
              win(d.default);
              if (d.preview?.firefox && d.preview?.chromium && !has(other))
                finish(
                  "✓ Bağlantı " +
                    packages[d.default][0] +
                    " ile açıldı. Diğer tarayıcı kaldırıldı.",
                );
              else
                say(
                  "Bağlantı açıldı. Kalan işleri görev panelinde görebilirsin.",
                );
            },
            "main",
          )
        );
      case "code":
      case "vscode":
        return (
          '<div class="ap-url">Dosya　Düzenle　Görünüm</div>' +
          term("~/Belgeler/ders.html\n1  <h1>Merhaba, Arch!</h1>") +
          note(
            d.tool === "code"
              ? "Code OSS · Bu örnekte eklenti kaynağı Open VSX."
              : "Microsoft Visual Studio Code · Visual Studio Marketplace. Bu uygulama için Microsoft lisansı geçerli.",
          ) +
          button(
            "file",
            "Dosya içeriğini kontrol et",
            () => {
              if (d.tool === "code") {
                d.ossSeen = true;
                say(
                  "✓ ders.html kullanıcı klasöründe. Paketi kaldırman bu dosyayı silmez.",
                );
              } else if (d.ossSeen) finish("✓ Aynı ders.html dosyası açıldı.");
              else error("İlk olarak Code OSS ile dosyayı açıp doğrula.");
            },
            "main",
          )
        );
      case "editor":
        if (!d.reviewed)
          return (
            note(
              "AUR · yay · İnceleme için kısaltılmış iki örnek. Şüpheli satır bu ders için eklendi.",
            ) +
            term(
              "PKGBUILD · A\nsource → github.com/Jguer/yay\nbuild() → make\npackage() → make install\n\nDeğişiklik · B\n+ install dosyası → kişisel dosyaları\n  bilinmeyen bir sunucuya gönder",
            ) +
            area(
              button("accept", "B’yi çalıştır", () =>
                error(
                  "Bu dosya kişisel verileri göndermeye çalışıyor. İşlem durduruldu. Kaynağın yanı sıra betikleri de incele.",
                ),
              ) +
                button(
                  "reject",
                  "B’yi reddet, A’yı incele",
                  () => {
                    d.reviewed = true;
                    say(
                      "✓ B reddedildi. Bu örnekte A’nın kaynağı, değişiklikleri ve ek betikleri ayrıca denetlendi. Gerçekte bu özet tek başına yeterli olmaz.",
                    );
                  },
                  "main",
                ),
            )
          );
        return (
          note("AUR · visual-studio-code-bin · Denetlenmiş örneğin özeti") +
          term(
            "Kaynak  → Microsoft indirme adresi\nBütünlük → Dosya özeti eşleşti\nEk dosyalar → İncelendi\nÇakışma → code",
          ) +
          note(
            "Özetin eşleşmesi tek başına güvenlik garantisi vermez. Ek dosyaları ve build, package komutlarını da oku. Emin değilsen resmî depodaki Code OSS’yi kullan.",
          ) +
          button(
            "review",
            "Kaynağı ve işlemleri kontrol ettim",
            () => {
              d.vendorReview = true;
              say("✓ İkinci tarif incelendi. Yazılımlar’a dönebilirsin.");
            },
            "main",
          )
        );
      case "yay":
        return (
          term("$ yay --version\nyay · örnek sürüm") +
          note(
            "Bu AUR yardımcısı topluluk tariflerini otomatik derleyebilir. Paket değiştiğinde dosyalarını yeniden incele.",
          )
        );
      case "flatpak":
      case "source":
        return (
          term(
            d.flathub
              ? "$ flatpak remotes --user\nName     Options\nflathub  user"
              : "$ flatpak remote-add --user --if-not-exists flathub https://flathub.org/repo/flathub.flatpakrepo",
          ) +
          note(
            "Bu örnekte kaynak, Ada’nın hesabına eklenecek. --user sadece bu kullanıcı demektir.",
          ) +
          button(
            "remote",
            d.flathub ? "Kaynağı denetle" : "Flathub’ı ekle",
            () => {
              if (!has("flatpak"))
                return error(
                  "flatpak komutu bulunamadı. Yazılımlar’da Flatpak’i kur.",
                );
              d.flathub = true;
              say("✓ Flathub kullanıcının kaynakları arasına eklendi.");
            },
            "main",
          )
        );
      case "spotify":
        return (
          term("$ flatpak run com.spotify.Client") +
          '<div class="ap-record"><i>♫</i><div>Sabah yürüyüşü<small>Deneme listesi · 02:43</small></div></div>' +
          bar("Seviye", d.playing && d.output === "speaker") +
          button(
            "play",
            d.playing ? "Duraklat" : "▷ Oynat",
            () => {
              d.playing = !d.playing;
              if (d.playing && d.output === "speaker")
                finish("✓ Ses göstergesi hareketli. Hoparlör seçimin doğru.");
              else if (d.playing)
                error(
                  "Ses HDMI çıkışına gidiyor. Ses panelinden Hoparlör’ü seç, ardından oynatmayı tekrar dene.",
                );
            },
            "main",
          )
        );
      case "radio":
        return (
          note("Bluetooth · Çevredeki aygıtlar") +
          area(
            button(
              "bt",
              d.bt ? "Bluetooth’u kapat" : "Bluetooth’u aç",
              () => {
                d.bt = !d.bt;
                if (!d.bt) {
                  d.paired = false;
                  d.output = "speaker";
                }
              },
              "choice",
              !!d.bt,
            ) +
              button("pairing", "Kulaklığı eşleştirme moduna al", () => {
                d.pairing = true;
                say("Ada BT bulunabilir durumda.");
              }),
          ) +
          (d.bt
            ? area(
                button("unknown", "Misafir · Bağlan", () =>
                  error(
                    "Bu aygıt sana ait değil. Kendi kulaklığının adına bak.",
                  ),
                ) +
                  (d.pairing
                    ? button(
                        "pair",
                        d.paired ? "✓ Ada BT bağlı" : "Ada BT · Bağlan",
                        () => {
                          d.paired = true;
                          say(
                            "✓ Kulaklık bağlandı. Ses çıkışında seçebilirsin.",
                          );
                        },
                        "main",
                      )
                    : ""),
              )
            : note(
                "Bluetooth kapalı. Örnek bilgisayarda BlueZ hizmeti çalışıyor.",
              ))
        );
      case "audio":
        return (
          "<strong>Ses çıkışı</strong>" +
          area(
            pick("output", "speaker", "Hoparlör") +
              pick("output", "hdmi", "HDMI") +
              (d.paired ? pick("output", "bt", "Ada BT · A2DP") : ""),
          ) +
          (id === "call"
            ? "<strong>Ses girişi</strong>" +
              area(
                pick("input", "internal", "Dahili mikrofon") +
                  pick("input", "usb", "USB mikrofon"),
              )
            : note(
                "HDMI çıkışı görüntüyle birlikte ses de gönderebilir. Örnek ekranın hoparlörü yok.",
              )) +
          term(
            "Çıkış → " +
              ({ speaker: "Hoparlör", hdmi: "HDMI", bt: "Ada BT" }[d.output] ||
                (id === "call" ? "Hoparlör" : "HDMI")) +
              (id === "call"
                ? "\nGiriş → " +
                  (d.input === "usb" ? "USB mikrofon" : "Dahili mikrofon")
                : ""),
          )
        );
      case "discord":
        return (
          note("Kullanıcı ayarları › Ses ve görüntü") +
          note("Giriş ve çıkış aygıtı · Sistem varsayılanları") +
          bar("Mikrofon", d.mic && d.input === "usb") +
          area(
            button(
              "mute",
              d.mic ? "Mikrofonu kapat" : "Mikrofonu aç",
              () => {
                d.mic = !d.mic;
              },
              "choice",
              !!d.mic,
            ) +
              button(
                "check",
                "Mikrofonu dene",
                () => {
                  if (!d.paired || d.output !== "bt")
                    return error(
                      "Kulaklık bağlı ve ses çıkışı olarak seçili olmalı.",
                    );
                  if (!d.mic || d.input !== "usb")
                    return error(
                      "Ses gelmedi. USB mikrofonu seçip sessizden çıkar.",
                    );
                  finish("✓ Örnek sinyal USB mikrofondan Ada BT’ye ulaştı.");
                },
                "main",
              ),
          ) +
          note("Yalnızca simülasyon. Gerçek mikrofon veya hesap kullanılmaz.")
        );

      case "locale": {
        const mobile = s.kind === "laptop";
        return (
          "<strong>Dil ve bölge</strong>" +
          area(
            pick("lang", "tr", "Türkçe · Türkiye") +
              pick("lang", "en", "English · US"),
          ) +
          area(
            button("relogin", "Oturumu yeniden aç", () => {
              if (!d.lang) return error("Önce dil ve bölge seç.");
              d.turkish = d.lang === "tr";
              say(
                d.turkish
                  ? "✓ tr_TR.UTF-8 etkin. Masaüstü dili ve tarih biçimi değişti. Klavye düzeni ayrı bir ayardır."
                  : "en_US.UTF-8 etkin. Bu sunum için Türkçe’yi seç.",
              );
            }),
          ) +
          term(
            d.turkish
              ? "LANG=tr_TR.UTF-8\n23 Nisan 2026 · 1.234,56"
              : "LANG=en_US.UTF-8\nApril 23, 2026 · 1,234.56",
          ) +
          "<strong>Güç profili · " +
          (mobile ? "Pil %22" : "Prize bağlı") +
          "</strong>" +
          area(
            button(
              "eco",
              "Güç tasarrufu",
              () => {
                d.power = mobile;
                d.eco = true;
                say(
                  mobile
                    ? "Ekran biraz kısıldı. Örnek tüketim 8 W."
                    : "Bu bilgisayarda tasarruf yerine dengeyi dene.",
                );
              },
              "choice",
              d.eco === true,
            ) +
              button(
                "balanced",
                "Dengeli",
                () => {
                  d.power = !mobile;
                  d.eco = false;
                  say(
                    mobile
                      ? "Örnek tüketim 13 W. Pil azaldığı için tasarruf profilini dene."
                      : "✓ İşlemci, yüke göre hızını değiştirebilir.",
                  );
                },
                "choice",
                d.eco === false,
              ),
          )
        );
      }
      case "screens":
        return (
          '<div class="ap-monitors"><span>1 · Notlar</span><span class="' +
          (d.black ? "bad" : "") +
          '">' +
          (d.black
            ? "Sinyal yok"
            : d.show
              ? "2 · Sunum"
              : d.mode === "extend"
                ? "2 · Boş"
                : "2 · Notlar") +
          "</span></div>" +
          (d.black
            ? note(
                "Projektör 120 Hz desteklemiyor. Görüntüyü geri getirmek için son değişikliği geri al.",
              ) +
              button(
                "rollback",
                "Önceki ayara dön",
                () => {
                  d.black = false;
                  d.rate = "60";
                  say("Görüntü geri geldi. 60 Hz ile uygula.");
                },
                "main",
              )
            : area(
                pick("mode", "copy", "Yansıt") +
                  pick("mode", "extend", "Genişlet"),
              ) +
              area(
                pick("rate", "60", "60 Hz") + pick("rate", "120", "120 Hz"),
              ) +
              area(
                button(
                  "apply-screen",
                  "Uygula",
                  () => {
                    delete d.show;
                    delete d.extended;
                    delete d.candidate;
                    if (d.rate === "120") {
                      d.black = true;
                      return;
                    }
                    if (d.mode !== "extend")
                      return error(
                        "Notlar projektörde görünüyor. Genişlet’i dene.",
                      );
                    if (!d.rate)
                      return error("Projektörün yenileme hızını seç.");
                    d.candidate = true;
                    say(
                      "Görüntü geldi. Gerçek masaüstünde onay süresi dolmadan ayarları koru.",
                    );
                  },
                  "main",
                ) +
                  (d.candidate
                    ? button(
                        "keep",
                        "Ayarları koru",
                        () => {
                          d.extended = true;
                          delete d.candidate;
                          say("✓ Ekranlar genişletildi.");
                        },
                        "main",
                      )
                    : "") +
                  (d.extended
                    ? button(
                        "show",
                        "Sunumu ikinci ekrana gönder",
                        () => {
                          d.show = true;
                          say("✓ 1. ekranda notlar, 2. ekranda sunum.");
                        },
                        "main",
                      )
                    : ""),
              ))
        );
      case "print":
        return (
          note(
            "Atölye · IPP yazıcı · " + (d.queue ? "1 iş bekliyor" : "Hazır"),
          ) +
          (d.queue
            ? term("Ders.pdf · A4 × 1\nCUPS → Atölye-1") +
              button(
                "paper",
                "Çıktı tepsisini kontrol et",
                () => {
                  d.queue = false;
                  d.paper = true;
                  if (d.show && d.power && d.turkish && d.extended)
                    finish(
                      "✓ Türkçe tarihli örnek sayfa tepside. Notlar ilk ekranda kaldı.",
                    );
                  else
                    say(
                      "Bir sayfa çıktı. Sunum hazırlığını tamamladıktan sonra son hâlini yazdır.",
                    );
                },
                "main",
              )
            : area(
                pick("size", "a4", "A4") + pick("size", "letter", "Letter"),
              ) +
              area(
                pick("copies", "one", "1 kopya") +
                  pick("copies", "two", "2 kopya"),
              ) +
              area(
                button(
                  "send",
                  "Kuyruğa gönder",
                  () => {
                    if (d.size !== "a4" || d.copies !== "one")
                      return error(
                        "Yanlış kâğıt boyutu kenarları kesebilir. Bir A4 sayfası seç.",
                      );
                    d.queue = true;
                    d.paper = false;
                  },
                  "main",
                ),
              )) +
          (d.paper
            ? '<div class="ap-sheet">Ders.pdf · 1 / 1<br>' +
              (d.turkish ? "23 Nisan 2026" : "April 23, 2026") +
              "</div>"
            : "")
        );
      case "graphics":
        return (
          note("Oyun için kullanılacak örnek kart · " + gpu[s.card][0]) +
          area(
            button(
              "detect",
              "Etkin sürücüyü göster",
              () => {
                d.driverSeen = true;
              },
              "main",
            ),
          ) +
          (d.driverSeen
            ? term(
                "$ lspci -k -d ::03xx\n" +
                  (s.card === "hybrid"
                    ? "Intel Graphics\n  Kernel driver in use: i915\nGeForce RTX 4060"
                    : gpu[s.card][0]) +
                  "\n  Kernel driver in use: " +
                  gpu[s.card][1],
              ) +
              note(
                {
                  hybrid:
                    "İki sürücüyü de görüyorsun. Bu örnekte PRIME ile oyun RTX kartına yönlendirildi. Gerçekte Vulkan bilgilerini de kontrol et.",
                  nvidia:
                    "Bu örnekte nvidia-open kurulu. Paket adı ve etkin modülün adı farklı olabilir. nvidia-smi ile kartı ve sürücüyü ayrıca kontrol edebilirsin.",
                  nouveau:
                    "Bu örnekte Nouveau ile NVK önceden ayarlandı. Gerçek model ve oyun desteği değişir.",
                  amd: "Bu provada Vulkan için Mesa RADV etkin.",
                  intel:
                    "Bu provada Mesa ANV kullanılıyor. Bazı Intel modellerinde farklı çekirdek sürücüsü görebilirsin.",
                }[s.card],
              ) +
              (["hybrid", "nvidia"].includes(s.card)
                ? area(
                    button("smi", "nvidia-smi çalıştır", () => {
                      d.smi = true;
                    }),
                  ) +
                  (d.smi
                    ? term(
                        "GPU 0 · GeForce RTX 4060\nSürücüyle bağlantı kuruldu · Özet",
                      )
                    : "")
                : "")
            : "")
        );
      case "repo":
        return (
          term(
            "/etc/pacman.conf\n" +
              (d.multilib ? "" : "#") +
              "[multilib]\n" +
              (d.multilib ? "" : "#") +
              "Include = /etc/pacman.d/mirrorlist",
          ) +
          area(
            button(
              "multi",
              d.multilib
                ? "multilib etkin"
                : "İki satırın başındaki # işaretini kaldır",
              () => {
                d.multilib = true;
                say("İki satır da etkin. Değişiklikler kaydedildi.");
              },
              "choice",
              !!d.multilib,
            ),
          ) +
          (d.multilib
            ? note("lib32-vulkan-driver sağlayıcısı") +
              area(
                [...new Set(Object.values(gpu).map((row) => row[2]))]
                  .map((pkg) =>
                    button(
                      pkg,
                      pkg,
                      () => {
                        if (!d.driverSeen)
                          return error(
                            "Önce Ekran kartı’nda etkin sürücüyü gör.",
                          );
                        if (pkg !== gpu[s.card][2])
                          return error(
                            "Bu örnekte sürücü ile 32 bit paket eşleşmedi. Ekran kartı’nda etkin sürücüyü kontrol et.",
                          );
                        d.provider = pkg;
                        say(
                          "✓ 32 bit sürücü seçildi. Steam ile birlikte kurulacak.",
                        );
                      },
                      "choice",
                      d.provider === pkg,
                    ),
                  )
                  .join(""),
              )
            : "")
        );
      case "steam":
        return (
          '<div class="ap-steam"><small>Kütüphane · Windows oyunu</small><strong>Bulut Yolculuğu</strong><small>Özellikler › Uyumluluk</small>' +
          area(
            button(
              "proton",
              d.proton
                ? "Proton Experimental"
                : "Proton Experimental’ı etkinleştir",
              () => {
                d.proton = !d.proton;
              },
              "choice",
              !!d.proton,
            ) +
              button(
                "launch",
                "▷ Oyna",
                () => {
                  if (!d.proton)
                    return error(
                      "Bu oyunda Linux sürümü yok. Örneğimizde Proton’u etkinleştirmen gerekiyor.",
                    );
                  d.ranSteam = true;
                  if (d.ranWine) finish("✓ Her iki örnek açıldı.");
                  else
                    say(
                      "✓ Oyun Proton ile başladı. Şimdi bağımsız uygulamayı Wine ile dene.",
                    );
                },
                "main",
              ),
          ) +
          (d.ranSteam ? "Çalışıyor · " + gpu[s.card][0] : "") +
          "</div>"
        );
      case "wine":
        return (
          note("Örnek dosyalar · Windows uygulamaları") +
          area(
            button("unsafe", "Kaynağı belirsiz · İndir.exe", () =>
              error(
                "Bu program dosyalarına erişebilir. Kaynağını bilmediğin uygulamayı çalıştırma.",
              ),
            ) +
              button(
                "trusted",
                "Notlar.exe · Doğrulandı",
                () => {
                  d.ranWine = true;
                  if (d.ranSteam)
                    finish("✓ Windows uygulaması örnek metni açtı.");
                  else say("✓ Wine çalıştı. Steam oyununu da dene.");
                },
                "main",
              ),
          ) +
          (d.ranWine
            ? term("$ wine Notlar.exe\nNotlar · Bugünün ders programı")
            : "")
        );
    }
  }

  const [title, desc, hint] = guide(s),
    top = tasks
      .map((k) =>
        button(
          "job-" + k,
          (s.passed[k] ? "✓ " : "") + jobs[k][0],
          () => {
            s.active = k;
          },
          "",
          k === id,
        ),
      )
      .join("");
  const appName = d.tx
    ? "Paket işlemi"
    : d.tool === "center"
      ? "Yazılım merkezi"
      : tools[d.tool]?.[1] || packages[d.tool][0];
  const tray = deskTools(id)
    .map((k) =>
      button(
        "tool-" + k,
        icon(tools[k][0]) + tools[k][1],
        () => win(k),
        "",
        d.tool === k && !d.tx,
      ),
    )
    .join("");
  const remaining = tasks.find((k) => !s.passed[k]);
  const nextTask = d.done
    ? remaining
      ? button(
          "next",
          "Sıradaki görev · " + jobs[remaining][0] + " →",
          () => {
            s.active = remaining;
          },
          "main",
        )
      : button("exit", "Altı görevi de tamamladın · Dön", null, "main")
    : "";
  const list = Object.values(s.data).flatMap((dw) => dw.installed);
  const content =
    '<div class="ap-head">' +
    button("exit", "← Derse dön", null) +
    "<strong>Arch’ta bir gün</strong><span>" +
    Object.keys(s.passed).length +
    ' / 6 görev</span></div><nav aria-label="Günlük işler">' +
    top +
    '</nav><div class="ap-main"><div class="ap-guide"><small>' +
    jobs[id][1] +
    " · " +
    (s.kind === "desktop" ? "Masaüstü" : "Dizüstü") +
    '</small><h1 tabindex="-1">' +
    title +
    "</h1>" +
    note(desc) +
    '<div class="ap-tip">' +
    hint +
    "</div>" +
    nextTask +
    "<details><summary>Kaynağa bak</summary><p>ArchWiki ilgili sayfaları İngilizce açar. Bu görev için dışarı çıkmana gerek yok.</p>" +
    links +
    '</details></div><div class="ap-desk"><div class="ap-window"><div class="ap-title">' +
    appIcon(d.tool) +
    "<strong>" +
    appName +
    "</strong>" +
    (jobs[id][2].includes(d.tool) || d.tx
      ? button("close", "Kapat ×", () => win("center"))
      : "") +
    '</div><div class="ap-body">' +
    renderTool() +
    '<div role="status" class="ap-notice ' +
    (d.error ? "warn" : "") +
    '">' +
    esc(d.error || d.note) +
    '</div></div></div><div class="ap-tray" role="group" aria-label="Uygulama çubuğu">' +
    tray +
    "</div></div></div>" +
    '<div class="ap-bottom"><details><summary>Eklenen paketler · ' +
    list.length +
    "</summary>" +
    (list.length
      ? list.map((k) => packages[k][0]).join(" · ")
      : "Henüz paket kurmadın.") +
    "</details><span>Prova · Gerçek cihazına erişilmez</span>" +
    button("reset", "Bu görevi sıfırla", () => {
      d.confirm = true;
    }) +
    "</div>";
  if (d.confirm)
    return {
      content:
        '<div class="ap-reset"><h1 tabindex="-1">Bu görevi tekrar başlat</h1><p>' +
        jobs[id][0] +
        " görevindeki örnek paket ve ayarlar silinecek. Kazandığın başarılar korunur.</p>" +
        area(
          button("keep-task", "Vazgeç", () => {
            delete d.confirm;
          }) +
            button(
              "restart",
              "Görevi sıfırla",
              () => {
                s.data[id] = freshJob(id);
              },
              "main",
            ),
        ) +
        "</div>",
      actions: { restart: actions.restart, "keep-task": actions["keep-task"] },
    };
  return { content, actions };
}
export function appAction(s, k) {
  const { actions } = view(s);
  if (!Object.hasOwn(actions, k) || typeof actions[k] !== "function") return;
  const act = actions[k];
  const d = s.data[s.active];
  d.error = "";
  d.note = "";
  if (
    d.tool === "screens" &&
    (k.startsWith("mode-") || k.startsWith("rate-"))
  ) {
    d.extended = false;
    d.candidate = false;
    d.show = false;
  }
  act();
  if (tasks.every((k) => s.passed[k]) && !s.finished) {
    s.finished = true;
    return true;
  }
}
export function mountApps(
  root,
  { state: s, save, exit, complete, machine, answers },
) {
  if (!s.data) Object.assign(s, createApps(machine, answers));
  const shell = document.createElement("section");
  shell.className = "appDay";
  root.replaceChildren(shell);
  function draw(focus) {
    shell.innerHTML = view(s).content;
    if (focus) {
      const target =
        shell.querySelector(".ap-notice.warn") ||
        (focus.startsWith("job-") || focus === "next"
          ? shell.querySelector("h1")
          : shell.querySelector('[data-apps="' + focus + '"]')) ||
        shell.querySelector(".ap-title") ||
        shell.querySelector("h1");
      if (
        target.classList.contains("ap-notice") ||
        target.classList.contains("ap-title")
      )
        target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest" });
    }
  }
  shell.onclick = (e) => {
    const k = e.target.closest("[data-apps]")?.dataset.apps;
    if (!k) return;
    if (k === "exit") return exit();
    const done = appAction(s, k);
    save();
    if (done) complete("apps");
    draw(k);
  };
  draw();
}
