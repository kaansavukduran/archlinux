import { bookmark } from "./practices.mjs";
import { promptPath, writeEditor, canRead, canWrite } from "./model.mjs";
import { showAcademy } from "./academy.mjs";
import { cardName, cpus, drivers } from "./graphics.mjs";
import { start, upgrade } from "./setup.mjs";
import { presentSetup } from "./workshop.mjs";
import { fresh, save, boot, run, lessons, commands } from "./model.mjs";
import { paint, icon } from "./art.mjs";
const $ = (q) => document.querySelector(q);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const key = "arch-atolyesi-v1";
let s = fresh();
try {
  s = { ...s, ...JSON.parse(localStorage.getItem(key)) };
} catch {}
// Keep the original browser data. Earlier releases had no interactive first boot.
if (!s.setupVersion) {
  s.setupVersion = 3;
  s.setup = start();
  s.step = 0;
}
upgrade(s);
function restartSetup() {
  delete s.suggested;
  s.setup = start();
  render();
}
function finishSetup() {
  s.setup = null;
  s.step = Math.max(
    0,
    lessons.findIndex((l) => !l.done(s)),
  );
  stack = [];
  cmd = "";
  show("guide");
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
    $("#warning").textContent = "";
  } catch {
    $("#warning").textContent =
      "Tarayıcı kaydı kapalı. Sayfa yenilenirse ilerlemen kaybolabilir.";
  }
}
const apps = {
  guide: "Arch Atölyesi",
  pc: "Bilgisayarım",
  files: "Dosyalar",
  term: "Terminal",
  note: "Not Defteri",
  install: "Arch Kurulumu",
  settings: "Masaüstü",
  wifi: "Ağ",
  power: "Açılış",
  menu: "Uygulamalar",
  layers: "Sistem katmanları",
  care: "Sistem bakımı",
  list: "Dersler",
  about: "Hakkında",
};
const pins = ["guide", "files", "term", "note", "settings"];
const shortcuts = ["pc", "files", "term", "install", "guide"];
let active = "guide",
  stack = ["guide"],
  max = false,
  pos = null,
  msg = "",
  folder = "",
  opened = "",
  cmd = "",
  hint = false;
let desktopPreview = s.desktop;
const current = () => lessons[s.step];
const done = () => lessons.filter((l) => l.done(s)).length;
const btn = (label, action, cls = "", title = "") =>
  '<button class="' +
  cls +
  '" data-act="' +
  esc(action) +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : "") +
  ">" +
  label +
  "</button>";
const launch = (a, cls = "") =>
  btn(icon(a) + "<span>" + apps[a] + "</span>", "open:" + a, cls);
const prime = (name, id) => btn(name, id, "primary");
const notice = (str) => '<p class="notice">' + str + "</p>";
const finish = () => prime("Derse dön →", "open:guide");
const mono = (t) =>
  esc(t).replace(
    /(sudo pacman -Syu|sudo pacman -S tree|pacman -Ss tree|pacman -Q tree|cat notum.txt|\bpwd\b|\bls\b|\btree\b|notum.txt)/g,
    "<code>$1</code>",
  );
