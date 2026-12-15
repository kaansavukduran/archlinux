// Offline exercise only. Everything from command results to print queues
// is generated locally. No user input, addresses or account details are saved.
const tasks = {
  game: ["Steam", "Steam", "Steam#Proton_Steam_Play"],
  obs: ["OBS", "OBS Studio", "Open_Broadcaster_Software"],
  blue: ["Bluetooth", "Bluetooth", "Bluetooth"],
  print: ["Yazıcı", "CUPS", "CUPS"],
};
const ids = Object.keys(tasks);
const cards = {
  green: ["NVIDIA GeForce RTX 4060 · nvidia", "lib32-nvidia-utils"],
  red: ["AMD Radeon · amdgpu", "lib32-vulkan-radeon"],
  intel: ["Intel Graphics · Mesa", "lib32-vulkan-intel"],
  nvk: ["GeForce GTX 1060 · Nouveau ve NVK", "lib32-vulkan-nouveau"],
};
export function newDevices(answers = {}) {
  const vendor = ["nvidia", "hybrid"].includes(answers.graphics)
    ? answers.gpu === "nouveau" || answers.family === "older"
      ? "nvk"
      : "green"
    : answers.graphics === "intel"
      ? "intel"
      : "red";
  return {
    active: "game",
    vendor,
    passed: {},
    steps: Object.fromEntries(ids.map((k) => [k, ["start"]])),
  };
}
const page = (title, text, caption, preview, actions = []) => ({
  title,
  text,
  caption,
  preview,
  actions,
});
const shell = "Terminal · ada@arch";
const terminal = (title, text, cmd, next, output = "") => ({
  ...page(title, text, shell, output, [["run", "Çalıştır", next]]),
  cmd,
});
const done = (title, text, caption, preview) => ({
  ...page(title, text, caption, preview),
  done: true,
});
const playArt =
  '<div class="dvGame"><b>Yıldız rotası</b><span>Windows · Tek oyuncu</span></div>';
