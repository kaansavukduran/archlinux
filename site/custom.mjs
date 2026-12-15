import { icon } from "./art.mjs";

const wiki = "https://wiki.archlinux.org/title/";
const lessons = {
  plasma: [
    "Plasma",
    "Paneli kendine göre düzenle",
    "Panel, uygulamaları açtığın ve saate baktığın çubuktur. Üst kenarı seç, yüzen paneli aç ve koyu bir tema uygula.",
    "Plasma’da panele sağ tıklayıp düzenleme kipine girersin. Renkleri Sistem Ayarları içinden seçersin. Buradaki önizleme ikisini birlikte uygular.",
    "Tema renkleri, panel ayarı ise araçların yerini değiştirdi. Bu seçimler yalnızca kendi oturumunu etkiler.",
    "KDE",
  ],
  gnome: [
    "GNOME",
    "Uygulama menüsünü ekle",
    "GNOME Shell üst çubuğu ve pencereleri yönetir. Bir eklentiyle üst çubuğa Uygulamalar menüsü ekle ve oradan Dosyalar’ı aç.",
    "Örnekte GNOME’un kendi eklentilerini sağlayan gnome-shell-extensions kurulu. Eklentiler oturumunda kod çalıştırır. Kaynağını ve Shell sürümünü kontrol et. Güncellemeden sonra çalışan bir eklenti bozulursa onu kapatıp yeniden dene.",
    "Eklentiyi kapatırsan üst menü kaybolur. Dosyalar uygulaması kurulu kalır.",
    "GNOME#Extensions",
  ],
  hypr: [
    "Hyprland",
    "Bir tuşla terminal aç",
    "İki pencere arasında boşluk bırak ve Super + T ile kitty terminalini aç. Super, Windows logolu tuştur. İlk olarak çalışan ayarın örnek kopyasını al.",
    "Bu örnek Lua kullanan Hyprland sürümü içindir. ~/.config/hypr/hyprland.lua içindeki iki ayarı değiştiriyoruz. gaps_in her pencerenin komşu kenarına pay ekler. hl.bind tuşu komuta bağlar. Kaydettiğinde ayarlar yeniden okunur. Gerçek dosyada aynı tuşa bağlı başka komut var mı kontrol et.",
    "Yapılandırma dosyası hem yerleşimi hem de tuşa basınca ne çalışacağını belirler. Değişiklik bozulursa çalışan kopyana dönebilirsin.",
    "Hyprland#Configuration",
  ],
  display: [
    "Görüntü",
    "İki görüntü yolunu karşılaştır",
    "Uygulamalar ekrana görüntü göndermek için bir iletişim kuralı kullanır. İki oturuma da gir, türünü terminalden oku ve eski X11 uygulamasını aç.",
    "Bu makinede Xfce oturumu X11, Plasma oturumu Wayland kullanıyor. Çıkış yapıp giriş menüsünden oturum değiştirirsin. Wayland’da pencereleri birleştiren yazılım, görüntüyü ekrana iletir. Kurulu Xwayland, X11 uygulamalarına uyumluluk sunar. Tek uygulama için tüm oturumu değiştirmen gerekmeyebilir.",
    "X11 programı Wayland üzerinde de açıldı. Bir uygulamanın görüntü yolu ile oturumun türü farklı olabilir.",
    "Wayland#Xwayland",
  ],
  terminal: [
    "Terminal",
    "Konsole için bir kısayol ata",
    "Terminaldeki renkleri profilden değiştir. Ardından uygulamayı açmak için kullanılmayan bir tuş birleşimi ata ve alttaki sanal tuşlarla dene.",
    "Konsole’da Ayarlar → Geçerli Profili Düzenle → Görünüm ile renk şemasını seçersin. Plasma Sistem Ayarları → Klavye → Kısayollar, uygulama başlatma tuşunu belirler. Burada tarayıcının gerçek kısayollarını kullanmadan deneyebilirsin.",
    "Profil terminalin görünümünü değiştirdi. Bash komutlarını yorumlamaya devam ediyor. Kısayol ise uygulamayı başlatıyor.",
    "KDE",
  ],
  startup: [
    "Başlangıç",
    "Oturum açınca Kate’i başlat",
    "Not tutmak için kullanılan Kate’i otomatik başlatmaya ekle. Oturumu yeniden aç, sonucu gör. Sonra girişi kapatıp uygulamanın açılmadığını yeniden dene.",
    "Plasma’da Sistem Ayarları → Otomatik Başlat → Uygulama ekle üzerinden kurulu bir programı seçersin. Bu örnekte ~/.config/autostart altına bir .desktop dosyası yazılır. Hidden=true satırı bu girişi devre dışı bırakır. Oturum kapatmadan önce belgelerini kaydet.",
    "Otomatik açılışı durdurdun. Kate hâlâ kurulu. Bu ayar kullanıcı oturumu açıldığında çalışır. Sistemin açılış hizmetleri ayrıca yönetilir.",
    "https://specifications.freedesktop.org/autostart-spec/latest/",
  ],
  kernel: [
    "Çekirdek",
    "İkinci bir çekirdekle aç",
    "Çekirdek donanım ile programlar arasında çalışır. Mevcut linux paketini koru, uzun süre desteklenen linux-lts paketini yanına kur. Yeni girişten aç ve çalışan sürümü denetle.",
    "Bu örnekte haberler, yedek, disk alanı ve /boot bağlantısı kontrol edildi. Her çekirdek için başlangıç dosyaları ve açılış menüsü girişi gerekir. Örnekte systemd-boot için hazır LTS girişi var. Bu giriş her makinede otomatik eklenmez. LTS paketleri de güncellenir. Daha yeni donanım için güncel çekirdek gerekebilir. NVIDIA modülü çekirdek sürümüyle eşleşmeli. DKMS kullanıyorsan modülü derlemek için yeni çekirdeğin başlık paketi de gerekir.",
    "Bir paketi kurmak çalışan çekirdeği anında değiştirmez. Sorun olursa aynı menüden önceki çekirdeğe dönebilirsin.",
    "Kernel",
  ],
  ram: [
    "Bellek",
    "Bellek baskısını azalt",
    "Dosyalarını kaydettin. Bellek durumunu ölç, ağır uygulamayı kapatıp yeniden ölç. Sonra hazır zram ayarını etkinleştir ve sıkıştırılan veriyi kontrol et.",
    "free -h çıktısında available, yeni işlere yaklaşık ne kadar yer kaldığını gösterir. Önbelleğin bir kısmı gerektiğinde kullanılabilir. zram, az kullanılan verileri RAM içinde sıkıştırabilir. İşlemciye ek iş yükü getirir ve fiziksel belleği artırmaz. Burada zram-generator kurulu, zswap kapalı. Rakamlar ölçüm örneğidir.",
    "Uygulamayı kapatmak yükü azalttı. zram, veriyi sıkıştırarak daha az yer kullandı. Gerçekte kazanç verinin türüne ve işlemciye bağlıdır.",
    "Zram",
  ],
};

