export const fresh = () => ({
  draft: "",
  files: { "Belgeler/oku.txt": "Arch Linux bir Linux dağıtımıdır." },
  dirs: ["Belgeler"],
  read: false,
  restarted: false,
  layer: false,
  profile: false,
  cpu: "",
  gpu: "Bilmiyorum",
  ram: "Bilmiyorum",
  installed: false,
  booted: false,
  online: true,
  connected: false,
  desktop: "Plasma",
  chosen: false,
  cwd: "",
  pending: null,
  packages: ["base", "linux", "pacman"],
  updated: false,
  checked: false,
  located: false,
  seen: false,
  review: false,
  step: 0,
  history: [],
  practice: false,
});
export function save(s, v) {
  if (!v.trim()) return false;
  s.files["notum.txt"] = s.draft = v;
  return true;
}
export function install(s, disk) {
  if (disk !== "nvme0n1" || !s.cpu || s.installed) return false;
  s.installed = true;
  return true;
}
export function boot(s) {
  const saved = s.files["notum.txt"] ?? "";
  if (saved && s.draft !== saved) s.restarted = true;
  s.draft = saved;
  s.pending = null;
  s.cwd = "";
  if (s.installed && !s.booted) {
    s.booted = true;
    s.online = false;
    s.updated = s.checked = s.connected = s.chosen = s.review = false;
    s.packages = [
      "base",
      "linux",
      "linux-firmware",
      "pacman",
      "networkmanager",
      "sudo",
    ];
  }
}
export const lessons = [
  [
    "İlk dosyanı kaydet",
    "Bilgisayar kapanınca notun kaybolur mu? Denemek için kısa bir not yaz ve kaydet.",
    "Not Defteri’ni aç",
    "note",
    (s) => !!s.files["notum.txt"],
    "Yazdığın metin önce geçici bellekte (RAM) tutulur. Kaydet dediğinde bir kopyası diske yazılır.",
  ],
  [
    "Kapatınca ne kalır?",
    "Notuna bir satır daha ekle, bu kez kaydetme. Sanal bilgisayarı yeniden başlat ve Dosyalar’dan notum.txt dosyasını aç.",
    "Notu düzenle",
    "note",
    (s) => s.read && s.restarted,
    "Diskte son kaydettiğin sürüm kaldı. Yeniden başlatınca geçici bellekteki son değişiklik kayboldu.",
  ],
  [
    "Arada kim var?",
    "Not Defteri dosyayı diske nasıl yazıyor? Sistemin katmanlarını incele ve donanımla konuşan temel parçayı bul.",
    "Katmanları incele",
    "layers",
    (s) => s.layer,
    "Linux bir çekirdektir. Arch Linux bu çekirdeği, sistem araçlarını ve paket yöneticisini birlikte sunan bir dağıtımdır.",
  ],
  [
    "Bilgisayarını tanı",
    "Kendi bilgilerini biliyorsan seç. Emin değilsen örnek bir bilgisayarla başlayabilirsin.",
    "Donanımı seç",
    "pc",
    (s) => s.profile,
    "İşlemci mimarisi hangi kurulum kalıbını kullanabileceğini belirler. Ekran kartı ise görüntü sürücüsü seçiminde önemlidir.",
  ],
  [
    "Arch’ı nereye kuralım?",
    "USB’den açılmış örnek bir bilgisayardasın. Kişisel dosyaları koruyarak boş diske bir kurulum planla.",
    "Kurulumu aç",
    "install",
    (s) => s.installed,
    "EFI bölümü açılış dosyalarına ayrıldı. Kök bölümünde sistemin dosyaları var. Şimdi yeni sistemden açılmayı dene.",
  ],
  [
    "İlk açılış",
    "Sanal USB’yi çıkarıp yeni diskten başlat. Rehber ve çalışma klasörün iki ortamda da seninle kalır.",
    "Açılış menüsü",
    "power",
    (s) => s.booted,
    "Yeni diskteki sistem açıldı. USB’de çalışan ağ bağlantısının ayarları yeni sisteme otomatik taşınmadı.",
  ],
  [
    "Ağa bağlan",
    "Ağ yöneticisi kurulu ama bağlantın henüz yok. Örnek ağı seç ve bağlantıyı denetle.",
    "Ağ ayarlarını aç",
    "wifi",
    (s) => s.connected,
    "Ağ yöneticisi bağlantıyı kurdu. Şimdi paket deposundan yazılım alabilirsin.",
  ],
  [
    "Masaüstünü seç",
    "Aynı sistemi farklı şekillerde kullanabilirsin. Üç masaüstü düzenini karşılaştır ve birini uygula.",
    "Düzenleri karşılaştır",
    "settings",
    (s) => s.chosen,
    "Panel ve uygulama menüsü yer değiştirse de dosyaların ve Linux çekirdeğin aynı kaldı.",
  ],
  [
    "Terminalde yolunu bul",
    "Terminal, komut yazarak sistemle konuştuğun penceredir. pwd ile nerede olduğunu öğren, ls ile içeriği listele, cat notum.txt ile notunu oku.",
    "Terminali aç",
    "term",
    (s) => s.located && s.seen && s.files["notum.txt"] && s.printed,
    "/home/ada, ada kullanıcısının ev klasörüdür. ~ bu klasörün kısa yazımıdır. Terminal ve Dosyalar aynı diski gösterir.",
  ],
  [
    "Sistemi güncelle",
    "Arch, yeni paketleri çıktıkça sunar. Önce bakım kontrolünü yap. Ardından terminalde sudo pacman -Syu çalıştır ve işlem özetini onayla.",
    "Bakım kontrolü",
    "care",
    (s) => s.updated && s.review,
    "sudo yetki ister. pacman paketleri yönetir. -Syu depo listelerini yeniler ve sistemin tamamını yükseltir. Kısmi yükseltme desteklenmez.",
  ],
  [
    "Bir program kur",
    "Paket, bir programın kurulum dosyalarını içerir. tree, klasörlerini ağaç gibi gösterir. pacman -Ss tree ile ara. sudo pacman -S tree ile kur ve pacman -Q tree ile doğrula.",
    "Terminali aç",
    "term",
    (s) => s.checked && s.packages.includes("tree") && s.searched,
    "Arama depoyu, -Q ise kurulu paketleri sorgular. Terminalde tree yazarak klasör ağacını görebilirsin.",
  ],
  [
    "Şimdi sıra sende",
    "Terminalde Projeler adlı klasör oluştur. notum.txt dosyanı içine kopyala ve kopyayı terminalde oku.",
    "Pratiğe başla",
    "term",
    (s) => s.practice,
    "Klasör oluşturdun, dosyanı kopyaladın ve içeriğini doğruladın. Serbest çalışmada başka bir klasörle tekrar deneyebilirsin.",
  ],
].map(([name, task, action, app, done, why]) => ({
  name,
  task,
  action,
  app,
  done,
  why,
}));
const home = "/home/ada";
const path = (s, name = ".") => {
  let full = name.replace(/^~(?=\/|$)/, home);
  if (!full.startsWith("/")) full = home + "/" + s.cwd + "/" + full;
  const parts = [];
  for (const p of full.split("/"))
    if (p === "..") parts.pop();
    else if (p && p !== ".") parts.push(p);
  return "/" + parts.join("/");
};
export const commands = [
  "pwd",
  "ls",
  "cat notum.txt",
  "whoami",
  "uname -s",
  "cat /etc/os-release",
  "lsblk",
  "ip link",
  "cd Belgeler",
  "cd ~",
  "mkdir Deneme",
  "cp notum.txt Deneme/",
  "sudo pacman -Syu",
  "pacman -Ss tree",
  "sudo pacman -S tree",
  "pacman -Q tree",
  "tree",
  "sudo pacman -R tree",
];
export function run(s, input) {
  const cmd = input.trim().replace(/\s+/g, " ");
  if (s.pending) {
    const op = s.pending;
    if (!/^(y|n|yes|no|)$/i.test(cmd)) return "Onay için y, iptal için n yaz.";
    s.pending = null;
    if (/^n/i.test(cmd)) return "İptal edildi.";
    if (op !== "remove" && !s.online)
      return "Bağlantı kesildi. Ağ menüsünden yeniden bağlan.";
    if (op === "update") {
      s.updated = true;
      return "Full system upgrade complete. Tüm paketler güncel.";
    }
    if (op === "remove") {
      s.packages = s.packages.filter((p) => p !== "tree");
      s.checked = false;
      return "removing tree";
    }
    if (!s.packages.includes("tree")) s.packages.push("tree");
    return "installing tree … tamamlandı";
  }
  const [c, a, b, ...extra] = cmd.split(" ");
  const file = path(s, a),
    local = file.slice(home.length + 1);
  const paths = [...s.dirs, ...Object.keys(s.files)];
  const exists = (f) =>
    f === home ||
    (f.startsWith(home + "/") && s.dirs.includes(f.slice(home.length + 1)));
  if (cmd === "help") return commands.join("  •  ");
  if (cmd === "pwd") {
    if (!s.cwd) s.located = true;
    return path(s);
  }
  if (cmd === "whoami") return "ada";
  if (cmd === "uname -s" || cmd === "uname") return "Linux";
  if (cmd === "cat /etc/os-release") return 'NAME="Arch Linux"\nID=arch';
  if (cmd === "lsblk")
    return (
      "sda  512G  Kişisel disk\nnvme0n1  128G  " +
      (s.installed ? "EFI + kök" : "boş") +
      (s.booted ? "" : "\nsdb  8G  USB")
    );
  if (cmd === "ip link") return "lo: UP\nwlan0: " + (s.online ? "UP" : "DOWN");
  if (c === "cd" && !b) {
    if (!a || exists(file)) {
      s.cwd = a ? local : "";
      return "";
    }
    return "cd: Klasör bulunamadı. cd ~ ile evine dön.";
  }
  if (c === "ls" && !b) {
    if (!exists(file)) return "Klasör bulunamadı.";
    if (!local) s.seen = true;
    return paths
      .filter((p) => path({ ...s, cwd: "" }, p + "/..") === file)
      .map((p) => p.split("/").pop())
      .join("  ");
  }
  if (c === "cat" && a && !b && file.startsWith(home + "/")) {
    if (!Object.hasOwn(s.files, local))
      return "Dosya bulunamadı. ls ile adını kontrol et.";
    if (local === "notum.txt") s.printed = true;
    if (
      local === "Projeler/notum.txt" &&
      s.copied &&
      s.files[local] === s.files["notum.txt"]
    )
      s.practice = true;
    return s.files[local];
  }
  if (c === "mkdir" && a && !b && /^[\p{L}\d_-]{1,32}$/u.test(a)) {
    if (paths.includes(local)) return "Bu ad zaten var.";
    s.dirs.push(local);
    return "";
  }
  if (
    c === "cp" &&
    a &&
    b &&
    !extra.length &&
    file.startsWith(home + "/") &&
    Object.hasOwn(s.files, local) &&
    exists(path(s, b))
  ) {
    const dest = path(s, b + "/" + local.split("/").pop()).slice(
      home.length + 1,
    );
    if (s.dirs.includes(dest)) return "Bu adda bir klasör var.";
    s.files[dest] = s.files[local];
    if (dest === "Projeler/notum.txt") s.copied = true;
    return "";
  }
  if (cmd === "tree")
    return s.packages.includes("tree")
      ? ".\n" +
          paths
            .filter((p) => !s.cwd || p.startsWith(s.cwd + "/"))
            .map((p) => "├─ " + (s.cwd ? p.slice(s.cwd.length + 1) : p))
            .join("\n")
      : "tree kurulu değil.";
  if (cmd === "pacman -Ss tree") {
    s.searched = true;
    return "extra/tree 2.2.1-1\n    Klasör ağacını gösterir.";
  }
  if (cmd === "pacman -Q") return s.packages.join("\n");
  if (cmd === "pacman -Q tree") {
    if (!s.packages.includes("tree"))
      return "error: package tree was not found";
    s.checked = true;
    return "tree 2.2.1-1";
  }
  if (/^(sudo )?pacman -Sy( |$)/.test(cmd))
    return "Kısmi yükseltme riski. Tam güncelleme için sudo pacman -Syu kullan.";
  if (/^pacman -[SR]/.test(cmd))
    return "error: root yetkisi gerekli. Yönetici işi için sudo kullan.";
  const op = new Map([
    ["sudo pacman -Syu", "update"],
    ["sudo pacman -S tree", "install"],
    ["sudo pacman -R tree", "remove"],
  ]).get(cmd);
  if (op) {
    if (op === "remove" && !s.packages.includes("tree"))
      return "tree kurulu değil.";
    if (!s.online && op !== "remove")
      return "Ağ bağlantısı yok. Ağ menüsünden bağlan.";
    if (op === "update" && s.updated) return "Sistem zaten güncel.";
    s.pending = op;
    return (
      {
        update: "Tam yükseltme • linux, pacman",
        install: "Kurulacak paket • tree",
        remove: "Kaldırılacak paket • tree",
      }[op] + "\nDevam edilsin mi? [Y/n]"
    );
  }
  return "Bu komut veya seçenek simülasyonda yok. help ile örnekleri gör.";
}