function steam(vendor) {
  const [card, pkg] = cards[vendor];
  const config = (mask) =>
    page(
      "İki satırı etkinleştir",
      "Bu, /etc/pacman.conf içinden bir bölüm. Satır başındaki # işareti o satırı devre dışı bırakır. Her satıra dokunup iki işareti de kaldır, ardından kaydet. Gerçekte dosyayı yönetici yetkisiyle düzenlersin.",
      "Metin düzenleyici · /etc/pacman.conf",
      "[extra]\nInclude = /etc/pacman.d/mirrorlist",
      [
        ["line1", (mask & 1 ? "" : "#") + "[multilib]", "config" + (mask ^ 1)],
        [
          "line2",
          (mask & 2 ? "" : "#") + "Include = /etc/pacman.d/mirrorlist",
          "config" + (mask ^ 2),
        ],
        [
          "save",
          "Kaydet",
          mask === 3 ? "install" : null,
          "İki satırı da etkinleştir. Birinde # kaldıysa paket deposu hazır olmaz.",
        ],
      ],
    );
  const library = (ok) =>
    page(
      "Yıldız rotası",
      "Bu örnek oyun Windows için yazılmış. Proton, birçok Windows oyununu Linux’ta çalıştırır. Steam’in otomatik seçimi bu oyunda sorun çıkardı. " +
        (ok
          ? "Sürümü değiştirince sonucu yeniden dene."
          : "Kütüphane içinde oyuna sağ tıklayınca çıkan Özellikler bölümünü aç."),
      "Steam · Kütüphane",
      playArt +
        '<div class="dvStrip">' +
        (ok
          ? "Proton Experimental seçili"
          : "Başlatılamadı · Varsayılan uyumluluk ayarı") +
        "</div>",
      [
        [
          "play",
          "Oyna",
          ok ? "done" : null,
          "Aynı sorun tekrarlandı. Oyun bazında bir Proton sürümü denemek için Özellikler’i aç.",
        ],
        ["props", "Özellikler…", "properties"],
      ],
    );
  return {
    start: page(
      "Steam paketi neden bulunamadı?",
      "Pacman programları depolardan indirir. Steam, 32 bit yazılımlar için kullanılan multilib deposunda. Örnek bilgisayarda internet çalışıyor, bu depo kapalı. Ayar dosyasını aç.",
      shell,
      "$ pacman -Si steam\nerror: package 'steam' was not found\n\n$ pacman-conf --repo-list\ncore\nextra",
      [
        [
          "again",
          "Aramayı tekrarla",
          null,
          "Paket bulunamadı. Listede multilib hâlâ yok.",
        ],
        ["edit", "/etc/pacman.conf dosyasını aç", "config0"],
      ],
    ),
    config0: config(0),
    config1: config(1),
    config2: config(2),
    config3: config(3),
    install: terminal(
      "Güncelle ve Steam’i kur",
      "sudo yönetici yetkisi ister. -Syu depoları yeniler ve kurulu sistemi bütünüyle günceller. Aynı işlemde steam paketini ekle. Bu provada parola girme.",
      "sudo pacman -Syu steam",
      "driver",
      "[multilib]\nInclude = /etc/pacman.d/mirrorlist",
    ),
    driver: page(
      "Ekran kartını eşleştir",
      "Vulkan, oyunun ekran kartına çizim yaptırdığı arayüzdür. Örnekte 64 bit sürücü hazır. Aynı sürücünün 32 bit paketini seç. Bu bilgisayarda " +
        card +
        " var. " +
        (vendor === "nvk"
          ? "NVK desteği bu örnekte ayrıca ayarlandı. Gerçek modelde desteği doğrula. "
          : "") +
        "Aradığın paket " +
        pkg +
        ".",
      shell,
      ":: There are 4 providers available for lib32-vulkan-driver:\n:: Repository multilib",
      Object.entries(cards).map(([k, [, p]], i) => [
        k,
        i + 1 + ") " + p,
        k === vendor ? "confirm" : null,
        "Bu paket başka bir sürücüye ait. Listedeki ilk paketi otomatik seçme. Bu kart için " +
          pkg +
          " gerekir.",
      ]),
    ),
    confirm: page(
      "Paketleri gözden geçir",
      "Özet listede doğru 32 bit paket ve Steam var mı? Y evet, n hayır anlamına gelir. Gerçekte diğer güncellemeleri de okursun.",
      shell,
      "Packages (özet)\n  " +
        pkg +
        "\n  steam\n:: Proceed with installation? [Y/n]",
      [
        ["yes", "Y · Kur ve Steam’i aç", "library"],
        ["no", "n · İptal et", "install"],
      ],
    ),
    library: library(false),
    properties: page(
      "Oyunun ayarları",
      "Bu sanal kütüphanede oturum hazır. Gerçek hesap bilgilerini buraya yazma. Oyunun hangi araçla açılacağını Compatibility bölümünde düzenleyebilirsin.",
      "Yıldız rotası · Properties",
      "General  /  Genel",
      [
        [
          "files",
          "Installed Files · Dosyalar",
          null,
          "Burada oyun dosyaları doğrulanır. Proton seçimi Uyumluluk sekmesinde.",
        ],
        ["compat", "Compatibility · Uyumluluk", "compat"],
      ],
    ),
    compat: page(
      "Bu oyuna özel bir araç seç",
      "Bu onay kutusu yalnızca bu oyunun otomatik seçimini değiştirir. Her oyun için açmak gerekmez.",
      "Properties · Compatibility",
      "Steam Play",
      [
        [
          "force",
          "☐ Force the use of a specific Steam Play compatibility tool",
          "tools",
        ],
      ],
    ),
    tools: page(
      "Farklı bir sürümü dene",
      "Experimental, yeni değişikliklerin denendiği sürümdür. Bu örnekte sorunu çözüyor. Gerçekte sonucu oyuna göre değerlendir. Eski seçime dönmek için kutudaki işareti kaldır.",
      "Properties · Compatibility",
      "☑ Steam Play",
      [
        ["experimental", "Proton Experimental", "applied"],
        ["auto", "İşareti kaldır", "compat"],
      ],
    ),
    applied: page(
      "Kütüphaneye dön",
      "Steam seçimi kaydeder ve gerekli dosyaları indirebilir. Özellikler penceresini kapatıp oyunu yeniden dene.",
      "Properties · Compatibility",
      "☑ Steam Play\nProton Experimental",
      [["close", "Kapat", "ready"]],
    ),
    ready: library(true),
    done: done(
      "Oyun açıldı",
      "Bu oyunda sürücü ve Proton seçimi işe yaradı. Bazı oyunlarda, özellikle çevrimiçi koruma kullananlarda, destek değişebilir. Sorun yaşarsan önce oyunun Linux desteğini kontrol et.",
      "Yıldız rotası",
      playArt +
        '<div class="dvStrip">✓ Ana menü açıldı · Proton Experimental</div>',
    ),
  };
}
const notes =
  '<div class="dvNotes"><b>Ders notu</b><span>01 &nbsp; Arch Linux</span><span>02 &nbsp; İlk kayıt</span></div>';