const order = Object.keys(lessons);
const defaults = {
  plasma: {
    edge: "bottom",
    float: false,
    dark: false,
    height: 42,
    applied: false,
    saved: null,
  },
  gnome: { checked: false, enabled: false, open: false, files: false },
  hypr: { copy: false, gap: 0, key: "Q", opened: false },
  display: {
    session: "",
    query: false,
    legacy: false,
    x11: false,
    wayland: false,
  },
  terminal: { palette: "night", key: "", opened: false },
  startup: {
    added: false,
    enabled: false,
    running: false,
    seen: false,
    logins: 0,
  },
  kernel: {
    prepared: false,
    installed: false,
    menu: false,
    lts: false,
    verified: false,
  },
  ram: {
    sample: "",
    closed: false,
    baseline: false,
    compared: false,
    compressed: false,
    verified: false,
  },
};

function equipment(machine, answers) {
  const mem = Number(machine?.ram);
  const gpu = machine?.graphics || answers?.graphics;
  const family = machine?.family || answers?.family;
  return {
    gtx16: machine?.gpuName === "NVIDIA GeForce GTX 1660",
    arc: machine?.gpuName === "Intel Arc",
    generic: machine?.supported === false || machine?.firmware === "legacy",
    ram: [2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128].includes(mem) ? mem : 8,
    nvidia: ["nvidia", "hybrid"].includes(gpu) && family !== "older",
    older: ["nvidia", "hybrid"].includes(gpu) && family === "older",
    hybrid: gpu === "hybrid",
    intel: gpu === "intel",
  };
}