function show(a) {
  if (a === "settings") desktopPreview = s.desktop;
  if (a === "files") {
    folder = "";
    opened = "";
  }

  active = a;
  stack = stack.filter((k) => k !== a).concat(a);
  pos = null;
  max = false;
  msg = "";
  hint = false;
  render();
}
function guide() {
  const l = current(),
    ok = l.done(s);
  if ([3, 5, 8].includes(s.step) && !s.files["notum.txt"])
    return (
      '<div class="intro"><div><h1>Önce notunu oluştur</h1><p>Bu derste notum.txt dosyasını kullanacağız. Üçüncü derste bir satır yazıp kaydet. Sonra Tüm dersler içinden bu derse dönebilirsin.</p>' +
      prime("3. derse dön", "lesson:2") +
      btn("Tüm dersler", "open:list") +
      "</div></div>"
    );
  return (
    '<div class="lessonbar">' +
    btn(icon("list") + "Ders haritası", "lab:map", "small") +
    btn("Tüm dersler", "open:list", "small") +
    "<span>Masaüstü · " +
    (s.step + 1) +
    " / " +
    lessons.length +
    '</span></div><div class="track">' +
    lessons
      .map(
        (l, i) =>
          '<i class="' +
          (l.done(s) ? "completed" : i === s.step ? "here" : "") +
          '"></i>',
      )
      .join("") +
    "</div>" +
    '<div class="intro"><div><h1>' +
    (s.step === 0 ? s.desktop + " • " : "") +
    l.name +
    "</h1><p>" +
    (ok ? "<b>Başardın!</b> " + mono(l.why) : mono(l.task)) +
    "</p>" +
    (ok
      ? done() === lessons.length
        ? prime("Günlük kullanıma geç →", "lab:map")
        : prime("Sonraki ders →", "next")
      : prime(l.action + " →", "open:" + l.app)) +
    "</div>" +
    (s.step === 2
      ? '<img alt="" src="./computer.svg">'
      : '<div class="big">' + icon(ok ? "guide" : l.app) + "</div>") +
    "</div>" +
    '<footer><span><b class="dot"></b> Sanal masaüstü</span>' +
    btn("Nasıl çalışır?", "open:about", "link") +
    "</footer>"
  );
}
function lessonList() {
  return (
    btn("Ders haritası ve alıştırmalar", "lab:map") +
    btn("Oyun, kayıt ve aygıtlar", "lab:devices") +
    btn("Arch ile bir gün", "lab:apps") +
    "<h1>Masaüstü dersleri</h1><p>" +
    done() +
    " / " +
    lessons.length +
    " tamamlandı. İstediğin dersi açabilirsin.</p>" +
    (s.previousResults?.length
      ? "<p>Daha önceki kurulumlarda tamamladığın dersler · " +
        s.previousResults.join(", ") +
        "</p>"
      : "") +
    lessons
      .map((l, i) =>
        btn(
          "<b>" +
            (l.done(s) ? "✓" : i + 1) +
            "</b> " +
            l.name +
            "<span>›</span>",
          "lesson:" + i,
          "row" + (s.step === i ? " selected" : ""),
        ),
      )
      .join("")
  );
}
function note() {
  if (!canRead(s, "notum.txt"))
    return (
      notice(
        "notum.txt için okuma iznin yok. Terminalde cd ~ ve ardından chmod u+r notum.txt çalıştır.",
      ) + btn("Terminali aç", "open:term")
    );
  return (
    (s.step === 3
      ? notice(
          "Metinde bir değişiklik yap. Kaydetmeden “Yeniden başlat”ı seç. Dosyalar açıldığında notum.txt dosyana bak.",
        )
      : "") +
    '<p>Dosya adı <code>notum.txt</code> · Ev klasörü</p><textarea maxlength="1500" placeholder="Buraya kısa bir not yaz…" aria-label="Notun">' +
    esc(s.draft) +
    '</textarea><div class="actions">' +
    prime("Kaydet", "save") +
    btn("Dosyalarda göster", "open:files") +
    (s.step === 3 ? btn("Yeniden başlat", "open:power") : "") +
    "</div>"
  );
}
function files() {
  const path = folder ? folder + "/" : "";
  if (opened)
    return (
      btn("← Dosyalara dön", "backfiles") +
      "<h2>" +
      esc(opened) +
      "</h2><pre>" +
      esc(s.files[opened]) +
      "</pre>"
    );
  const items = [...s.dirs, ...Object.keys(s.files)].filter(
    (n) => n.startsWith(path) && !n.slice(path.length).includes("/"),
  );
  return (
    "<p>" +
    btn("Ev", "backfiles") +
    " / " +
    esc(folder) +
    '</p><div class="filegrid">' +
    items
      .map((n) =>
        btn(
          icon(s.dirs.includes(n) ? "files" : "note") +
            esc(n.slice(path.length)),
          "file:" + n,
        ),
      )
      .join("") +
    "</div>" +
    (items.length ? "" : "<p>Bu klasör boş.</p>") +
    btn("Not Defteri’ni aç", "open:note") +
    btn("Linux klasörlerini keşfet", "lab:explorer")
  );
}
function layers() {
  return (
    "<h1>Dosyanın yolculuğu</h1><p>Kaydet dediğinde isteği donanımla buluşturan temel yazılım katmanını seç.</p>" +
    [
      "Uygulama · Not Defteri",
      "Çekirdek · Linux ve sürücüler",
      "Donanım · Depolama diski",
    ]
      .map((v, i) => btn(v, "layer:" + i, "row"))
      .join("") +
    "<p>İşletim sistemi, uygulamaların belleği, işlemciyi ve diski paylaşmasını sağlar.</p>"
  );
}
function field(label, name, options, value) {
  return (
    "<label>" +
    label +
    '<select id="' +
    name +
    '">' +
    options
      .map(
        (v) =>
          "<option " + (v === value ? "selected" : "") + ">" + v + "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function pc() {
  return (
    "<h1>Örnek bilgisayar</h1><p>Tarayıcı donanımını taramaz. Bilmiyorsan örnek bir Intel bilgisayarla çalışabilirsin.</p><details><summary>Windows’ta nereden bakarım?</summary>Başlat menüsünde Sistem Bilgisi ara. Sistem Özeti’nde işlemciyi, sistem türünü ve RAM’i bul. Bileşenler › Görüntü bölümünde ekran kartın var.</details>" +
    field(
      "İşlemci",
      "cpu",
      ["Bilmiyorum", "Intel x86-64", "AMD x86-64", "ARM veya 32 bit"],
      s.cpu,
    ) +
    field(
      "Ekran kartı",
      "gpu",
      ["Bilmiyorum", "Intel", "AMD", "NVIDIA", "Hibrit"],
      s.gpu,
    ) +
    field(
      "Bellek (RAM)",
      "ram",
      [
        "Bilmiyorum",
        "4 GB veya az",
        "8 GB",
        "16 GB veya fazla",
        ...(/^\d+ GiB$/.test(s.ram) ? [s.ram] : []),
      ],
      s.ram,
    ) +
    prime("Profili uygula", "profile") +
    btn("Sanal bilgisayarımı düzenle", "lab:machine") +
    (s.profile ? notice(profileInfo()) : "") +
    btn("NVIDIA sürücüsünü dene", "lab:gpulab")
  );
}
function profileInfo() {
  return (
    (s.cpu === "Bilmiyorum" || s.cpu.startsWith("ARM")
      ? "Standart Arch kalıbı x86-64 ister. Burada örnek Intel x86-64 kullanıyoruz. Gerçek cihaz için uyumluluk doğrulanmadı."
      : s.cpu +
        " · Fiziksel işlemci için mikro kod paketi " +
        (s.cpu.startsWith("AMD") ? "amd-ucode" : "intel-ucode") +
        ".") +
    " " +
    (s.gpu === "NVIDIA" || s.gpu === "Hibrit"
      ? "Sürücü seçmeden önce tam GPU modelini öğren."
      : s.gpu === "Bilmiyorum"
        ? "Ekran kartı modelini gerçek kurulumdan önce kontrol et."
        : "Grafik için Mesa desteğini modeline göre incele.") +
    (s.ram === "4 GB veya az" || /^(2|4) GiB$/.test(s.ram)
      ? " Önce hafif Xfce düzenini dene."
      : "")
  );
}
function installer() {
  return (
    "<h1>Arch kurulumun</h1>" +
    notice(
      esc(
        {
          win: "Windows · Rufus",
          mac: "macOS · balenaEtcher",
          ubuntu: "Ubuntu · Disk Kalıbı Yazıcısı",
        }[s.configuration.os] +
          " · " +
          s.configuration.desktop +
          " · " +
          cpus[s.configuration.hardware] +
          " · " +
          cardName(s.configuration) +
          " · " +
          drivers[s.configuration.gpu] +
          " · " +
          (s.configuration.network === "wifi" ? "Wi-Fi" : "Ethernet"),
      ),
    ) +
    "<p>Kurulan kartı kontrol etmek için Terminal’i aç. Komutları keşfet altında <code>lspci -k -d ::03xx</code> seç ve çalıştır. “Kernel driver in use” satırı etkin sürücüyü gösterir.</p>" +
    btn("NVIDIA ile siyah ekranı çöz", "lab:gpulab") +
    "<p>Kurulum provası USB hazırlığından başlar. Bu alıştırma notlarını ve önceki başarılarının listesini korur. Yeni kurulumun paketleri ve masaüstü görevleri sıfırdan başlar. Gerçek kurulumda diski silersen içindeki notlar da gider.</p>" +
    prime("Kurulumu baştan başlat", "replay") +
    btn("Vazgeç", "open:guide")
  );
}
function power() {
  if (s.step === 3 && !s.restarted && s.draft === (s.files["notum.txt"] ?? ""))
    return (
      "<h1>Önce farkı görelim</h1><p>Kaydedilen notla bellekteki metin aynı. " +
      (s.files["notum.txt"]
        ? "Notun sonuna bir kelime ekle. Bu kez kaydetmeden yeniden başlat."
        : "Önce bir not yazıp kaydet. Ardından notunu değiştir.") +
      "</p>" +
      prime("Not Defteri’ni aç", "open:note") +
      btn("Yine de yeniden başlat", "boot")
    );
  return (
    "<h1>Yeniden başlat</h1><p>Kaydedilmemiş not değişiklikleri silinir. Diskteki dosyalar kalır. Yalnızca bu simülasyon yeniden başlayacak.</p>" +
    prime("Sanal bilgisayarı yeniden başlat", "boot") +
    btn("Vazgeç", "open:guide")
  );
}
function wifi() {
  return (
    "<h1>Ağ bağlantısı</h1><p>NetworkManager, ağ bağlantılarını yöneten hizmettir. Bu örnekte parolaya gerek yok.</p>" +
    notice(
      (s.interface === "enp1s0" ? "Ethernet · " : "Atölye Wi-Fi · ") +
        (s.online ? "Bağlı" : "Bağlı değil"),
    ) +
    btn(s.online ? "Bağlantıyı kes" : "Ağa bağlan", "connect") +
    prime("Bağlantıyı denetle", "check")
  );
}
const desktops = {
  Plasma:
    "Alt panel ve uygulama menüsü. Geleneksel, özelleştirilebilir bir düzen.",
  GNOME: "Üst çubuk ve altta ortalanmış uygulamalar. Açık işlere odaklanır.",
  Xfce: "Üst panel ve sade menü. Düşük kaynaklı bilgisayarlarda denenebilir.",
};
function settings() {
  return (
    "<h1>Masaüstü düzeni</h1><p>Kurulumda seçtiğin oturum <b>" +
    esc(s.configuration.desktop) +
    '</b>. Burada yalnız panel yerleşimini deniyorsun. Gerçekte ikinci ortamın paketlerini kurar, oturumu kapatır ve giriş ekranında yeni ortamı seçersin.</p><div class="choices">' +
    Object.keys(desktops)
      .map((k) =>
        btn(
          '<div class="mini ' +
            k +
            '"><i></i></div>' +
            (k === "Plasma" ? "KDE Plasma" : k),
          "preview:" + k,
          k === desktopPreview ? "selected" : "",
        ),
      )
      .join("") +
    "</div><p>" +
    desktops[desktopPreview] +
    "</p>" +
    prime("Düzeni uygula", "apply") +
    btn("Gerçekte oturum nasıl değiştirilir?", "lab:daily") +
    btn("Dört masaüstünü dene", "lab:sessions") +
    btn("Masaüstünü kişiselleştir", "lab:custom")
  );
}
function care() {
  return (
    '<h1>Güncellemeden önce</h1><p>Bazen güncellemeden önce bir ayar değiştirmen gerekir. Arch ekibi bunu <a href="https://archlinux.org/news/" target="_blank" rel="noopener">haberler sayfasında</a> duyurur. “Manual intervention” başlıkta geçiyorsa kendin yapman gereken bir iş var. Bu provanın duyurusunu aşağıda okuyabilirsin.</p>' +
    notice(
      "Örnek duyuru • Bu güncelleme için ek işlem gerekmiyor.\nBilgisayarın • Diskte yeterli boş alan var. " +
        (s.configuration?.backup === "erase"
          ? "Kurulumda yedek almadın. "
          : "") +
        "Gerçek bir güncellemeden önce önemli dosyalarının güncel bir kopyasını ayrı bir diskten açıp kontrol et.",
    ) +
    "<p><code>sudo</code> yönetici izni ister. <code>pacman</code> programları kurup güncelleyen araçtır. <code>-Syu</code> ile güncel listeyi alır ve birlikte çalışan parçaları bir arada güncellersin.</p>" +
    prime("Kontrol ettim, terminali aç", "review") +
    btn("Bir sorun olursa ne yaparım?", "lab:clinic") +
    btn("Güncelleme ve sistem onarımı", "lab:recovery") +
    btn("Arızanın nedenini bul", "lab:diagnose")
  );
}
const tips = [
  ["pwd", "ls", "cat notum.txt"],
  ["sudo pacman -Syu"],
  ["pacman -Ss tree", "sudo pacman -S tree", "pacman -Q tree"],
  [
    "cd ~",
    "mkdir Projeler",
    "cp notum.txt Projeler/",
    "cat Projeler/notum.txt",
  ],
];
const explain = {
  pwd: "İçinde bulunduğun klasörün tam yolunu gösterir.",
  ls: "Bu klasördeki dosyaları ve alt klasörleri listeler.",
  "cat notum.txt": "Kaydettiğin metni terminale yazar.",
  "sudo pacman -Syu":
    "Yönetici yetkisiyle paket listelerini yeniler ve tüm sistemi günceller.",
  "pacman -Ss tree": "Uygulama deposunda tree paketini arar.",
  "sudo pacman -S tree": "Paket yöneticisinden tree kurulumunu ister.",
  "pacman -Q tree": "Kurulu tree paketinin sürümünü gösterir.",
  "cd ~": "Ev klasörüne döner.",
  "mkdir Projeler": "Projeler adında bir klasör oluşturur.",
  "cp notum.txt Projeler/": "Notu Projeler klasörüne kopyalar.",
  "cat Projeler/notum.txt": "Kopyalanan dosyanın içeriğini okur.",
};
const prompt = () =>
  s.pending?.kind === "unlink"
    ? "[y/N]"
    : s.pending
      ? "[Y/n]"
      : "[ada@arch " + promptPath(s) + "]$";
let historyCursor = null,
  partial = "";
function nano() {
  const e = s.editor;
  const path = esc(e.path);
  return (
    '<div class="nano"><div>GNU nano · Prova <b>' +
    path +
    '</b></div><textarea id="edit" maxlength="1500" aria-label="nano dosya içeriği" spellcheck="false">' +
    esc(e.text) +
    "</textarea>" +
    (e.writing
      ? '<form id="writeOut"><span>File Name to Write · Dosya adını onayla</span><code>' +
        path +
        '</code><button class="primary" id="writeName">Enter · Kaydet</button>' +
        btn("Vazgeç", "cancelWrite") +
        "</form>"
      : '<div class="actions">' +
        btn("^O · Diske yaz", "write") +
        btn("^X · Çık", "leave") +
        "</div>") +
    "</div><p>^ işareti Ctrl tuşudur. Ctrl+O ile dosyanın adını kontrol et. Enter ile kaydet, Ctrl+X ile terminale dön. Telefonda aynı işlemler için düğmeleri kullan.</p>"
  );
}
function bonusResult() {
  const key = "Belgeler/Ders Notu.txt";
  const matches =
    Boolean(s.files[key]?.trim()) && s.files[key] === s.files["Ders Notu.txt"];
  return notice(
    [
      matches ? "✓ Kopya aynı" : "Kopyayı doğrula",
      s.modes?.[key] === 0o600 ? "✓ İzinler doğru" : "İzinleri kontrol et",
      s.learned?.permission
        ? "✓ İki yoldan okudun"
        : "Kopyayı less ile ve Dosyalar’da aç",
    ].join(" · "),
  );
}
function term() {
  if (s.pager)
    return (
      '<div class="console less"><b>less · ' +
      esc(s.pager.path) +
      '</b><pre id="readPage" tabindex="0">' +
      esc(s.pager.text) +
      "</pre><span>(END) · Metnin sonu</span></div><p>less metni değiştirmeden gösterir. Uzun bir sayfada ok tuşlarıyla kaydır. Terminale dönmek için q tuşuna bas.</p>" +
      prime("q · Çık", "quitLess")
    );
  if (s.editor) return nano();
  let examples = tips[s.step - 5] || commands.slice(0, 6);
  return (
    '<div class="console"><pre id="log" aria-live="polite">Arch Linux • Eğitim simülasyonu\nÖrnek komutlar için help yaz. Gerçek parola girme.\n' +
    esc(s.history.join("\n")) +
    '</pre><form id="shell"><label for="cmd">' +
    esc(prompt()) +
    '</label><input id="cmd" maxlength="512" value="' +
    esc(cmd) +
    '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Komut"><button>Çalıştır</button></form></div><div id="explain">' +
    (s.pending?.kind === "unlink"
      ? "Bu dosyanın sanal kopyasını silmek için y yaz. Enter veya n iptal eder. Gerçek rm komutu her zaman onay istemez."
      : s.pending
        ? "Bilgisayar “[Y/n]” ile devam edeyim mi diye soruyor. y (yes) onaylar, n (no) iptal eder."
        : esc(explainLine(cmd.trim())) ||
          (s.step === 8 && !hint
            ? "Komutunu yaz ve Çalıştır’a bas."
            : "Aşağıdaki bir komuta dokununca burada ne işe yaradığını okuyabilirsin. Sonra Çalıştır’a bas.")) +
    '</div><div class="chips">' +
    (s.pending
      ? btn("Onayla (y)", "reply:y") + btn("İptal (n)", "reply:n")
      : s.step === 8 && !hint
        ? btn("İpucu göster", "hint")
        : examples.map((c) => btn(c, "type:" + c)).join("")) +
    "</div>" +
    (s.step >= 5 ? "<p>" + mono(current().task) + "</p>" : "") +
    (s.pending
      ? ""
      : '<details class="dictionary"><summary>Uygulama · Bir dosyayı sadece sen okuyabil</summary><p>Önce ev klasörüne dön. Tırnaklar aradaki boşluğu dosya adının bir parçası yapar. nano içinde bir cümle yaz, Ctrl+O ve Enter ile kaydet. Ctrl+X ile komut satırına dön.</p>' +
        '<div class="chips">' +
        [
          "cd ~",
          'nano "Ders Notu.txt"',
          'cp "Ders Notu.txt" Belgeler/',
          "cd Belgeler",
          "ls -l",
          'chmod 600 "Ders Notu.txt"',
          'less "Ders Notu.txt"',
        ]
          .map((c) => btn(esc(c), "type:" + c))
          .join("") +
        "</div><p>Kopyayı Belgeler içine koy. Oraya geçip ls -l ile izinleri oku. chmod 600 ile yalnız sana okuma ve yazma izni ver. ls -l ile yeniden bak. İlk sütunda <code>-rw-------</code> var mı? less ile kopyayı açıp q ile çık. Dosyalar içinde Belgeler’e de bak.</p>" +
        bonusResult() +
        "</details>") +
    (s.pending
      ? ""
      : '<details class="dictionary"><summary>Komutları keşfet · Donanım, dosyalar, izinler, ağ ve paketler</summary><p>Bir komutu seç. Açıklamasını oku, sonra Çalıştır. ↑ ve ↓ önceki komutları getirir. Listede tek eşleşme varsa Tab öneriyi tamamlar. Ctrl+C bekleyen soruyu iptal eder.</p><div class="chips">' +
        commands.map((c) => btn(c, "type:" + c)).join("") +
        "</div></details>" +
        btn("Terminal alıştırmalarına geç", "lab:consolelab"))
  );
}
function explainLine(c) {
  if (Object.hasOwn(explain, c)) return explain[c];
  if (s.pending || s.editor || s.pager) return "";
  const first = c.replace(/^sudo +/, "").split(" ")[0];
  return commands.includes(c) ? run(s, "man " + first) : "";
}
function about() {
  return (
    '<h1>Arch Atölyesi</h1><p>USB hazırlığından başlayıp ilk oturumun ardından 9 masaüstü dersi sunan bağımsız bir eğitim simülasyonu. Gerçek Linux çekirdeği çalışmaz. Komutlar sınırlı, diskler ve paket çıktıları örnektir.</p><p>Alttaki kitap simgesi derse döner. Pencereyi başlığından taşıyabilir, küçültebilir ve tekrar açabilirsin. İlerleme ve deneme metinleri bu tarayıcıda tutulur. Özel bilgi yazma.</p><p><a href="https://github.com/kaansavukduran/archlinux/blob/main/PLAN.md" target="_blank" rel="noopener">32 üniteli plan</a> · <a href="https://wiki.archlinux.org/title/Installation_guide" target="_blank" rel="noopener">ArchWiki</a></p>' +
    btn("Çalışmayı sıfırla", "reset")
  );
}
const views = {
  guide,
  list: lessonList,
  pc,
  files,
  note,
  term,
  install: installer,
  layers,
  power,
  wifi,
  care,
  settings,
  about,
  menu: () =>
    '<div class="menuGrid">' +
    Object.keys(apps)
      .filter((k) => k !== "menu")
      .map((k) => launch(k))
      .join("") +
    "</div>",
};
function clock() {
  const t = $("#clock");
  if (t)
    t.textContent = new Date().toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });
}
function render() {
  persist();
  if (s.lab) return showAcademy(s, persist, render, show);
  if (s.setup)
    return presentSetup(s.setup, s, render, restartSetup, finishSetup, persist);
  $("#desk").setAttribute("aria-label", "Sanal masaüstü");
  document.body.className = s.desktop;
  $("#bar").innerHTML =
    btn(icon("menu"), "open:menu", "start", "Uygulamalar") +
    '<div class="pins">' +
    [...new Set([...pins, ...stack])]
      .filter((a) => a !== "menu")
      .map((a) =>
        btn(
          icon(a),
          "open:" + a,
          (a === active ? "active " : "") +
            (stack.includes(a) ? "running" : ""),
          apps[a],
        ),
      )
      .join("") +
    '</div><div class="tray">' +
    btn(icon("wifi") + (s.online ? "" : "×"), "open:wifi", "", "Ağ") +
    btn(icon("power"), "open:power", "", "Açılış") +
    '<time id="clock"></time></div>';
  clock();
  const quick =
    '<div class="shortcuts">' +
    shortcuts.map((k) => launch(k)).join("") +
    "</div>";
  if (!active) {
    $("#desk").innerHTML = quick;
    return;
  }
  const l = current(),
    ok = l.done(s);
  const foot =
    active !== "guide" && active !== "list" && active !== "menu"
      ? '<div class="return">' +
        (ok
          ? "<b>✓ Ders tamamlandı</b>" + finish()
          : btn(
              "← Ders " + (s.step + 1) + " · " + l.name,
              "open:guide",
              "link",
            )) +
        "</div>"
      : "";
  $("#desk").innerHTML =
    quick +
    '<section class="window ' +
    active +
    (max ? " full" : "") +
    '" aria-label="' +
    apps[active] +
    '"><header>' +
    icon(active) +
    "<strong>" +
    apps[active] +
    "</strong><div>" +
    btn("−", "min", "", "Küçült") +
    btn(max ? "❐" : "□", "max", "", max ? "Geri yükle" : "Büyüt") +
    btn("×", "close", "", "Kapat") +
    '</div></header><div class="body">' +
    views[active]() +
    '<div role="status" id="msg">' +
    esc(msg) +
    "</div></div>" +
    foot +
    "</section>";
  const win = $(".window");
  if (pos && !max) {
    win.style.left = pos.x + "px";
    win.style.top = pos.y + "px";
    win.style.transform = "none";
  }
  if (active === "term" && s.editor) {
    if (s.editor.writing) $("#writeName").focus();
    else if (innerWidth > 650) $("#edit").focus({ preventScroll: true });
  }
  if (active === "term" && s.pager)
    $("#readPage").focus({ preventScroll: true });
  if (active === "term" && !s.editor && !s.pager) {
    $("#log").scrollTop = $("#log").scrollHeight;
    if (innerWidth > 650) $("#cmd").focus({ preventScroll: true });
  }
  if (msg) $("#msg").scrollIntoView({ block: "nearest" });
}
function bonusRead(path, method) {
  const file = "Belgeler/Ders Notu.txt";
  if (
    path !== file ||
    !s.files[file]?.trim() ||
    s.files[file] !== s.files["Ders Notu.txt"] ||
    s.modes?.[file] !== 0o600
  )
    return;
  s.bonusRead ??= {};
  s.bonusRead[method] = true;
  if (s.bonusRead.files && s.bonusRead.less) {
    s.learned ??= {};
    s.learned.permission = true;
  }
}
function execute(line) {
  const p = prompt();
  historyCursor = null;
  if (!s.pending && line.trim())
    s.recent = [...(s.recent || []), line].slice(-35);
  const out = run(s, line);
  if (s.pager) bonusRead(s.pager.path.replace(/^\/home\/ada\//, ""), "less");
  s.history.push(p + " " + line + (out ? "\n" + out : ""));
  s.history = s.history.slice(-35);
  cmd = "";
  render();
}
document.addEventListener("submit", (e) => {
  if (e.target.id === "writeOut") {
    e.preventDefault();
    msg = writeEditor(s);
    delete s.editor.writing;
    return render();
  }
  if (e.target.id !== "shell") return;
  e.preventDefault();
  execute($("#cmd").value);
});
document.addEventListener("input", (e) => {
  if (s.lab) return;
  if (e.target.id === "edit") {
    s.editor.text = e.target.value;
    persist();
    $("#msg").textContent = "";
    return;
  }
  if (e.target.matches("textarea")) {
    s.draft = e.target.value;
    persist();
    $("#msg").textContent = "";
  }
  if (e.target.id === "cmd") {
    cmd = e.target.value;
    $("#explain").textContent = esc(explainLine(cmd.trim())) || "";
  }
});
document.addEventListener("keydown", (e) => {
  if (s.lab || s.setup || active !== "term") return;
  if (s.pager && e.key === "q" && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    s.pager = null;
    return render();
  }
  if (
    e.target.id === "cmd" &&
    e.ctrlKey &&
    e.key.toLowerCase() === "c" &&
    e.target.selectionStart === e.target.selectionEnd
  ) {
    e.preventDefault();
    s.history.push(prompt() + " " + cmd + "^C");
    s.history = s.history.slice(-35);
    cmd = "";
    s.pending = null;
    historyCursor = null;
    return render();
  }
  if (
    e.target.id === "cmd" &&
    e.key === "Tab" &&
    !e.shiftKey &&
    !s.pending &&
    cmd.trim() &&
    e.target.selectionStart === cmd.length
  ) {
    const suggestions = commands.filter((c) => c.startsWith(cmd));
    if (suggestions.length === 1 && suggestions[0] !== cmd) {
      e.preventDefault();
      e.target.value = suggestions[0];
      e.target.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  if (s.editor && e.ctrlKey && ["o", "x"].includes(e.key.toLowerCase())) {
    e.preventDefault();
    if (!s.editor.writing)
      document
        .querySelector(
          e.key.toLowerCase() === "o"
            ? '[data-act="write"]'
            : '[data-act="leave"]',
        )
        .click();
  }
  if (
    e.target.id === "cmd" &&
    !s.pending &&
    s.recent?.length &&
    ["ArrowUp", "ArrowDown"].includes(e.key)
  ) {
    e.preventDefault();
    if (historyCursor === null) {
      partial = e.target.value;
      historyCursor = s.recent.length;
    }
    historyCursor = Math.max(
      0,
      Math.min(s.recent.length, historyCursor + (e.key === "ArrowUp" ? -1 : 1)),
    );
    e.target.value = s.recent[historyCursor] ?? partial;
    e.target.dispatchEvent(new Event("input", { bubbles: true }));
  }
});
document.addEventListener("click", (e) => {
  if (s.lab) return;
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const [id, ...parts] = el.dataset.act.split(":");
  const a = parts.join(":");
  msg = "";
  switch (id) {
    case "real":
      s.labs ??= {};
      s.labs.real ??= {};
      s.labs.real.startAt = a;
      s.lab = "real";
      delete s.returnMap;
      return render();
    case "lab":
      s.lab = a;
      delete s.returnMap;
      return render();
    case "quitLess":
      s.pager = null;
      break;
    case "write":
      s.editor.writing = true;
      break;
    case "cancelWrite":
      delete s.editor.writing;
      break;
    case "leave":
      if (
        s.editor.text !== (s.files[s.editor.path] ?? "") &&
        !confirm(
          "Kaydetmeden çıkarsan son değişiklikler silinir. Yine de çıkılsın mı?",
        )
      )
        return;
      s.editor = null;
      break;
    case "open":
      return show(a);
    case "close":
      stack = stack.filter((x) => x !== active);
      active = stack.at(-1) || "";
      max = false;
      pos = null;
      break;
    case "min":
      active = "";
      max = false;
      pos = null;
      break;
    case "max":
      max = !max;
      break;
    case "lesson":
      s.step = +a;
      return show("guide");
    case "next":
      s.step = lessons.findIndex((l, i) => i > s.step && !l.done(s));
      if (s.step < 0)
        s.step = Math.max(
          0,
          lessons.findIndex((l) => !l.done(s)),
        );
      return show("guide");
    case "save":
      if (!canWrite(s, "notum.txt")) {
        msg =
          "Yazma iznin yok. Terminalde cd ~ ve ardından chmod u+w notum.txt çalıştır.";
        break;
      }
      msg = save(s, s.draft)
        ? "notum.txt diske kaydedildi."
        : "Önce bir şeyler yaz.";
      break;
    case "file":
      if (s.dirs.includes(a)) folder = a;
      else if (!canRead(s, a))
        msg =
          "Okuma iznin yok. Terminalde ls -l ile dosyanın izinlerini incele.";
      else {
        opened = a;
        bonusRead(a, "files");
        if (a === "Belgeler/Ders Notu.txt" && s.learned?.permission)
          msg = "✓ Kopyayı iki yoldan okudun ve dosya izinlerini doğruladın.";
        if (a === "notum.txt" && s.restarted) s.read = true;
      }
      break;
    case "backfiles":
      folder = opened = "";
      break;
    case "layer":
      s.layer ||= a === "1";
      msg = [
        "Uygulama isteği başlatır. Donanımı yöneten katmanı ara.",
        "Doğru! Linux çekirdeği sürücüler aracılığıyla diske erişir.",
        "Disk veriyi saklar. Diske erişimi yöneten yazılımı seç.",
      ][a];
      break;
    case "profile":
      for (const k of ["cpu", "gpu", "ram"]) s[k] = $("#" + k).value;
      s.profile = true;
      msg = "Örnek profil kaydedildi.";
      break;
    case "replay":
      return restartSetup();
    case "boot":
      boot(s);
      stack = ["guide"];
      cmd = "";
      if (s.step === 3) {
        show("files");
        $("#msg").textContent = s.restarted
          ? "notum.txt dosyasını aç. Eklediğin son satır duruyor mu?"
          : "Bir not kaydet ve sonra kaydetmeden değiştir.";
        return;
      }
      return show("guide");
    case "connect":
      s.online = !s.online;
      break;
    case "check":
      if (s.online) {
        s.connected = true;
        msg = "Örnek depoya ulaşıldı.";
      } else msg = "Ağ bağlı değil. Önce Ağa bağlan düğmesine bas.";
      break;
    case "preview":
      desktopPreview = a;
      break;
    case "apply":
      s.chosen = true;
      s.desktop = desktopPreview;
      msg = "Görünüm değişti. Kurulu masaüstü aynı kaldı.";
      break;
    case "review":
      s.review = true;
      return show("term");
    case "type":
      cmd = a;
      $("#explain").textContent = explainLine(a) || "";
      $("#cmd").value = a;
      $("#cmd").focus();
      $("#cmd").scrollIntoView({ block: "center" });
      return;
    case "reply":
      return execute(a);
    case "hint":
      hint = true;
      break;
    case "reset":
      if (
        confirm(
          "Bu tarayıcıdaki tüm atölye notları, ders ilerlemesi ve ayarlar silinsin mi?",
        )
      ) {
        s = { ...fresh(), setupVersion: 3, setup: start() };
        stack = [];
        cmd = "";
        return show("guide");
      }
      return;
  }
  render();
});
let drag = null;
document.addEventListener("pointerdown", (e) => {
  if (
    max ||
    innerWidth <= 650 ||
    !e.target.closest(".window header") ||
    e.target.closest("button")
  )
    return;
  const win = $(".window"),
    box = win.getBoundingClientRect();
  drag = { win, dx: e.clientX - box.left, dy: e.clientY - box.top };
  win.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const { win, dx, dy } = drag;
  pos = {
    x: Math.max(0, Math.min(innerWidth - win.offsetWidth, e.clientX - dx)),
    y: Math.max(0, Math.min(innerHeight - win.offsetHeight, e.clientY - dy)),
  };
  Object.assign(win.style, {
    left: pos.x + "px",
    top: pos.y + "px",
    transform: "none",
  });
});
for (const event of ["pointerup", "pointercancel"])
  document.addEventListener(event, () => (drag = null));
window.addEventListener("resize", () => {
  paint();
  pos = null;
  if ($(".window")) $(".window").removeAttribute("style");
});
function openBookmark() {
  const hash = location.hash;
  const lab = hash === "#gercek-ekranlar" ? "real" : bookmark(hash);
  if (!lab && hash !== "#dersler") return false;
  if (lab) {
    s.lab = lab;
    s.returnMap = true;
  } else {
    s.lab = "map";
    delete s.returnMap;
  }
  delete s.lastLab;
  history.replaceState(null, "", location.pathname + location.search);
  return true;
}
window.addEventListener("hashchange", () => {
  if (openBookmark()) render();
});
paint();
openBookmark();
render();
setInterval(clock, 10000);