const monitor =
  '<div class="dvMonitor">' + notes + "<small>Özel bildirim</small></div>";
const preview = (content, info) =>
  '<div class="dvScreen">' +
  content +
  '</div><div class="dvStrip">' +
  info +
  "</div>";
function studio() {
  const title = "OBS Studio · Wayland";
  const portal = "Ekran paylaşımı · Masaüstü izni";
  const obs = (full, mute) =>
    page(
      "Önizlemeyi denetle",
      "Sadece Ders notu penceresini sessiz kaydetmek istiyoruz. " +
        (full
          ? "Bildirim de görünüyor. Kaynağı değiştir."
          : "Görüntü doğru. Mic/Aux, mikrofonun ses kanalı. " +
            (mute ? "Mikrofon kapalı. Kaydı başlat." : "Mikrofonu sustur.")),
      title,
      preview(
        full ? monitor : notes,
        "Sahne 1 · " +
          (full ? "Tüm ekran" : "Ders notu") +
          " · Masaüstü sesi kapalı",
      ),
      [
        ["change", "Kaynağı değiştir", mute ? "portalMuted" : "portal"],
        [
          mute ? "unmute" : "mute",
          mute ? "Mic/Aux · Sessiz" : "Mic/Aux · Sesi kapat",
          full ? (mute ? "full" : "fullMuted") : mute ? "view" : "muted",
        ],
        [
          "record",
          "Kaydı Başlat",
          !full && mute ? "recording" : null,
          full
            ? "Tüm ekran açık, özel bildirim de kayda girebilir. Yalnızca Ders notu penceresini seç."
            : "Bu kayıtta mikrofon da duyulur. Önce Mic/Aux sesini kapat.",
        ],
      ],
    );
  const select = (mode, mute = false) =>
    page(
      "Neyi paylaşacaksın?",
      "Portal, masaüstünün uygulamaya hangi görüntüyü vermesine izin verdiğin yerdir. Açık uygulama ve bildirimleri korumak için tek pencere seç. Bu provada gerçek ekran okunmaz.",
      portal,
      mode
        ? preview(
            mode.startsWith("full") ? monitor : notes,
            mode.startsWith("full") ? "Ekran 1 seçildi" : "Ders notu seçildi",
          )
        : "Paylaşılacak alanı seç",
      [
        ["window", "Pencere · Ders notu", mute ? "windowMuted" : "window"],
        ["display", "Ekran 1 · Tümü", mute ? "displayMuted" : "display"],
        ["share", "Paylaş", mode, "Önce bir pencere veya ekran seç."],
        ["cancel", "İptal", "cancelled"],
      ],
    );
  return {
    start: terminal(
      "Bir pencereyi sessiz kaydet",
      "OBS Studio kayıt ve yayın programıdır. Bu örnek KDE Plasma oturumunda Wayland görüntüyü yönetir, PipeWire görüntüyü uygulamaya taşır. İzin penceresini açan KDE portalı hazır. Güncelleyerek OBS’yi kur.",
      "sudo pacman -Syu obs-studio",
      "launch",
    ),
    launch: page(
      "OBS’yi aç",
      "Kurulum sorularını burada kısalttık. Uygulama menüsünde OBS Studio’yu aç. Örnek kayıtta yayın hesabı ve anahtar gerekmiyor.",
      "Uygulamalar · Multimedya",
      "✓ obs-studio kuruldu\n✓ PipeWire ve KDE portalı hazır",
      [["launch", "OBS Studio", "scene"]],
    ),
    scene: page(
      "Görüntü kaynağı ekle",
      "Sahne, kayda girecek görüntü ve seslerin birleşimidir. Önizleme boş çünkü sahneye görüntü eklenmedi. Kaynaklar bölümündeki + düğmesini bul.",
      title,
      preview("Görüntü yok", "Sahne 1 · Kaynaklar boş"),
      [
        ["add", "Kaynaklar  +", "sources"],
        [
          "live",
          "Yayını Başlat",
          null,
          "Yayın internete gider. Yerel kayıt için önce görüntü kaynağı ekle.",
        ],
      ],
    ),
    sources: page(
      "Wayland kaynağını seç",
      "Screen Capture, ekranı kaydetmek demek. Bu oturumda PipeWire yazan kaynağı seç. İzin penceresinde neyin paylaşılacağını kontrol edeceksin.",
      title,
      "Kaynaklar · Ekle",
      [
        [
          "camera",
          "Video Capture Device",
          null,
          "Bu seçenek kamera gibi görüntü aygıtları içindir.",
        ],
        ["capture", "Screen Capture (PipeWire)", "portal"],
      ],
    ),
    portal: select(),
    window: select("view"),
    display: select("full"),
    cancelled: page(
      "Paylaşım iptal edildi",
      "Portal izni olmadan görüntü gelmez. Seçiciyi yeniden aç. Gerçekte hiç açılmıyorsa PipeWire ve masaüstüne uygun xdg-desktop-portal bileşenini kontrol et.",
      title,
      preview("Görüntü yok", "İzin verilmedi"),
      [["change", "Kaynağı yeniden seç", "portal"]],
    ),
    portalMuted: select(null, true),
    windowMuted: select("muted", true),
    displayMuted: select("fullMuted", true),
    fullMuted: obs(true, true),
    full: obs(true, false),
    view: obs(false, false),
    muted: obs(false, true),
    recording: page(
      "Kısa testi durdur",
      "Bu örnek kayıt beş saniye sürdü. Kaydı durdurarak dosyanın yazılmasını tamamla.",
      title,
      preview(notes, "● REC 00:00:05 · Ses kapalı"),
      [["stop", "Kaydı Durdur", "stopped"]],
    ),
    stopped: page(
      "Kaydın yerini bul",
      "Dosya menüsündeki Show Recordings seçeneği kayıt klasörünü açar. Gerçek klasör OBS’nin çıktı ayarına bağlıdır.",
      title,
      preview(notes, "REC 00:00:00 · Kaydedildi"),
      [["show", "Dosya → Kayıtları Göster", "file"]],
    ),
    file: page(
      "Kaydı geri oynat",
      "Dosya adını görmek yetmez. Çift tıklayıp görüntüyü ve sesi kontrol et. Bu provada bir tıklama yeterli.",
      "Dosyalar · Kayıtlar",
      "Ders.mkv · 00:05",
      [["open", "Ders.mkv dosyasını aç", "done"]],
    ),
    done: done(
      "Kayıt doğrulandı",
      "Ders notu görünüyor. Diğer pencereler ve mikrofon sesi kayda girmedi. Gerçek kayıt öncesinde de böyle kısa bir test yap.",
      "Oynatıcı · Ders.mkv",
      preview(notes, "✓ 00:05 / 00:05 · Ses yok"),
    ),
  };
}
function bluetooth() {
  const cap = "Sistem Ayarları · Bluetooth";
  const pair = (retry) =>
    page(
      "Telefonu bul",
      "Kendi telefonunda Bluetooth ayarları açık ve cihazın adı Gezi. Bu listede yalnızca tanıdığın cihazı seç.",
      cap,
      "Bulunan aygıtlar",
      [
        ["phone", "Gezi · Telefon", retry ? "match" : "mismatch"],
        [
          "other",
          "Salon · Hoparlör",
          null,
          "Salon bizim telefonumuz değil. Tanımadığın cihaza eşleşme isteği gönderme.",
        ],
      ],
    );
  const codes = (same) =>
    page(
      "İki kodu karşılaştır",
      "Eşleştirme cihazların birbirini tanımasını sağlar. Bilgisayarın ve telefonun ekranındaki altı basamak aynı mı? Sadece iki ekranda da aynı kodu görürsen onayla. Bunlar örnek sayılar.",
      cap,
      '<div class="dvCodes"><span>Bilgisayar<b>327 584</b></span><span>Gezi<b>' +
        (same ? "327 584" : "327 548") +
        "</b></span></div>",
      [
        ["deny", "Reddet", "retry"],
        [
          "accept",
          "Kodlar aynı · Onayla",
          same ? "confirm" : null,
          "Son basamaklar farklı. Eşleştirme durduruldu. Reddet ve yeniden dene.",
        ],
      ],
    );
  return {
    start: terminal(
      "Telefonunu eşleştir",
      "Bluetooth, yakındaki cihazları kablosuz bağlar. BlueZ bunu Linux’ta yöneten yazılım. bluez-utils ise bluetoothctl gibi araçları getirir. Örnekte Bluetooth donanımı hazır ama yönetim servisi eksik.",
      "sudo pacman -Syu bluez bluez-utils",
      "service",
    ),
    service: terminal(
      "Hizmeti başlat",
      "Hizmet arka planda çalışır. enable sonraki açılışlarda da çalışmasını sağlar. --now şimdi de başlatır. Bu işlem cihazları otomatik eşleştirmez.",
      "sudo systemctl enable --now bluetooth.service",
      "status",
      "✓ bluez ve bluez-utils kuruldu",
    ),
    status: terminal(
      "Hizmet çalışıyor mu?",
      "is-active hizmetin şu an çalışıp çalışmadığını sorar. active yanıtı aldığında Bluetooth ayarlarını açabilirsin.",
      "systemctl is-active bluetooth.service",
      "settings",
      "✓ bluetooth.service etkinleştirildi",
    ),
    settings: page(
      "Bluetooth’u aç",
      "Hizmet çalışıyor. Ancak bilgisayarın Bluetooth anahtarı kapalı. Anahtarı aç.",
      cap,
      "$ systemctl is-active bluetooth.service\nactive\n\nBluetooth · Kapalı",
      [["enable", "Bluetooth’u aç", "active"]],
    ),
    active: page(
      "Yeni bir aygıt ekle",
      "Örnek masaüstünde Aygıt ekle seçeneğini kullan. Listede gerçekte yakınında olan cihazlar görünmez.",
      cap,
      "Bluetooth · Açık\nEşlenmiş cihaz yok",
      [["add", "＋ Aygıt ekle", "search"]],
    ),
    search: page(
      "Telefon görünmüyor",
      "Telefon başka bir cihaz tarafından bulunabilmeli. Gezi adlı telefonda Bluetooth’u aç ve eşleştirme ekranında kal. Bilgisayarını herkese görünür yapman gerekmez.",
      cap,
      "Bulunan aygıtlar\n  Salon · Hoparlör",
      [
        [
          "again",
          "Tekrar ara",
          null,
          "Gezi bulunamadı. Telefon eşleştirme ekranında mı?",
        ],
        ["visible", "Gezi → Bluetooth → Yeni cihaz eşleştir", "list"],
      ],
    ),
    list: pair(false),
    retry: pair(true),
    mismatch: codes(false),
    match: codes(true),
    confirm: page(
      "Telefondan da onayla",
      "İki cihazdaki kodu son kez karşılaştır. Telefonun kişiler ve mesajlar için ayrıca izin isterse ihtiyacın olmadıkça paylaşma.",
      "Gezi · Bluetooth",
      "Bilgisayar  327 584\nTelefon     327 584",
      [["confirm", "Gezi’de eşleştir", "done"]],
    ),
    done: done(
      "Telefon eşleşti",
      "Gezi artık eşlenmiş aygıtlar listesinde. Eşleşme ile sürekli bağlı olmak farklı şeylerdir. Listeden cihazı kaldırarak eşleşmeyi sonlandırabilirsin.",
      cap,
      "✓ Gezi · Eşleştirildi\nKişiler paylaşılmadı",
    ),
  };
}
function printing() {
  const browser = "CUPS · http://localhost:631";
  const printer =
    "Kütüphane · IPP Everywhere\nAdres  ipp://192.0.2.18/ipp/print";
  const queue = "CUPS · Printers → Kutuphane";
  return {
    start: terminal(
      "İlk sayfayı yazdır",
      "CUPS, yazdırma işlerini sıraya koyup yazıcıya iletir. Örnekte aynı ağdaki yazıcımız IPP Everywhere destekli. Bu standart sayesinde üreticiye özel sürücü gerekmiyor.",
      "sudo pacman -Syu cups",
      "service",
    ),
    service: terminal(
      "Yazdırma hizmetini çalıştır",
      "Paket kuruldu. Şimdi hizmeti başlat ve sonraki açılışlar için etkinleştir. Bu örnekte CUPS her açılışta çalışacak.",
      "sudo systemctl enable --now cups.service",
      "web",
      "✓ cups kuruldu",
    ),
    web: page(
      "Yerel yönetim ekranını aç",
      "localhost, kendi bilgisayarının adresidir. 631 ise CUPS’a ayrılan bağlantı noktasıdır. Tarayıcıdaki örnek adresi aç.",
      "Tarayıcı · Adres çubuğu",
      "✓ cups.service çalışıyor",
      [["web", "http://localhost:631", "home"]],
    ),
    home: page(
      "Yönetim sayfasına geç",
      "Yazıcı eklemek için Administration bölümünü aç. Jobs ise bekleyen ve tamamlanan baskı işlerini gösterir.",
      browser,
      "CUPS · Home",
      [
        [
          "jobs",
          "Jobs",
          null,
          "Henüz hiçbir iş yok. Administration bölümünden yazıcı ekle.",
        ],
        ["admin", "Administration", "admin"],
      ],
    ),
    admin: page(
      "Yazıcı ekle",
      "Add Printer, yazıcı ekle demek. Gerçek CUPS yetkili bir kullanıcıyla kimlik doğrulaması isteyebilir. Örnekte yönetici oturumu hazır. Buraya parola girme.",
      browser,
      "Administration · Printers",
      [["new", "Add Printer", "protocol"]],
    ),
    protocol: page(
      "Bağlantı türünü seç",
      "Yazıcının ağ bilgileri sayfasında IPP yazıyor. Bu, baskı işlerini ağdan ileten protokol. Yazıcı kendiliğinden listelenmediği için adresini elle seçeceğiz.",
      browser,
      printer,
      [
        ["ipp", "Internet Printing Protocol (ipp)", "uri"],
        [
          "socket",
          "AppSocket/HP JetDirect",
          null,
          "Bu farklı bir bağlantı yöntemi. Yazıcının kendi bilgilerinde IPP yazıyor.",
        ],
      ],
    ),
    uri: page(
      "Adresi karşılaştır",
      "Connection kutusuna yazıcının kendi adresi girilir. Örnekteki adres yalnız ders içindir. Son sayı ve /ipp/print bölümünü de kontrol et.",
      browser,
      printer,
      [
        [
          "other",
          "ipp://192.0.2.81/ipp/print",
          null,
          "Son sayı 81. Bu adres başka cihaza ait olabilir. Yazıcının adresi 18 ile bitiyor.",
        ],
        ["uri", "ipp://192.0.2.18/ipp/print", "name"],
      ],
    ),
    name: page(
      "Sıraya kısa bir ad ver",
      "Kutuphane, uygulamalarda göreceğin yazdırma sırasının adı. Paylaşım kapalı kalacak. Bu alıştırmada örnek ad önceden yazıldı.",
      browser,
      "Name       Kutuphane\nSharing    ☐ Share This Printer",
      [["next", "Continue · Devam", "model"]],
    ),
    model: page(
      "Yazıcı modelini belirt",
      "Bu cihaz IPP Everywhere destekli. Model listesinden bu seçeneği kullan. Eski bir yazıcıda üretici ve model için farklı sürücü gerekebilir.",
      browser,
      "Kutuphane · Model",
      [
        [
          "raw",
          "Raw Queue",
          null,
          "Bu seçenek baskı verisini işlemeden yollar. Örnekte IPP Everywhere destekleniyor.",
        ],
        ["model", "IPP Everywhere → Add Printer", "test"],
      ],
    ),
    test: page(
      "Bir sınama sayfası gönder",
      "Varsayılan kâğıt A4 olarak kaydedildi. Yazıcı sayfasında Maintenance menüsünü açıp Print Test Page seç. Belge göndermeden önce bunu dene.",
      queue,
      "Kutuphane · Idle\nA4 · 1 kopya",
      [["test", "Maintenance → Print Test Page", "paper"]],
    ),
    paper: page(
      "Baskı neden bekliyor?",
      "Out of paper, kâğıt bitti demektir. Bu örnekte yazıcı sırası da durduruldu. Yeni bir kopya göndermeden önce tepsiye kâğıt koy.",
      queue,
      "Kutuphane · Paused\nJob 1 · Test Page · Pending\nOut of paper",
      [
        [
          "resume",
          "Resume Printer",
          null,
          "Önce kâğıt ekle. Boş tepside aynı sorun tekrarlanır.",
        ],
        ["refill", "Tepsiye A4 kâğıt ekle", "resume"],
      ],
    ),
    resume: page(
      "Sırayı devam ettir",
      "Tepsi hazır. Paused yazdığı için sıra hâlâ duraklatılmış. Resume Printer ile bekleyen işi devam ettir.",
      queue,
      "Kutuphane · Paused\nJob 1 · Test Page · Pending\nA4 hazır",
      [
        [
          "test",
          "Print Test Page",
          null,
          "İkinci bir kopya oluşturma. İlk iş hâlâ sırada.",
        ],
        ["resume", "Maintenance → Resume Printer", "check"],
      ],
    ),
    check: page(
      "Çıktıyı kontrol et",
      "Completed, işin sistemde tamamlandığını bildirir. Doğru yazıcıdan okunaklı sayfa çıktığını ayrıca kontrol et.",
      queue,
      "Kutuphane · Idle\nJob 1 · Test Page · Completed",
      [["verify", "Çıktı tepsisine bak", "done"]],
    ),
    done: done(
      "İlk baskın hazır",
      "Kütüphane yazıcısı bir sınama sayfası verdi. Bir iş takılırsa önce yazıcının uyarısını ve bekleyen işleri incele.",
      "Kütüphane · Çıktı tepsisi",
      '<div class="dvPaper"><b>CUPS</b>Test Page<div></div>Kutuphane · A4</div>',
    ),
  };
}
const chapters = { game: steam, obs: studio, blue: bluetooth, print: printing };
export function deviceView(s) {
  const history = s.steps[s.active];
  return chapters[s.active](s.vendor)[history.at(-1)];
}
export function deviceAction(s, key, input = "") {
  if (key.startsWith("tab-") && ids.includes(key.slice(4))) {
    s.active = key.slice(4);
    return;
  }
  const history = s.steps[s.active];
  if (
    key === "vendor" &&
    s.active === "game" &&
    ["start", "driver"].includes(history.at(-1)) &&
    Object.hasOwn(cards, input)
  ) {
    s.vendor = input;
    return;
  }
  if (key === "reset") {
    s.steps[s.active] = ["start"];
    return;
  }
  if (key === "back" && history.length > 1) {
    history.pop();
    return;
  }
  const current = deviceView(s);
  const selected = current.actions.find(([id]) => key === id);
  if (!selected) return "Önce bu ekrandaki görevi tamamla.";
  const [, , next, why] = selected;
  if (!next) return why;
  if (current.cmd && current.cmd !== input.trim().replace(/\s+/g, " ")) {
    if (/pacman -Sy\s/.test(input))
      return "Kısmi güncelleme sorun çıkarabilir. Sistemi de güncellemek için örnekteki -Syu seçeneğini kullan.";
    return "Komut örnekle uyuşmadı. Büyük ve küçük harfleri, boşlukları kontrol et. $ işaretini yazma.";
  }
  if (history.length >= 48) history.splice(1, 1);
  history.push(next);
  if (deviceView(s).done) {
    s.passed[s.active] = true;
    if (ids.every((id) => s.passed[id]) && !s.awarded) {
      s.awarded = true;
      return true;
    }
  }
}
const drawings = {
  game: '<path d="M8 6h8q3 0 4 4l2 8q0 4-5-1l-2-2H9l-2 2q-5 5-5 1l2-8q1-4 4-4ZM6 11h4m-2-2v4m7-1v.1m3-2v.1"/>',
  obs: '<rect x="2" y="4" width="20" height="14" rx="2"/><circle cx="12" cy="11" r="3"/><path d="M8 21h8m-4-3v3"/>',
  blue: '<path d="m5 6 13 12-6 4V2l6 4L5 18"/>',
  print: '<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z M17 10.5h1"/>',
};
const symbol = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
  drawings[k] +
  "</svg>";