export function customStart(machine = {}, answers = {}) {
  return {
    active: "plasma",
    passed: {},
    runs: structuredClone(defaults),
    history: [],
    note: "",
    ...equipment(machine, answers),
  };
}
export function reached(id, r) {
  switch (id) {
    case "plasma":
      return r.edge === "top" && r.float && r.dark && r.applied;
    case "gnome":
      return r.files && r.enabled;
    case "hypr":
      return r.opened && r.key === "T" && r.gap > 0;
    case "display":
      return r.x11 && r.wayland;
    case "terminal":
      return r.opened && r.palette !== "night";
    case "startup":
      return r.seen && !r.running && !r.enabled;
    case "kernel":
      return r.lts && r.verified;
    case "ram":
      return r.compared && r.compressed && r.verified;
    default:
      return false;
  }
}

function change(s, id, r, act, data) {
  if (id === "plasma") {
    if (act === "apply") {
      r.applied = true;
      r.saved = {
        edge: r.edge,
        float: r.float,
        dark: r.dark,
        height: r.height,
      };
      return reached(id, r)
        ? "Ayarlar uygulandı."
        : "Seçimin uygulandı. Hedef için üst kenar, yüzen panel ve koyu temayı birlikte dene.";
    }
    if (act === "edge") r.edge = data === "top" ? "top" : "bottom";
    if (act === "height")
      r.height = Math.max(32, Math.min(56, Number(data) || 42));
    if (act === "float" || act === "dark") r[act] = !r[act];
    r.applied = false;
    return "Önizleme değişti. Uygula ile kaydet.";
  }
  if (id === "gnome") {
    if (act === "check") {
      r.checked = true;
      return "GNOME Shell ve Applications Menu uyumlu. Kaynak, GNOME projesinin kurulu eklenti paketi.";
    }
    if (act === "extension") {
      if (!r.checked)
        return "Kaynağı ve Shell sürümünü kontrol etmeden önce eklentiyi kapalı tut.";
      r.enabled = !r.enabled;
      r.open = false;
      return r.enabled
        ? "Üst çubukta Uygulamalar’ı aç."
        : "Üst menü kaldırıldı.";
    }
    if (act === "menu" && r.enabled) {
      r.open = !r.open;
      return r.open ? "Menüden Dosyalar’ı seç." : "";
    }
    if (act === "files" && r.open && r.enabled) {
      r.files = true;
      r.open = false;
    }
  }
  if (id === "hypr") {
    if (act === "backup") {
      r.copy = true;
      return "İlk ayar korundu. gaps_in için 1 ile 16 arasında bir değer ve harf olarak T gir.";
    }
    if (act === "edit") {
      if (!r.copy) return "Önce çalışan ayarın kopyasını al.";
      if (
        !/^([0-9]|1[0-6])$/.test(data.gap) ||
        !["Q", "T", "E"].includes(data.key)
      )
        return "Bu örnekte boşluk 0 ile 16 arasında bir tam sayı, tuş Q, T veya E olabilir. Önceki ayar korunuyor.";
      if (data.key === "E")
        return "Super + E, Dosyalar’a atanmış. Mevcut kısayolu korumak için T kullan.";
      delete s.editing;
      r.gap = Number(data.gap);
      r.key = data.key;
      r.opened = false;
      return "Ayar okundu. İki pencerenin arasına bak ve sanal kısayolu dene.";
    }
    if (act === "restore" && r.copy) {
      Object.assign(r, defaults.hypr, { copy: true });
      return "İlk kopya geri yüklendi. Terminal yeniden Super + Q ile açılır.";
    }
    if (act === "tryQ" || act === "tryT") {
      if (r.key !== act.slice(-1))
        return "Bu tuşa terminal atanmamış. Dosyadaki hl.bind satırını kontrol et.";
      r.opened = true;
      return r.key === "Q"
        ? "Terminal açıldı. Şimdi tuşu T ile değiştir."
        : r.gap
          ? ""
          : "Terminal açıldı. gaps_in değerini artır ve tekrar dene.";
    }
  }
  if (id === "display") {
    if (act === "x11" || act === "wayland") {
      r.session = act;
      r.query = false;
      r.legacy = false;
      return "Oturum açıldı. Türü görmek için komutu çalıştır.";
    }
    if (!r.session) return "Önce bir oturum aç.";
    if (act === "query") r.query = true;
    if (act === "legacy") r.legacy = true;
    if (r.query && r.legacy) {
      r[r.session] = true;
      return "Görüntü yolunu izledin. Diğer oturuma da geçip karşılaştır.";
    }
    return "Aynı oturumda hem komutu hem de eski uygulamayı dene.";
  }
  if (id === "terminal") {
    if (act === "palette" && ["night", "paper", "forest"].includes(data)) {
      r.palette = data;
      r.opened = false;
      return "Konsole önizlemesi yeni renklere geçti.";
    }
    if (act === "assign") {
      if (data === "L")
        return "Bu örnekte ekranı kilitleyen tuş ayrılmış. Çakışmayı önlemek için T veya K seç.";
      r.key = data === "T" || data === "K" ? data : "";
      r.opened = false;
      return r.key
        ? "Atadığın kısayolu sanal tuşlardan dene."
        : "Kısayol kaldırıldı.";
    }
    if (act === "tryT" || act === "tryK") {
      if (r.key !== act.slice(-1))
        return "Bu birleşim atanmamış. Sistem Ayarları’ndan bir birleşim seç.";
      r.opened = true;
      return r.palette === "night"
        ? "Komut satırı açıldı. Başka bir renk şemasıyla da dene."
        : "";
    }
  }
  if (id === "startup") {
    if (act === "add") {
      r.added = true;
      r.enabled = true;
      return "Giriş kaydedildi. Etkisini görmek için oturumu tekrar aç.";
    }
    if (act === "enable" && r.added) {
      r.enabled = !r.enabled;
      return "Bu değişiklik bir sonraki oturumda etkili olur.";
    }
    if (act === "login") {
      r.logins++;
      r.running = r.enabled;
      if (r.running) r.seen = true;
      return r.running
        ? "Kate açıldı. Otomatik başlatmayı kapat ve tekrar giriş yap."
        : "Kate kendiliğinden açılmadı. Önce uygulamayı otomatik başlatmayı dene.";
    }
  }
  if (id === "kernel") {
    if (act === "plan") {
      r.prepared = true;
      return "Kurulacak paketleri ve açılış girişini kontrol et. Güncel çekirdek kurulu kalacak.";
    }
    if (act === "install" && r.prepared) {
      r.installed = true;
      r.prepared = false;
      return "linux-lts kuruldu. uname -r ile çalışan çekirdeğe bak, ardından yeniden başlat.";
    }
    if (act === "cancel") {
      r.prepared = false;
      return "Kurulum iptal edildi. Çekirdekler değişmedi.";
    }
    if (act === "restart") {
      r.prepared = false;
      r.menu = true;
      r.verified = false;
      return "Açılış yöneticisinden çekirdek seç.";
    }
    if (act === "stock" || act === "lts") {
      if (!r.menu) return "Önce yeniden başlat.";
      if (act === "lts" && !r.installed) return "Önce LTS paketini kur.";
      r.lts = act === "lts";
      r.menu = false;
      r.verified = false;
      return "Oturum açıldı. Çalışan çekirdeği ve görüntü sürücüsünü kontrol et.";
    }
    if (act === "verify" && !r.menu) {
      r.verified = true;
      return r.lts
        ? ""
        : "Şu anda linux çalışıyor. LTS kurulu olsa bile onu açılışta seçmen gerekir.";
    }
  }
  if (id === "ram") {
    if (act === "sample") {
      if (!r.closed) r.baseline = true;
      else if (r.baseline) r.compared = true;
      r.sample = "ram";
      return r.closed
        ? "İlk ölçümle kullanılabilir belleği karşılaştır. Sırada zram deneyi var."
        : "Kullanılabilir alan az. Kaydedilmiş video projesini kapatıp tekrar ölç.";
    }
    if (act === "close") {
      if (!r.baseline)
        return "Önce free -h ile karşılaştıracağın ilk ölçümü al.";
      r.closed = true;
      r.sample = "";
      return "Video düzenleyici kapandı. free -h ile tekrar ölç.";
    }
    if (act === "compress") {
      if (!r.compared)
        return "Önce uygulamayı kapatmadan ve kapattıktan sonra free -h ile ölçüm al.";
      r.compressed = true;
      r.sample = "";
      return "Örnek sistem zram ile yeniden başladı. Aynı yük altında zramctl ile sonucu incele.";
    }
    if (act === "verify") {
      r.sample = "zram";
      r.verified = r.compressed;
      return r.compressed ? "" : "Henüz etkin bir zram aygıtı yok.";
    }
  }
  return "";
}

