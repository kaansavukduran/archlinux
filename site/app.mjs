import {
  fresh,
  save,
  boot,
  install,
  run,
  lessons,
  commands,
} from "./model.mjs";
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
  hint = false,
  disk = "",
  stage = 0;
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
  if (a === "install") {
    stage = 0;
    disk = "";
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
  return (
    '<div class="lessonbar">' +
    btn(icon("list") + "Tüm dersler", "open:list", "small") +
    "<span>Ders " +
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
    l.name +
    "</h1><p>" +
    (ok ? "<b>Başardın!</b> " + mono(l.why) : mono(l.task)) +
    "</p>" +
    (ok
      ? done() === lessons.length
        ? prime("Tüm dersleri bitirdin ✓", "open:list")
        : prime("Sonraki ders →", "next")
      : prime(l.action + " →", "open:" + l.app)) +
    "</div>" +
    (s.step === 0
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
    "<h1>Dersler</h1><p>" +
    done() +
    " / " +
    lessons.length +
    " tamamlandı. İstediğin dersi açabilirsin.</p>" +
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
  return (
    (s.step === 1
      ? notice(
          "Metinde bir değişiklik yap. Kaydetmeden “Yeniden başlat”ı seç. Dosyalar açıldığında notum.txt dosyana bak.",
        )
      : "") +
    '<p>Dosya adı <code>notum.txt</code> · Ev klasörü</p><textarea maxlength="1500" placeholder="Buraya kısa bir not yaz…" aria-label="Notun">' +
    esc(s.draft) +
    '</textarea><div class="actions">' +
    prime("Kaydet", "save") +
    btn("Dosyalarda göster", "open:files") +
    (s.step === 1 ? btn("Yeniden başlat", "open:power") : "") +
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
    btn("Not Defteri’ni aç", "open:note")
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
      ["Bilmiyorum", "4 GB veya az", "8 GB", "16 GB veya fazla"],
      s.ram,
    ) +
    prime("Profili uygula", "profile") +
    (s.profile ? notice(profileInfo()) : "")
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
    (s.ram === "4 GB veya az" ? " Önce hafif Xfce düzenini dene." : "")
  );
}
function installer() {
  if (!s.profile)
    return (
      "<p>Önce örnek bilgisayarını seç.</p>" + prime("Bilgisayarım", "open:pc")
    );
  if (s.installed)
    return (
      "<h1>Arch kuruldu</h1>" +
      notice("128 GiB sanal disk • GPT, EFI, ext4") +
      (s.booted
        ? "<p>Yeni sistemden açıldın.</p>"
        : prime("Açılışa geç", "open:power"))
    );
  if (stage === 0)
    return (
      "<h1>Hedef diski bul</h1><p>USB’den açtığımız kurulum ortamındayız. Arch için boş diski seç. Gerçek bilgisayarına erişim yok.</p>" +
      [
        "sda · 512 GiB · Fotoğraflarım",
        "sdb · 8 GiB · Kurulum USB’si",
        "nvme0n1 · 128 GiB · Boş disk",
      ]
        .map((d) => btn(icon("pc") + d, "disk:" + d.split(" ")[0], "row"))
        .join("") +
      notice(
        "Gerçekte disk adları değişir. Modeli, kapasiteyi ve içeriği birlikte kontrol et. Yedeğin yoksa ilerleme.",
      )
    );
  return (
    '<h1>Kurulum planı</h1><p>UEFI, bilgisayarın açılış yazılımıdır. GPT, diskteki bölümleri tarif eder.</p><div class="disk"><span>EFI</span><span>Kök /</span></div><p><b>1 GiB · FAT32</b> açılış dosyaları için. <b>127 GiB · ext4</b> sistem ve kullanıcı dosyaları için. Şema ölçekli değildir.</p><details open><summary>Hazır eğitim profili</summary>Temel sistem, Linux çekirdeği, aygıt yazılımları, systemd-boot, ağ yöneticisi, ada kullanıcısı ve masaüstü hazırlanır. Gerçek kurulum daha fazla adım içerir.</details>' +
    notice("Yalnızca boş sanal nvme0n1 diski biçimlendirilecek.") +
    prime("Sanal diske kur", "confirm") +
    btn("Vazgeç", "open:install")
  );
}
function power() {
  if (s.step === 1 && !s.restarted && s.draft === (s.files["notum.txt"] ?? ""))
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
    prime(
      s.installed && !s.booted
        ? "USB’yi çıkar ve diskten başlat"
        : "Sanal bilgisayarı yeniden başlat",
      "boot",
    ) +
    btn("Vazgeç", "open:guide")
  );
}
function wifi() {
  return (
    "<h1>Ağ bağlantısı</h1><p>NetworkManager, ağ bağlantılarını yöneten hizmettir. Bu örnekte parolaya gerek yok.</p>" +
    notice("Atölye Wi-Fi · " + (s.online ? "Bağlı" : "Bağlı değil")) +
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
    '<h1>Masaüstü düzeni</h1><p>Bunlar üç ortamın basitleştirilmiş temsilleridir. Seçim dosyalarını değiştirmez.</p><div class="choices">' +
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
    prime("Düzeni uygula", "apply")
  );
}
function care() {
  return (
    '<h1>Güncellemeden önce</h1><p>Arch, paketleri sürekli yeniler. Gerçek sistemde önce <a href="https://archlinux.org/news/" target="_blank" rel="noopener">Arch haberlerini</a> kontrol et. Bu alıştırmanın örnek durumunu incele.</p>' +
    notice(
      "Örnek sistem • Yedek doğrulandı. 18 GiB boş alan var. Özel işlem gerektiren duyuru yok.",
    ) +
    "<p>Sadece paket listesini yenilemek uyumsuzluğa yol açabilir. Tam yükseltme için <code>sudo pacman -Syu</code> kullan.</p>" +
    prime("Kontrol ettim, terminali aç", "review")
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
  s.pending
    ? "[Y/n]"
    : "[ada@arch " + (s.cwd ? s.cwd.split("/").pop() : "~") + "]$";
function term() {
  let examples = tips[s.step - 8] || commands.slice(0, 6);
  return (
    '<div class="console"><pre id="log" aria-live="polite">Arch Linux • Eğitim simülasyonu\nÖrnek komutlar için help yaz. Gerçek parola girme.\n' +
    esc(s.history.join("\n")) +
    '</pre><form id="shell"><label for="cmd">' +
    esc(prompt()) +
    '</label><input id="cmd" value="' +
    esc(cmd) +
    '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Komut"><button>Çalıştır</button></form></div><div id="explain">' +
    (s.pending
      ? "İşlem özetini oku. y kabul eder, n vazgeçer."
      : explain[cmd.trim()] ||
        (s.step === 11 && !hint
          ? "Komutunu yaz ve Çalıştır’a bas."
          : "Bir komut seç veya kendin yaz. Ardından Çalıştır’a bas.")) +
    '</div><div class="chips">' +
    (s.pending
      ? btn("Onayla (y)", "reply:y") + btn("İptal (n)", "reply:n")
      : s.step === 11 && !hint
        ? btn("İpucu göster", "hint")
        : examples.map((c) => btn(c, "type:" + c)).join("")) +
    "</div>" +
    (s.step >= 8 ? "<p>" + mono(current().task) + "</p>" : "")
  );
}
function about() {
  return (
    '<h1>Arch Atölyesi</h1><p>12 uygulamalı ders içeren bağımsız bir eğitim simülasyonu. Gerçek Linux çekirdeği çalışmaz. Komutlar sınırlı, diskler ve paket çıktıları örnektir.</p><p>Alttaki kitap simgesi derse döner. Pencereyi başlığından taşıyabilir, küçültebilir ve tekrar açabilirsin. İlerleme ve deneme metinleri bu tarayıcıda tutulur. Özel bilgi yazma.</p><p><a href="https://github.com/kaansavukduran/archlinux/blob/main/PLAN.md" target="_blank" rel="noopener">32 üniteli plan</a> · <a href="https://wiki.archlinux.org/title/Installation_guide" target="_blank" rel="noopener">ArchWiki</a></p>' +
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
  if (active === "term") {
    $("#log").scrollTop = $("#log").scrollHeight;
    if (innerWidth > 650) $("#cmd").focus({ preventScroll: true });
  }
  if (msg) $("#msg").scrollIntoView({ block: "nearest" });
}
function execute(line) {
  const p = prompt();
  const out = run(s, line);
  s.history.push(p + " " + line + (out ? "\n" + out : ""));
  s.history = s.history.slice(-35);
  cmd = "";
  render();
}
document.addEventListener("submit", (e) => {
  e.preventDefault();
  execute($("#cmd").value);
});
document.addEventListener("input", (e) => {
  if (e.target.matches("textarea")) {
    s.draft = e.target.value;
    persist();
    $("#msg").textContent = "";
  }
  if (e.target.id === "cmd") {
    cmd = e.target.value;
    $("#explain").textContent = explain[cmd.trim()] || "";
  }
});
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const [id, a] = el.dataset.act.split(":");
  msg = "";
  switch (id) {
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
      msg = save(s, s.draft)
        ? "notum.txt diske kaydedildi."
        : "Önce bir şeyler yaz.";
      break;
    case "file":
      if (s.dirs.includes(a)) folder = a;
      else {
        opened = a;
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
    case "disk":
      if (a === "nvme0n1") {
        disk = a;
        stage = 1;
      } else
        msg =
          a === "sda"
            ? "Burada kişisel dosyalar var. Biçimlendirme verileri siler. Boş diski ara."
            : "Bu, kurulumun çalıştığı USB. Hedef olarak boş diski seç.";
      break;
    case "confirm":
      install(s, disk);
      break;
    case "boot":
      boot(s);
      stack = ["guide"];
      cmd = "";
      if (s.step === 1) {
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
      msg = "Düzen uygulandı.";
      break;
    case "review":
      s.review = true;
      return show("term");
    case "type":
      cmd = a;
      $("#explain").textContent = explain[a] || "";
      $("#cmd").value = a;
      $("#cmd").focus();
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
        s = fresh();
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
    !e.target.closest("header") ||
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
paint();
render();
setInterval(clock, 10000);