const button = (id, caption, attr = "") =>
  '<button type="button" data-device="' +
  id +
  '" ' +
  attr +
  ">" +
  caption +
  "</button>";
function panel(v, active, remaining) {
  const term = v.caption === shell;
  const style = term ? "term" : v.caption.startsWith("Metin") ? "edit" : active;
  let actions = v.actions.map(([id, text]) => button(id, text)).join("");
  if (v.cmd)
    actions =
      "<small>Örneği satıra aktar veya kendin yaz</small>" +
      button("fill", v.cmd) +
      '<form><label><span>$</span><input aria-label="Sanal terminal komutu" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="110"></label><button type="submit">Çalıştır ↵</button></form>';
  if (v.done)
    actions = remaining
      ? button(
          "tab-" + remaining,
          "Sıradaki uygulama · " + tasks[remaining][0] + " →",
        )
      : button("exit", "Dört görev tamamlandı · Derse dön");
  return (
    '<div class="dvWindow dv-' +
    style +
    '"><div class="dvCaption">' +
    v.caption +
    '</div><div class="dvBody">' +
    (v.preview.startsWith("<") ? v.preview : "<pre>" + v.preview + "</pre>") +
    actions +
    '<div class="dvError" role="alert" tabindex="-1"></div></div></div>'
  );
}
export function mountDevices(
  root,
  { state: s, save, exit, complete, answers },
) {
  if (!ids.includes(s.active) || !Object.hasOwn(cards, s.vendor) || !s.steps)
    Object.assign(s, newDevices(answers));
  const host = document.createElement("section");
  host.className = "dvLab";
  root.replaceChildren(host);
  function paint() {
    const v = deviceView(s),
      active = s.active;
    const remaining = ids.filter((id) => !s.passed[id]);
    host.innerHTML =
      '<div class="dvHead"><strong>Uygulamalar ve aygıtlar</strong>' +
      button("exit", "← Derse dön") +
      '</div><div class="dvTabs" role="group" aria-label="Alıştırmalar">' +
      ids
        .map((k) =>
          button(
            "tab-" + k,
            symbol(k) + tasks[k][0] + (s.passed[k] ? " ✓" : ""),
            'aria-pressed="' + (active === k) + '"',
          ),
        )
        .join("") +
      '</div><div class="dvMain"><div><span class="dvCount">' +
      tasks[active][1] +
      " · " +
      (4 - remaining.length) +
      ' / 4 görev bitti</span><h1 tabindex="-1">' +
      v.title +
      "</h1><p>" +
      v.text +
      "</p>" +
      (active === "game" && ["start", "driver"].includes(s.steps.game.at(-1))
        ? '<label class="dvVendor">Bu provadaki ekran kartı<select>' +
          Object.entries(cards)
            .map(
              ([id, [label]]) =>
                '<option value="' +
                id +
                '"' +
                (s.vendor === id ? " selected" : "") +
                ">" +
                label.split(" · ")[0] +
                "</option>",
            )
            .join("") +
          "</select></label>"
        : "") +
      '<a target="_blank" rel="noopener" href="https://wiki.archlinux.org/title/' +
      tasks[active][2] +
      '">ArchWiki · ' +
      tasks[active][1] +
      " →</a></div>" +
      panel(v, active, remaining[0]) +
      '</div><div class="dvFoot">' +
      (s.steps[active].length > 1 ? button("back", "← Bir adım geri") : "") +
      "<span>Prova · Gerçek cihazlara erişilmez.</span>" +
      button("reset", "Bu görevi baştan dene") +
      "</div>";
  }
  function take(key, value) {
    if (key === "exit") {
      save();
      return exit();
    }
    const result = deviceAction(s, key, value);
    if (typeof result === "string") {
      const err = host.querySelector(".dvError");
      err.textContent = result;
      err.focus();
      return;
    }
    paint();
    save();
    if (result === true) complete("devices");
    const focus = host.querySelector("h1");
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: "nearest" });
  }
  host.addEventListener("change", (e) => {
    if (!e.target.matches(".dvVendor select")) return;
    take("vendor", e.target.value);
    host.querySelector(".dvVendor select").focus({ preventScroll: true });
  });
  host.addEventListener("click", (e) => {
    const key = e.target.closest("[data-device]")?.dataset.device;
    if (!key) return;
    if (key === "fill") {
      const input = host.querySelector("input");
      input.value = deviceView(s).cmd;
      host.querySelector(".dvError").textContent = "";
      input.focus();
      return;
    }
    take(key);
  });
  host.addEventListener("submit", (e) => {
    e.preventDefault();
    take("run", host.querySelector("input").value);
  });
  paint();
}