// Each practice keeps an independent undo history. Earned milestones survive retries.
export function customAct(s, action, value) {
  const id = s.active;
  s.note = "";
  if (order.includes(action)) {
    s.active = action;
    return;
  }
  if (id === "hypr" && ["restore", "undo", "reset"].includes(action))
    delete s.editing;
  if (action === "undo") {
    const i = s.history.findLastIndex((h) => h.id === id);
    if (i !== -1) {
      s.runs[id] = s.history.splice(i, 1)[0].data;
      s.note = "Son değişiklik geri alındı.";
    }
    return;
  }
  const r = s.runs[id];
  const old = { ...r };
  if (action === "reset") {
    Object.assign(r, defaults[id]);
    s.note = "Bu deney başlangıca döndü. Tamamlanan deneylerin kaydı saklı.";
  } else s.note = change(s, id, r, action, value) || "";
  if (JSON.stringify(r) === JSON.stringify(old)) return;
  s.history.push({ id, data: old });
  if (s.history.length > 80) s.history.shift();
  if (reached(id, r) && !s.passed[id]) {
    s.passed[id] = true;
    if (order.every((k) => s.passed[k])) return true;
  }
}

const btn = (id, text, kind = "", attrs = "") =>
  `<button type="button" data-cus="${id}" class="${kind}" ${attrs}>${text}</button>`;
const group = (...items) => `<div class="cuLine">${items.join("")}</div>`;
const toggle = (key, label, on) =>
  btn(
    key,
    label + `<strong>${on ? "Açık" : "Kapalı"}</strong>`,
    "cuToggle",
    `role="switch" aria-checked="${on}"`,
  );
const select = (key, label, value, list) =>
  `<label>${label}<select data-set="${key}">${Object.entries(list)
    .map(
      ([id, name]) =>
        `<option value="${id}" ${value === id ? "selected" : ""}>${name}</option>`,
    )
    .join("")}</select></label>`;
const code = (text) => `<pre>${text}</pre>`;
const windowBox = (title, html, kind = "") =>
  `<div class="cuWindow ${kind}"><strong>${title}</strong>${html}</div>`;
const term = (html, palette = "night", name = "Konsole") =>
  windowBox(name, code(html), "cuTerm cu-" + palette);
const files = () =>
  windowBox(
    "Dosyalar",
    `<div class="cuIcons">${icon("files")}Belgeler ${icon("note")}Notlar</div>`,
  );
const editor = () =>
  windowBox("Kate", `<div class="cuPaper">Ders notu<br>Arch Linux</div>`);
function session(s, inner, layout = {}) {
  const bar = `<div class="cuBar" style="min-height:${layout.height || 36}px">${icon("menu")}${icon("files")}${icon("term")}<span>${icon("wifi")} 14:32</span></div>`;
  return `<div class="cuDesk ${layout.dark ? "cuDark" : ""} ${layout.float ? "cuFloat" : ""}">${layout.edge === "top" ? bar : ""}<div class="cuStage cuPane">${inner}</div>${layout.edge !== "top" ? bar : ""}</div>`;
}
function kernelInfo(s) {
  const pkg = s.nvidia ? "linux-lts nvidia-open-lts" : "linux-lts";
  const GPU = s.nvidia
    ? s.gtx16
      ? "NVIDIA GeForce GTX 1660"
      : "NVIDIA GeForce RTX 4060"
    : s.older
      ? "NVIDIA GeForce GTX 1060"
      : s.intel
        ? s.arc
          ? "Intel Arc B580"
          : "Intel Graphics"
        : "AMD Radeon";
  const module = s.nvidia
    ? "nvidia"
    : s.older
      ? "nouveau"
      : s.intel
        ? s.arc
          ? "xe"
          : "i915"
        : "amdgpu";
  return { pkg, GPU, module };
}
function measurement(s) {
  const r = s.runs.ram;
  const total = s.ram;
  const before = total * 0.08;
  const after = r.closed ? total * 0.34 : before;
  const data = total / 8,
    packed = data / 2;
  const n = (t) => Number(t.toFixed(2)) + " GiB";
  const available = after + (r.compressed ? data - packed : 0);
  return (
    `<div class="cuMeters"><b>RAM · ${total} GiB</b><div>İlk ölçüm ${r.baseline ? n(before) : "?"}</div>
   <meter min="0" max="${total}" value="${r.baseline ? before : 0}" aria-label="İlk kullanılabilir bellek"></meter>
   <div>Son ölçüm ${r.compared ? n(available) : "?"}</div>
   <meter min="0" max="${total}" value="${r.compared ? available : 0}" aria-label="Son kullanılabilir bellek"></meter>
   <small>${r.closed ? "Video düzenleyici kapalı" : "Video düzenleyici açık"} · zram ${r.compressed ? "açık" : "kapalı"}</small></div>` +
    term(
      r.sample === "ram"
        ? `$ free -h   (özet)\nMem · total       ${n(total)}\n      available   ${n(available)}`
        : r.sample === "zram"
          ? `$ zramctl\n${r.compressed ? `/dev/zram0 · zstd\nDATA   ${n(data)}\nCOMPR  ${n(packed)}` : ""}`
          : "$ ▌",
      "night",
      "Sistem izleyici · Örnek veriler",
    )
  );
}

function experiment(s) {
  const id = s.active,
    r = s.runs[id];
  switch (id) {
    case "plasma":
      return [
        select("edge", "Panel konumu", r.edge, {
          bottom: "Alt kenar",
          top: "Üst kenar",
        }) +
          `<label>Yükseklik <output>${r.height} px</output><input data-set="height" type="range" min="32" max="56" step="2" value="${r.height}"></label>` +
          toggle("float", "Yüzen panel", r.float) +
          toggle("dark", "Breeze Koyu", r.dark) +
          btn("apply", "Uygula", "cuMain"),
        session(s, files(), r),
        "KDE Plasma · " + (r.applied ? "Uygulandı" : "Önizleme"),
      ];
    case "gnome":
      return [
        btn("check", "Kaynağı ve uyumu denetle") +
          (r.checked ? `<p>✓ GNOME projesi · Uyumlu sürüm</p>` : "") +
          toggle("extension", "Applications Menu", r.enabled),
        `<div class="cuGnome"><div class="cuBar">${r.enabled ? btn("menu", "Uygulamalar ▾") : "Etkinlikler"}<span>14:32 ${icon("wifi")}</span></div><div class="cuStage">${r.open ? `<div class="cuList">${btn("files", icon("files") + "Dosyalar")}</div>` : ""}${r.files ? files() : ""}</div></div>`,
        "GNOME Shell · Eklentiler",
      ];
    case "hypr":
      return [
        (r.copy
          ? btn("restore", "Çalışan kopyaya dön")
          : btn("backup", "Ayarın kopyasını al")) +
          `<form class="cuCode"><b>hyprland.lua · Örnek bölüm</b>
        <div>hl.config({ general = {<br>
        gaps_in = <input aria-label="Pencere aralığı" inputmode="numeric" name="gap" maxlength="2"> } })<br>
        hl.bind("SUPER + <input aria-label="Super ile kullanılacak tuş" name="key" maxlength="1">", hl.dsp.exec_cmd("kitty"))</div>
        <button class="cuMain" type="submit">Kaydet ve uygula</button></form>` +
          group(btn("tryQ", "Super + Q"), btn("tryT", "Super + T")),
        `<div class="cuTiles" style="gap:${2 * r.gap}px">${files()}${r.opened ? term("ada@arch ~\n$ ▌", "night", "kitty") : editor()}</div>`,
        "Hyprland · Sanal kısayollar",
      ];
    case "display":
      return [
        group(
          ...["x11", "wayland"].map((k) =>
            btn(
              k,
              (r[k] ? "✓ " : "") + (k === "x11" ? "Xfce" : "KDE Plasma"),
              "",
              `aria-pressed="${r.session === k}"`,
            ),
          ),
        ) +
          btn("query", "echo $XDG_SESSION_TYPE", "cuMono") +
          btn("legacy", "X11 uygulamasını aç"),
        !r.session
          ? `<div class="cuGate">${icon("pc")}<b>ada · Giriş ekranı</b>Oturumlardan birini seç</div>`
          : `<div class="cuStack">${r.query ? term("$ echo $XDG_SESSION_TYPE\n" + r.session) : ""}
        ${r.legacy ? windowBox("xclock · X11", `<div class="cuClock"></div>`) : ""}
        <div class="cuRoute">${!r.legacy ? "Oturum hazır" : r.session === "x11" ? "xclock → X.Org → Ekran" : "xclock → Xwayland → KWin → Ekran"}</div></div>`,
        "Oturum seçimi · Örnek giriş",
      ];
    case "terminal":
      return [
        select("palette", "Renk şeması", r.palette, {
          night: "Gece",
          paper: "Kâğıt",
          forest: "Orman",
        }) +
          select("assign", "Konsole’u aç", r.key, {
            "": "Atanmamış",
            T: "Ctrl + Alt + T",
            K: "Ctrl + Alt + K",
            L: "Ctrl + Alt + L",
          }) +
          group(btn("tryT", "Ctrl + Alt + T"), btn("tryK", "Ctrl + Alt + K")),
        session(
          s,
          term(
            "ada@arch ~\n$ echo $SHELL\n/bin/bash\n$ ▌",
            r.palette,
            r.opened ? "Konsole · Açıldı" : "Konsole · Önizleme",
          ),
          s.runs.plasma.saved || {},
        ),
        "Konsole · Sanal kısayollar",
      ];
    case "startup":
      return [
        (r.added
          ? toggle("enable", "Kate", r.enabled)
          : btn("add", "+ Uygulama ekle · Kate")) +
          (r.added
            ? code(
                `[Desktop Entry]\nType=Application\nName=Kate\nExec=kate\nHidden=${!r.enabled}`,
              )
            : "") +
          btn("login", "Oturumu kapat ve tekrar aç", "cuMain"),
        session(
          s,
          r.running
            ? editor()
            : `<div class="cuRoute">${r.logins ? "Oturum açıldı · Kate kapalı" : "Otomatik başlayan uygulama yok"}</div>`,
          s.runs.plasma.saved || {},
        ),
        "KDE · Otomatik Başlat",
      ];
    case "kernel": {
      const { pkg, GPU, module } = kernelInfo(s);
      const gpuHelp = s.nvidia
        ? "Her iki çekirdeğe uygun NVIDIA modülü gerekli. LTS için nvidia-open-lts seçildi."
        : s.older
          ? "Örnekteki GTX 1060 için Nouveau kullanılıyor. NVIDIA’nın açık çekirdek modülü bu nesli desteklemez."
          : "Bu örnekte görüntü modülü çekirdekle geliyor. Aygıt yazılımı ve Mesa hazır.";
      return [
        `<p>${s.generic ? "Ayrı sanal UEFI bilgisayar · " : "Örnek kart · "}${GPU} · ${gpuHelp} ${s.hybrid ? "Bu ders yalnız ayrı kartı gösterir. Hibrit bilgisayarda dahili kartı da kontrol et." : ""}</p>` +
          (r.menu
            ? `<p>Açılış menüsündeki bir girişi seç.</p>`
            : (r.installed
                ? ""
                : r.prepared
                  ? group(
                      btn("install", "Y · Kur", "cuMain"),
                      btn("cancel", "n · Vazgeç"),
                    )
                  : btn("plan", "sudo pacman -Syu " + pkg, "cuMono")) +
              (r.prepared
                ? ""
                : group(
                    btn("verify", "Sürümü kontrol et"),
                    btn("restart", "Yeniden başlat"),
                  ))),
        r.menu
          ? `<div class="cuBoot"><b>systemd-boot</b>${btn("stock", "Arch Linux")}${r.installed ? btn("lts", "Arch Linux LTS") : ""}</div>`
          : term(
              r.prepared
                ? `$ sudo pacman -Syu ${pkg}\nPackages · ${pkg}\n/boot · EFI bağlı\nGiriş · Arch Linux LTS hazır\nProceed with installation? [Y/n]`
                : r.verified
                  ? `$ uname -r\n${r.lts ? "6.18.1-1-lts" : "7.3.8-arch1-1"}\n$ lspci -k -d ::03xx\n${GPU}\nKernel driver in use: ${module}`
                  : `$ pacman -Qq linux linux-lts\nlinux\n${r.installed ? "linux-lts" : "error: package 'linux-lts' was not found"}`,
              "night",
              "Terminal · Örnek sürümler",
            ),
        "Çekirdekler ve sürücüler",
      ];
    }
    case "ram":
      return [
        group(
          btn("sample", "free -h", "cuMono"),
          btn("close", "Projeyi kapat", "", r.closed ? "disabled" : ""),
        ) +
          code(
            "/etc/systemd/zram-generator.conf\n[zram0]\nzram-size = ram / 2",
          ) +
          btn(
            "compress",
            "Hazır ayarı uygula ve yeniden başlat",
            "",
            r.compressed ? "disabled" : "",
          ) +
          btn("verify", "zramctl", "cuMono"),
        `<div class="cuStack">${measurement(s)}</div>`,
        "Bellek · Sıkıştırma deneyi",
      ];
  }
}

export function mountCustom(
  root,
  { state: s, save, exit, complete, machine, answers },
) {
  if (!s.runs || !order.includes(s.active))
    Object.assign(s, customStart(machine, answers));
  else Object.assign(s, equipment(machine, answers));
  const host = document.createElement("section");
  host.className = "cuLab";
  root.replaceChildren(host);
  const background = document.createElement("canvas");
  const wall = document.querySelector("#wall");
  background.width = wall.width;
  background.height = wall.height;
  background.setAttribute("aria-hidden", "true");
  background.getContext("2d").drawImage(wall, 0, 0);

  function draw(focus) {
    const id = s.active;
    const r = s.runs[id];
    const [controls, scene, caption] = experiment(s);
    const [name, title, goal, why, proof, source] = lessons[id];
    const done = reached(id, r);
    const feedback =
      done &&
      focus &&
      ["tryQ", "tryK", "tryT", "assign", "edit", "sample"].includes(focus) &&
      s.note
        ? s.note
        : done
          ? "✓ " + proof
          : s.note || "Değişiklikler yalnızca bu sanal oturumda uygulanır.";
    const next = order.find((k) => !s.passed[k]);
    const opened = focus && host.querySelector("details[open]");
    host.innerHTML = `<div class="cuHead">${btn("exit", "← Derse dön")}<b>Kişiselleştirme</b><span>${order.filter((k) => s.passed[k]).length} / 8 deney</span></div>
    <nav class="cuTabs" aria-label="Deney seç">${order.map((k) => btn(k, (s.passed[k] ? "✓ " : "") + lessons[k][0], "", `aria-pressed="${k === id}"`)).join("")}</nav>
    <div class="cuBody"><div>
      <h1 tabindex="-1">${title}</h1><p>${goal}</p>
      <details ${opened ? "open" : ""}><summary>Nasıl çalışır?</summary>
        <p>${why}</p><a href="${source.startsWith("https") ? source : wiki + source}" target="_blank" rel="noopener">${id === "startup" ? "Autostart standardı" : "ArchWiki · " + name} ↗</a>
      </details>
      <div class="cuControls">${controls}</div>
    </div><div class="cuSide">
      <div class="cuFrame"><strong>${caption}</strong><div class="cuScreen cuS-${id}">${scene}</div></div>
      <div class="cuFeedback ${done ? "cuSuccess" : ""}" role="status">${feedback}</div>
      ${done ? (next ? btn(next, "Sıradaki deney · " + lessons[next][0] + " →", "cuMain") : btn("exit", "Tüm deneyler tamam · Dön", "cuMain")) : ""}
    </div></div>
    <div class="cuFoot">${btn("undo", "↶ Geri al", "", s.history.some((h) => h.id === id) ? "" : "disabled")}<span>Örnek ayarlar · Bu tarayıcıda kaydedilir</span>${btn("reset", "Deneyi sıfırla")}</div>`;
    host.querySelector(".cuScreen").prepend(background);
    if (id === "hypr") {
      host.querySelector("[name=gap]").value = s.editing?.gap ?? r.gap;
      host.querySelector("[name=key]").value = s.editing?.key ?? r.key;
    }
    const target =
      focus === "edit"
        ? host.querySelector(".cuCode button")
        : focus &&
          host.querySelector(`[data-cus="${focus}"], [data-set="${focus}"]`);
    (target || host.querySelector("h1")).focus({ preventScroll: true });
  }
  function take(key, data) {
    if (key === "exit") return exit();
    const changed = order.includes(key);
    const earned = customAct(s, key, data);
    draw(changed ? "" : key);
    save();
    if (earned) complete("custom");
    if (changed) host.scrollIntoView({ block: "start" });
    else if (innerWidth < 791)
      host.querySelector(".cuFeedback").scrollIntoView({ block: "nearest" });
  }
  host.addEventListener("click", (e) => {
    const control = e.target.closest("[data-cus]");
    if (control) take(control.dataset.cus);
  });
  host.addEventListener("change", (e) => {
    if (e.target.dataset.set) take(e.target.dataset.set, e.target.value);
  });
  host.addEventListener("input", (e) => {
    if (e.target.closest(".cuCode")) {
      const form = e.target.form;
      s.editing = {
        gap: form.elements.gap.value,
        key: form.elements.key.value,
      };
      save();
    }
    if (e.target.dataset.set === "height") {
      host.querySelector("output").textContent = e.target.value + " px";
      host.querySelector(".cuBar").style.minHeight = e.target.value + "px";
    }
  });
  host.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    take("edit", {
      gap: data.get("gap").trim(),
      key: data.get("key").trim().toUpperCase(),
    });
  });
  draw();
}
