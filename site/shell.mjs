import { profileParts } from "./machine.mjs";
// A deliberately small interpreter. No user text is evaluated or sent to a host shell.
const home = "/home/ada";
const note = "notum.txt";
const systemFiles = {
  "/etc/os-release": 'NAME="Arch Linux"\nID=arch\nPRETTY_NAME="Arch Linux"',
  "/etc/hostname": "arch",
  "/sys/firmware/efi/fw_platform_size": "64",
  "/etc/fstab":
    "# Örnek bağlama tablosu\n/dev/nvme0n1p2 / ext4 defaults 0 1\n/dev/nvme0n1p1 /boot vfat defaults 0 2",
};
const systemDirs = [
  "/",
  "/boot",
  "/dev",
  "/etc",
  "/home",
  home,
  "/mnt",
  "/opt",
  "/proc",
  "/root",
  "/run",
  "/srv",
  "/sys",
  "/sys/firmware",
  "/sys/firmware/efi",
  "/tmp",
  "/usr",
  "/usr/bin",
  "/usr/lib",
  "/usr/share",
  "/var",
  "/var/log",
];
const unsupported =
  "Bu kullanım henüz provada yok. help ile örnekleri gör. Gerçek Linux daha fazla seçenek destekler.";
const protectedPath =
  "Permission denied · Bu provada yalnızca kendi ev klasörüne yazabilirsin. cd ~ ile oraya dön.";
const badPath =
  "Bu provada kısa dosya adları kullan. Boşluklu adları tırnak içine al.";
const missingDir =
  "No such file or directory · Klasör bulunamadı. pwd ile konumuna, ls ile adlara bak.";
const inHome = (p) => p.startsWith(home + "/");
const local = (p) =>
  p === home ? "" : inHome(p) ? p.slice(home.length + 1) : p;
const parent = (p) => p.slice(0, p.lastIndexOf("/")) || "/";
const base = (p) => p.split("/").pop() || "/";
const cwd = (s) =>
  s.cwd.startsWith("/") ? s.cwd : s.cwd ? home + "/" + s.cwd : home;
export const promptPath = (s) => (s.cwd ? base(s.cwd) : "~");
export function resolve(s, p = ".") {
  const path =
    p === "~"
      ? home
      : p.startsWith("~/")
        ? home + p.slice(1)
        : p.startsWith("/")
          ? p
          : cwd(s) + "/" + p;
  const parts = [];
  for (const name of path.split("/")) {
    if (name === "..") parts.pop();
    else if (name && name !== ".") parts.push(name);
  }
  return "/" + parts.join("/");
}
const isDir = (s, p) =>
  systemDirs.includes(p) || (inHome(p) && s.dirs.includes(local(p)));
const isFile = (s, p) =>
  Object.hasOwn(systemFiles, p) ||
  (inHome(p) && Object.hasOwn(s.files, local(p)));
const mode = (s, k) => (Object.hasOwn(s.modes ?? {}, k) ? s.modes[k] : 0o644);
export const canRead = (s, k) => Boolean(mode(s, k) & 0o400);
export const canWrite = (s, k) => Boolean(mode(s, k) & 0o200);
function validate(p) {
  if (!inHome(p)) return protectedPath;
  if (
    p.length > 320 ||
    local(p)
      .split("/")
      .some(
        (n) => n === "__proto__" || !/^[-\p{L}\p{M}\d_ .()+]{1,80}$/u.test(n),
      )
  )
    return badPath;
  return "";
}
function writable(s, p) {
  return (
    validate(p) ||
    (!isDir(s, parent(p))
      ? missingDir
      : isDir(s, p)
        ? "Is a directory · Bir dosya adı seç."
        : !canWrite(s, local(p))
          ? "Permission denied · Yazma iznin yok. ls -l ile izinleri kontrol et."
          : "")
  );
}
function readable(s, p) {
  if (isDir(s, p))
    return "Is a directory · Bu bir klasör. İçindekileri ls ile görebilirsin.";
  if (ownedPrograms(s).some(([path]) => path === p))
    return "Bu bir çalıştırılabilir program. Metin dosyası seç.";
  if (!isFile(s, p))
    return local(p) === note
      ? "No such file or directory · Önce 3. derste bir not yazıp kaydet."
      : "No such file or directory · Dosya bulunamadı. ls ile adını kontrol et.";
  if (inHome(p) && !canRead(s, local(p)))
    return "Permission denied · Okuma iznin yok. ls -l ile izinleri kontrol et.";
  return "";
}
function contents(s, p) {
  return (
    systemFiles[p] ??
    (Object.hasOwn(s.files, local(p)) ? s.files[local(p)] : undefined)
  );
}
function put(s, p, value) {
  const k = local(p);
  s.files[k] = value;
  if (k === note) s.draft = value;
}
export function writeEditor(s, text = s.editor?.text) {
  if (!s.editor || typeof text !== "string")
    return "Önce nano ile bir dosya aç.";
  const p = resolve(s, home + "/" + s.editor.path);
  const error = writable(s, p);
  if (error) return error;
  if (text.length > 1500)
    return "Bu alıştırmada en çok 1500 karakter kaydedebilirsin.";
  put(s, p, text);
  s.editor.text = text;
  return "Kaydedildi · " + p;
}
function children(s, p) {
  return [
    ...systemDirs,
    ...Object.keys(systemFiles),
    ...ownedPrograms(s).map(([path]) => path),
    ...s.dirs.map((k) => home + "/" + k),
    ...Object.keys(s.files).map((k) => home + "/" + k),
  ]
    .filter((k) => k !== "/" && parent(k) === p)
    .sort();
}
function formatMode(m) {
  return [..."rwxrwxrwx"]
    .map((ch, i) => (m & (1 << (8 - i)) ? ch : "-"))
    .join("");
}
function ls(s, args) {
  const options = args.filter((v) => v.startsWith("-")).join("");
  const names = args.filter((v) => !v.startsWith("-"));
  if (/[^aAlh1-]/.test(options) || names.length > 1) return unsupported;
  const p = resolve(s, names[0]),
    dir = isDir(s, p);
  if (p === "/root")
    return "Permission denied · Bu klasör yöneticiye ait. Evine dönmek için cd ~ yaz.";
  if (!dir && !isFile(s, p) && !ownedPrograms(s).some(([path]) => path === p))
    return missingDir;
  if (p === home) s.seen = true;
  const list = dir
    ? children(s, p)
        .filter((x) => /[aA]/.test(options) || !base(x).startsWith("."))
        .map((x) => [x, base(x)])
    : [[p, names[0]]];
  if (dir && options.includes("a")) list.unshift([p, "."], [parent(p), ".."]);
  return list
    .map(([x, label]) => {
      if (!options.includes("l")) return label;
      const owner = inHome(x) || x === home ? "ada" : "root";
      const d = isDir(s, x);
      const rights = d
        ? x === "/root"
          ? 0o700
          : 0o755
        : x.startsWith("/usr/bin/")
          ? 0o755
          : mode(s, local(x));
      const bytes = d
        ? 4096
        : x.startsWith("/usr/bin/")
          ? "…"
          : new TextEncoder().encode(contents(s, x)).length;
      const size =
        options.includes("h") && bytes >= 1024
          ? (bytes / 1024).toFixed(1) + "K"
          : bytes;
      return (
        (d ? "d" : "-") +
        formatMode(rights) +
        "  " +
        owner +
        "  " +
        owner +
        "  " +
        size +
        "  " +
        label
      );
    })
    .join(/[l1]/.test(options) ? "\n" : "  ");
}
function mkdir(s, args) {
  const recursive = args[0] === "-p";
  if (args.length !== (recursive ? 2 : 1) || args.at(-1).startsWith("-"))
    return "Örnek kullanım · mkdir Projeler";
  const p = resolve(s, args.at(-1));
  const issue = validate(p);
  if (issue) return issue;
  if (isDir(s, p))
    return recursive ? "" : "File exists · Bu ad zaten var. ls ile kontrol et.";
  if (!recursive && !isDir(s, parent(p))) return missingDir;
  const plan = [];
  for (let x = p; x !== home; x = parent(x)) {
    if (isFile(s, x)) return "File exists · Aynı adda bir dosya var.";
    if (!isDir(s, x)) plan.unshift(local(x));
  }
  s.dirs.push(...plan);
  return "";
}
function chmod(s, bits, name) {
  const p = resolve(s, name);
  const k = local(p);
  if (!inHome(p)) return protectedPath;
  if (!isFile(s, p))
    return "Bu provada izinleri kendi dosyaların üzerinde değiştirebilirsin. ls -l ile listele.";
  let n = mode(s, k);
  if (/^[0-7]{3}$/.test(bits)) n = parseInt(bits, 8);
  else {
    const m = /^([ugoa])([+-])([rwx]+)$/.exec(bits);
    if (!m)
      return "Örnek · chmod u+r notum.txt ile sahibi için okuma iznini açarsın.";
    const add =
      (m[3].includes("r") ? 4 : 0) +
      (m[3].includes("w") ? 2 : 0) +
      (m[3].includes("x") ? 1 : 0);
    const mask = add * { u: 64, g: 8, o: 1, a: 73 }[m[1]];
    n = m[2] === "+" ? n | mask : n & ~mask;
  }
  (s.modes ??= {})[k] = n;
  return "";
}
// Only literal, regular home files can be renamed or removed. The course note
// remains writable through its editor and cannot be removed by these exercises.
function changeFile(s, cmd, args) {
  const [source, target] = args;
  if (
    args.length !== (cmd === "rm" ? 1 : 2) ||
    args.some((a) => !a || a.startsWith("-") || /[*?\[\]]/.test(a)) ||
    args.some((a) => a.split("/").includes("..")) ||
    source.endsWith("/.") ||
    source.endsWith("/")
  )
    return cmd === "rm"
      ? "Tek dosya adı yaz. Bu provada seçenekler, .. ve toplu silme kapalı."
      : "Tek dosya ve bir hedef belirt. Örnek · mv deneme.txt Belgeler/";
  const p = resolve(s, source);
  const key = local(p);
  if (validate(p)) return protectedPath;
  if (key === note)
    return "Bu provada ders notun korunuyor. Önce cp notum.txt deneme.txt ile bir kopya oluştur.";
  if (!isFile(s, p))
    return isDir(s, p)
      ? "Bu alıştırma yalnızca dosyalarda çalışır."
      : "Dosya bulunamadı. ls ile adını kontrol et.";
  if (cmd === "rm") {
    s.pending = { kind: "unlink", name: key };
    return (
      "Sanal dosya silinecek · " +
      p +
      "\nGerçekte rm sormadan silebilir. Bu provada silmek için y, vazgeçmek için Enter. [y/N]"
    );
  }
  let dest = resolve(s, target);
  if (isDir(s, dest)) dest = resolve(s, dest + "/" + base(p));
  else if (target.endsWith("/")) return missingDir;
  if (validate(dest)) return protectedPath;
  if (!isDir(s, parent(dest))) return missingDir;
  if (isFile(s, dest) || isDir(s, dest))
    return "Hedef zaten var. Bu provada mv ile üzerine yazılmaz. Yeni bir ad seç.";
  const next = local(dest);
  s.files[next] = s.files[key];
  if (Object.hasOwn(s.modes ?? {}, key)) s.modes[next] = s.modes[key];
  dropFile(s, key);
  return "";
}
function dropFile(s, key) {
  delete s.files[key];
  if (s.modes) delete s.modes[key];
  if (key === "Projeler/notum.txt") s.copied = false;
}
function confirmUnlink(s, answer) {
  if (!/^(y|n|yes|no|)$/i.test(answer))
    return "Silmek için y, iptal için n yaz.";
  const key = s.pending.name;
  s.pending = null;
  if (!/^y/i.test(answer)) return "Silme iptal edildi.";
  const target = home + "/" + key;
  if (
    key === note ||
    validate(target) ||
    resolve(s, target) !== target ||
    !isFile(s, target)
  )
    return "Dosya silinmedi.";
  dropFile(s, key);
  return "Sanal dosya silindi · " + target;
}
function files(s, cmd, args) {
  const [a, b] = args;
  const p = resolve(s, a);
  switch (cmd) {
    case "mv":
    case "rm":
      return changeFile(s, cmd, args);
    case "less": {
      if (args.length !== 1) return "Örnek · less Belgeler/oku.txt";
      const issue = readable(s, p);
      if (issue) return issue;
      s.pager = { path: p, text: contents(s, p) };
      return "Salt okunur görünüm. Çıkmak için q.";
    }
    case "pwd":
      if (args.length) break;
      if (p === home) s.located = true;
      return p;
    case "cd":
      if (args.length > 1)
        return 'Boşluklu klasör adını tırnak içine al. Örnek · cd "Ders Notları"';
      if (p === "/root") return "Permission denied · Bu klasör yöneticiye ait.";
      if (!isDir(s, p))
        return isFile(s, p)
          ? "Not a directory · Bu bir dosya. cd ile yalnızca klasör açılır."
          : missingDir;
      s.cwd = a ? local(p) : "";
      return "";
    case "ls":
      return ls(s, args);
    case "mkdir":
      return mkdir(s, args);
    case "chmod":
      if (args.length === 2) return chmod(s, a, b);
      break;
    case "cat": {
      if (args.length !== 1) break;
      const issue = readable(s, p);
      if (issue) return issue;
      if (local(p) === note && s.files[note]?.trim()) s.printed = true;
      if (
        local(p) === "Projeler/notum.txt" &&
        s.copied &&
        s.files[note]?.trim() &&
        contents(s, p) === s.files[note]
      )
        s.practice = true;
      return contents(s, p);
    }
    case "cp": {
      if (args.length !== 2) break;
      const issue = readable(s, p);
      if (issue) return issue;
      let dest = resolve(s, b);
      if (isDir(s, dest)) dest = resolve(s, dest + "/" + base(p));
      else if (b.endsWith("/")) return missingDir;
      if (dest === p)
        return "Kaynak ve hedef aynı dosya. Farklı bir hedef seç.";
      const destinationError = writable(s, dest);
      if (destinationError) return destinationError;
      put(s, dest, contents(s, p));
      if (local(dest) === "Projeler/notum.txt") s.copied = local(p) === note;
      return "";
    }
    case "nano":
    case "touch": {
      if (args.length !== 1)
        return (
          cmd +
          " komutunun sonuna dosya adını yaz. Örnek · " +
          cmd +
          " notum.txt"
        );
      if (cmd === "nano" && !s.packages.includes(cmd))
        return "nano kurulu değil. Önce pacman -Ss nano ile ara, ardından sudo pacman -S nano ile kur.";
      const issue = writable(s, p);
      if (issue) return issue;
      if (cmd === "touch") {
        if (!isFile(s, p)) put(s, p, "");
        return "";
      }
      const readError = isFile(s, p) && readable(s, p);
      if (readError) return readError;
      s.editor = { path: local(p), text: contents(s, p) ?? "" };
      return "";
    }
    case "tree": {
      if (!s.packages.includes(cmd))
        return "tree kurulu değil. sudo pacman -S tree ile kurabilirsin.";
      if (args.length > 1 || !isDir(s, p)) return missingDir;
      const lines = [a || "."];
      function visit(dir, indent) {
        const items = children(s, dir).filter((x) => !base(x).startsWith("."));
        items.forEach((x, i) => {
          const last = i === items.length - 1;
          lines.push(indent + (last ? "└── " : "├── ") + base(x));
          if (isDir(s, x) && x !== "/root")
            visit(x, indent + (last ? "    " : "│   "));
        });
      }
      visit(p, "");
      return lines.join("\n");
    }
  }
  return unsupported;
}

// Teaching snapshot, archlinux.org/packages, 14 Dec 2026. Not an online mirror.
// Small, explicit training set. No arbitrary packages can be installed or removed.
const catalog = {
  base: ["core", "3-3", "Temel sistem araçlarını birlikte kuran paket"],
  linux: ["core", "7.3.8.arch1-1", "Linux çekirdeği"],
  pacman: ["core", "7.1.0.r9.g54d9411-4", "Arch Linux paket yöneticisi"],
  "linux-firmware": [
    "core",
    "20261124-1",
    "Donanımların kullandığı aygıt yazılımları",
  ],
  networkmanager: ["extra", "1.58.1-3", "Ağ bağlantılarını yöneten hizmet"],
  sudo: ["core", "1.9.17.p2-7", "Yetkili işlemler için izin isteyen araç"],
  pipewire: ["extra", "1:1.6.12-1", "Ses ve görüntü akışlarını yöneten hizmet"],
  "plasma-meta": [
    "extra",
    "6.8-1",
    "KDE Plasma bileşenlerini birlikte kuran paket",
  ],
  "plasma-desktop": ["extra", "6.8.4-1", "KDE Plasma masaüstü bileşenleri"],
  "gnome-shell": ["extra", "1:51.2-1", "GNOME masaüstü kabuğu"],
  "xfce4-panel": ["extra", "4.20.8-1", "Xfce uygulama paneli"],
  pciutils: [
    "core",
    "3.15.0-1",
    "PCI aygıtlarını gösteren lspci ve diğer araçlar",
  ],
  mesa: ["extra", "1:26.3.1-3", "Açık kaynaklı grafik bileşenleri"],
  "nvidia-open": [
    "extra",
    "620.85.02-3",
    "NVIDIA’nın Linux için açık çekirdek modülleri",
  ],
  "nvidia-utils": [
    "extra",
    "620.85.02-1",
    "NVIDIA sürücüsünün kullanıcı alanı bileşenleri",
  ],
  zip: ["extra", "3.0-14", "ZIP arşivi oluşturma aracı"],
  nano: ["core", "9.3-1", "Terminalde metin düzenleyici"],
  tree: ["extra", "2.3.2-1", "Dosya ve klasörleri ağaç biçiminde gösterir"],
  firefox: ["extra", "162.0-1", "Mozilla web tarayıcısı"],
};
const editablePackages = ["tree", "nano", "firefox"];
const trainingOnly =
  "Bu paket küçük örnek depoda yok. Gerçek depoda bulunabilir. tree, nano veya firefox ile dene.";
const localVersion = (s, k) =>
  !s.updated && k === "linux" ? "7.3.7.arch1-1" : catalog[k][1];
const version = (s, k) => k + " " + localVersion(s, k);
const unknown =
  "Bu provada paket adını tek tek yaz. Örnek · pacman -Ss firefox";
// Representative paths only, not an exhaustive archive manifest.
const programs = {
  pciutils: ["lspci"],
  "nvidia-utils": ["nvidia-smi"],
  zip: ["zip"],
  tree: ["tree"],
  firefox: ["firefox"],
  nano: ["nano", "rnano"],
  pacman: ["pacman", "pacman-key", "pacman-conf"],
  sudo: ["sudo", "visudo"],
  networkmanager: ["NetworkManager", "nmcli", "nmtui"],
  pipewire: ["pipewire", "pw-cli"],
  "gnome-shell": ["gnome-shell"],
  "xfce4-panel": ["xfce4-panel"],
};
function ownedPrograms(s) {
  return s.packages.flatMap((pkg) =>
    Object.hasOwn(programs, pkg)
      ? programs[pkg].map((name) => ["/usr/bin/" + name, pkg])
      : [],
  );
}
function query(s, op, k) {
  if (op === "-Qo") {
    if (!k) return "Örnek · pacman -Qo /usr/bin/pacman";
    const path = k.includes("/") ? resolve(s, k) : "/usr/bin/" + k;
    const owner = ownedPrograms(s).find(([p]) => path === p)?.[1];
    return owner
      ? path + " is owned by " + version(s, owner)
      : "error: No package owns " +
          k +
          " · Alıştırmadaki paket kayıtlarında eşleşme yok.";
  }
  if (op === "-Ql") {
    if (k && !s.packages.includes(k))
      return "error: package " + k + " was not found";
    const rows = ownedPrograms(s)
      .filter(([, pkg]) => !k || pkg === k)
      .map(([p, pkg]) => pkg + " " + p);
    return rows.length
      ? rows.join("\n") + "\nÖrnek dosya listesi kısaltıldı."
      : "Bu paketin dosya listesi provada yok.";
  }

  const localDB = op.startsWith("-Q");
  const index = localDB
    ? s.packages.filter((x) => Object.hasOwn(catalog, x))
    : Object.keys(catalog);
  const list = (name) => (op === "-Qq" ? name : version(s, name));
  if (["-Q", "-Qq"].includes(op) && !k)
    return [...index].sort().map(list).join("\n");
  if (!k) return unknown;
  if (op === "-Qs" || op === "-Ss") {
    const matches = index.filter((name) =>
      (name + " " + catalog[name][2]).toLowerCase().includes(k.toLowerCase()),
    );
    if (!matches.length)
      return localDB
        ? "Eşleşen kurulu paket yok. Depoda aramak için pacman -Ss kullan."
        : trainingOnly;
    if (!localDB && matches.includes("tree")) s.searched = true;
    return matches
      .map((n) => {
        const [repo, v, description] = catalog[n];
        return (
          (localDB ? "local" : repo) +
          "/" +
          n +
          " " +
          (localDB ? localVersion(s, n) : v) +
          (!localDB && s.packages.includes(n) ? " [installed]" : "") +
          "\n    " +
          description
        );
      })
      .join("\n");
  }
  if (!index.includes(k))
    return localDB
      ? "error: package " + k + " was not found · Kurulu paketlerde bulunamadı."
      : trainingOnly;
  if (op === "-Qi" || op === "-Si") {
    const [repo, v, description] = catalog[k];
    return (
      (localDB ? "" : "Repository : " + repo + "\n") +
      "Name : " +
      k +
      "\nVersion : " +
      (localDB ? localVersion(s, k) : v) +
      "\nDescription : " +
      description
    );
  }
  if (k === "tree" && op === "-Q") s.checked = true;
  return list(k);
}
function pacman(s, asRoot, args) {
  const [op, k] = args;
  if (args.length > 2) return unknown;
  if (["-Ss", "-Si", "-Qs", "-Qi", "-Q", "-Qq", "-Ql", "-Qo"].includes(op))
    return query(s, op, k);
  if (op === "-Sy")
    return "Kısmi yükseltme riski. Tam güncelleme için sudo pacman -Syu kullan.";
  const kind = { "-Syu": "update", "-S": "install", "-R": "remove" }[op];
  if (!["-Syu", "-S", "-R"].includes(op)) return unsupported;
  if (!asRoot)
    return "error: root yetkisi gerekli. Kurulum ve kaldırma bilgisayarı değiştirir. Yönetici işi için sudo kullan.";
  if (kind !== "update" || k) {
    if (!k) return unknown;
    if (!Object.hasOwn(catalog, k)) return trainingOnly;
    if (!editablePackages.includes(k))
      return "Bu provada sistem paketleri korunuyor. tree, nano veya firefox seç.";
    if (kind === "remove" && !s.packages.includes(k))
      return k + " kurulu değil.";
  }
  if (!s.online && kind !== "remove")
    return "Ağ bağlantısı yok. Ağ menüsünden bağlan.";
  if (kind === "update" && s.updated && !k) {
    if (s.review) s.reviewedUpdate = true;
    return ":: Synchronizing package databases...\n there is nothing to do\nSistem güncel. Bu kez değişiklik gerekmiyor.";
  }
  s.pending = {
    kind,
    name: k,
    reviewed: Boolean(s.review),
    searched: Boolean(s.searched),
  };
  const summary =
    kind === "update"
      ? ":: Synchronizing package databases...\n:: Starting full system upgrade..." +
        (s.updated
          ? ""
          : "\nlinux " + localVersion(s, "linux") + " → " + catalog.linux[1]) +
        (k ? "\n" + k + " " + catalog[k][1] : "")
      : (kind === "remove"
          ? "Kaldırılacak"
          : s.packages.includes(k)
            ? "Yeniden kurulacak"
            : "Kurulacak") +
        " paket · " +
        k +
        " " +
        catalog[k][1];
  return (
    summary +
    "\n" +
    (kind === "remove"
      ? ":: Do you want to remove these packages?"
      : ":: Proceed with installation?") +
    " [Y/n]"
  );
}
function confirmPackage(s, answer) {
  if (!/^(y|n|yes|no|)$/i.test(answer)) return "Onay için y, iptal için n yaz.";
  // Accept the original saved session format where every install referred to tree.
  const { kind, name, reviewed, searched } =
    typeof s.pending === "string"
      ? {
          kind: s.pending,
          name: s.pending === "update" ? undefined : "tree",
          reviewed: s.review,
          searched: s.searched,
        }
      : s.pending;
  s.pending = null;
  if (/^n/i.test(answer)) return "İptal edildi.";
  if (kind !== "remove" && !s.online)
    return "Bağlantı kesildi. İşlem tamamlanmadı. Ağ menüsünden yeniden bağlan.";
  let update = "";
  if (kind === "update") {
    if (!s.updated) {
      update =
        (name
          ? "(1/2) upgrading linux\n(2/2) installing " + name
          : "(1/1) upgrading linux") +
        "\n:: Running post-transaction hooks...\nYeni çekirdek kuruldu. Çalışan çekirdeğin değişmesi için bilgisayarı yeniden başlat." +
        (!reviewed
          ? "\nBakım adımı eksik kaldı. Derste kontrolünü yapıp güncelleme komutunu yeniden çalıştır."
          : "");
    }
    s.updated = true;
    s.reviewedUpdate = Boolean(reviewed || s.reviewedUpdate);
    if (!name || typeof name !== "string") return update;
  }
  if (!editablePackages.includes(name)) return trainingOnly;
  if (name === "tree") {
    s.checked = false;
    s.searchedBeforeInstall = Boolean(searched);
  }
  if (kind === "remove") {
    s.packages = s.packages.filter((k) => k !== name);
    return "(1/1) removing " + name;
  }
  if (!s.packages.includes(name)) s.packages.push(name);
  return (
    (update || "(1/1) installing " + name) +
    "\nKurulumu doğrula · pacman -Q " +
    name
  );
}
function lsblk(s, args) {
  const rows = [["sda", "512G", "ARSIV", "disk", "", ""]];
  if (!s.booted) rows.push(["sdb", "16G", "ATOLYE USB", "disk", "iso9660", ""]);
  rows.push(["nvme0n1", "128G", "BOS-SSD", "disk", "", ""]);
  if (s.installed)
    rows.push(
      ["├─nvme0n1p1", "1G", "", "part", "vfat", "/boot"],
      ["└─nvme0n1p2", "127G", "", "part", "ext4", "/"],
    );
  const keys = ["NAME", "SIZE", "MODEL", "TYPE", "FSTYPE", "MOUNTPOINTS"];
  let fields = ["NAME", "SIZE", "TYPE", "MOUNTPOINTS"];
  if (args[0] === "-f") fields = ["NAME", "FSTYPE", "MOUNTPOINTS"];
  else if (args[0] === "-o" && args[1])
    fields = args[1].toUpperCase().split(",");
  else if (args.length) return unsupported;
  if (fields.some((k) => !keys.includes(k)))
    return "Sütunlar · " + keys.join(",");
  const indexes = fields.map((k) => keys.indexOf(k));
  const widths = keys.map((k, i) =>
    Math.max(k.length, ...rows.map((row) => row[i].length)),
  );
  return [keys, ...rows]
    .map((row) =>
      indexes
        .map((i) => row[i].padEnd(widths[i]))
        .join("  ")
        .trimEnd(),
    )
    .join("\n");
}
const kernel = (s) => (s.kernelUpgraded ? "7.3.8-arch1-1" : "7.3.7-arch1-1");
// The installation describes the virtual PC. The desktop worksheet can change
// independently, so only use its values as a fallback for older saves.
const cpuVendor = (s) =>
  s.configuration?.hardware ?? s.cpu?.split(" ")[0].toLowerCase();
function graphicsDevices(s) {
  const c = s.configuration ?? {};
  const card =
    c.graphics ??
    {
      Intel: "intel",
      AMD: "amd",
      NVIDIA: "nvidia",
      Hibrit: "hybrid",
    }[s.gpu];
  const hybrid = card === "hybrid";
  const { gpuName } = profileParts(c);
  const rows = [];
  function device(label, driver) {
    rows.push(label);
    if (driver) rows.push("    Kernel driver in use: " + driver);
  }
  if (gpuName && (card === "amd" || card === "intel"))
    device(
      "01:00.0 VGA compatible controller: " + gpuName,
      card === "amd" ? "amdgpu" : "i915",
    );
  else if (card === "intel" && cpuVendor(s) === "amd")
    device(
      "01:00.0 VGA compatible controller: Intel Corporation DG2 [Arc A380]",
      "i915",
    );
  else if (card === "intel" || (hybrid && cpuVendor(s) === "intel"))
    device(
      "00:02.0 VGA compatible controller: Intel Corporation UHD Graphics 730",
      "i915",
    );
  if (card === "amd")
    device(
      "01:00.0 VGA compatible controller: AMD/ATI Navi 23 [Radeon RX 6600]",
      "amdgpu",
    );
  else if (hybrid && cpuVendor(s) === "amd")
    device(
      "05:00.0 VGA compatible controller: AMD/ATI Cezanne [Radeon Graphics]",
      "amdgpu",
    );
  if (card === "nvidia" || hybrid) {
    const recent = ["demo", "recent"].includes(c.family);
    const model = gpuName
      ? " [" + gpuName.replace(/^Dahili grafik \+ |^NVIDIA /, "") + "]"
      : c.family === "older"
        ? " [GeForce GTX 1060]"
        : recent
          ? " [GeForce RTX 4060]"
          : "";
    const driver =
      c.gpu === "nvidia" && recent
        ? "nvidia"
        : model && ["open", "nouveau"].includes(c.gpu)
          ? "nouveau"
          : "";
    device(
      "01:00.0 " +
        (hybrid ? "3D controller" : "VGA compatible controller") +
        ": NVIDIA Corporation" +
        model,
      driver,
    );
  }
  return rows.length
    ? rows.join("\n") + "\nÖrnek çıktı · Yalnızca sanal bilgisayarın bilgileri."
    : "Bu provada ekran kartı seçilmemiş. Gerçek bilgisayarın taranmadı.";
}
function diagnostics(s, cmd, args) {
  const line = [cmd, ...args].join(" ");
  const nic = s.interface || "wlan0";
  const wifi = nic.startsWith("wl");
  const up = s.online ? "UP" : "DOWN";
  const link =
    "1: lo: <LOOPBACK,UP> mtu 65536 state UNKNOWN\n2: " +
    nic +
    ": <BROADCAST,MULTICAST," +
    up +
    "> mtu 1500 state " +
    up;
  const status =
    "DEVICE   TYPE      STATE         CONNECTION\n" +
    nic +
    "   " +
    (wifi ? "wifi" : "ethernet") +
    "   " +
    (s.online
      ? "connected     " + (wifi ? "Atolye" : "Wired connection 1")
      : "disconnected  --");
  if (cmd === "lsblk") return lsblk(s, args);
  if (line === "lspci -k -d ::03xx") return graphicsDevices(s);
  if (line === "free -h" || line === "free") {
    const human = args[0] === "-h";
    const swap = s.configuration?.swap === "yes";
    return (
      "      total   used   free shared buff/cache available\n" +
      (human
        ? "Mem:  7.8Gi  2.1Gi  3.5Gi  96Mi   2.2Gi      5.7Gi"
        : "Mem:  8178892 2202010 3670016 98304 2306866 5976882") +
      "\nSwap: " +
      (swap ? (human ? "4.0Gi  0B  4.0Gi" : "4194304 0 4194304") : "0  0  0") +
      "\nÖrnek 8 GB bilgisayar. available yeni uygulamalara ayrılabilecek bellektir."
    );
  }
  if (line === "ps")
    return "  PID TTY      TIME CMD\n 1123 pts/0 00:00:00 bash\n 1199 pts/0 00:00:00 ps";
  if (["ps aux", "ps -ef", "top", "top -b -n 1"].includes(line)) {
    const session = {
      GNOME: "gnome-shell",
      Xfce: "xfce4-panel",
      Plasma: "plasmashell",
    }[s.configuration?.desktop || s.desktop];
    const services = [
      ["root", 1, "systemd"],
      ["root", 427, "NetworkManager"],
      ["ada", 960, session],
      ["ada", 1123, "bash"],
      ["ada", 1199, cmd],
    ];
    if (cmd === "top")
      return (
        "top · Tek anlık örnek. Gerçekte liste yenilenir, q ile çıkarsın.\n PID USER  %CPU  %MEM  COMMAND\n 960 ada    3.0   4.1  " +
        session +
        "\n1199 ada    0.3   0.1  top\n 427 root   0.0   0.2  NetworkManager"
      );
    return (
      (line === "ps aux" ? "USER PID %CPU %MEM COMMAND" : "UID PID PPID CMD") +
      "\n" +
      services
        .map(
          ([user, pid, name]) =>
            user +
            " " +
            pid +
            " " +
            (line === "ps aux"
              ? pid === 960
                ? "3.0 4.1"
                : "0.0 0.1"
              : pid === 1
                ? "0"
                : pid === 1199
                  ? "1123"
                  : "1") +
            " " +
            name,
        )
        .join("\n") +
      "\nÖrnek çıktı kısaltıldı."
    );
  }
  if (["ip a", "ip addr", "ip address", "ip addr show"].includes(line))
    return (
      link + (s.online ? "\n    inet 192.168.1.24/24 scope global " + nic : "")
    );
  if (["ip link", "ip link show"].includes(line)) return link;
  if (
    ["nmcli device status", "nmcli dev status", "nmcli device"].includes(line)
  )
    return status;
  const ping = /^ping -c ?([1-9]|10) archlinux[.]org$/.exec(line);
  if (ping) {
    if (!s.online)
      return "ping: archlinux.org: Temporary failure in name resolution\nAğ bağlantısını nmcli device status ile kontrol et.";
    s.connected = true;
    return `--- archlinux.org ping statistics ---\n${ping[1]} packets transmitted, ${ping[1]} received, 0% packet loss`;
  }
  if (line === "timedatectl" || line === "timedatectl status")
    return "Time zone: Europe/Istanbul (+03, +0300)\nSystem clock synchronized: yes\nNTP service: active";
  if (line === "df -h")
    return "Filesystem        Size  Used  Avail  Use% Mounted on\n/dev/nvme0n1p2    125G  101G    18G   85% /\n/dev/nvme0n1p1   1022M  128M   894M   13% /boot";
  if (line === "lscpu") {
    const cpu = cpuVendor(s);
    if (cpu !== "intel" && cpu !== "amd")
      return "Bu provada işlemci seçilmemiş. Gerçek bilgisayarın taranmadı.";
    return (
      "Architecture: x86_64\nCPU op-mode(s): 32-bit, 64-bit\nVendor ID: " +
      (cpu === "amd" ? "AuthenticAMD" : "GenuineIntel") +
      (profileParts(s.configuration || {}).cpuName
        ? "\nModel name: " + s.configuration.cpuName
        : "")
    );
  }
  if (line === "findmnt -no SOURCE /") return "/dev/nvme0n1p2";
  if (line === "findmnt /" || line === "findmnt /boot")
    return (
      "TARGET  SOURCE           FSTYPE\n" +
      (args[0] === "/"
        ? "/       /dev/nvme0n1p2   ext4"
        : "/boot   /dev/nvme0n1p1   vfat")
    );
  if (line === "uname -r") return kernel(s);
  if (line === "uname -a")
    return "Linux arch " + kernel(s) + " x86_64 GNU/Linux";
  if (line === "uname -s" || line === "uname") return "Linux";
  if (line === "whoami") return "ada";
  if (line === "id")
    return "uid=1000(ada) gid=1000(ada) groups=1000(ada),998(wheel)";
  if (line === "hostname") return "arch";
  if (line === "systemctl --failed") return "0 loaded units listed.";
  if (/^systemctl status NetworkManager(\.service)?$/.test(line))
    return (
      "● NetworkManager.service - Network Manager\n   Loaded: loaded (enabled)\n   Active: active (running)\n" +
      status
    );
  if (line === "journalctl -b" || line === "journalctl -b -u NetworkManager")
    return (
      "arch systemd[1]: Started Network Manager.\narch NetworkManager: device (" +
      nic +
      "): " +
      (s.online ? "activated" : "disconnected")
    );
  if (line === "firefox --version")
    return s.packages.includes("firefox")
      ? "Mozilla Firefox " + catalog.firefox[1].split("-")[0]
      : "firefox kurulu değil.";
  if (line === "firefox")
    return s.packages.includes("firefox")
      ? "Firefox kuruldu. Gerçek sistemde tarayıcı penceresi açılır. Bu provada firefox --version ile sürümü kontrol edebilirsin."
      : "firefox kurulu değil. pacman -Ss firefox ile ara.";
  return unsupported;
}

export const commands = [
  "pwd",
  "ls",
  "cat notum.txt",
  "whoami",
  "uname -s",
  "cat /etc/os-release",
  "cd Belgeler",
  "cd ~",
  "ls -la /",
  "mkdir Deneme",
  "cp notum.txt Deneme/",
  "less Belgeler/oku.txt",
  "ps aux",
  "top",
  "free -h",
  "touch deneme.txt",
  "chmod 600 deneme.txt",
  "nano deneme.txt",
  "lsblk",
  "lsblk -o NAME,SIZE,MODEL",
  "df -h",
  "findmnt /",
  "lscpu",
  "lspci -k -d ::03xx",
  "timedatectl",
  "ip link",
  "ip addr",
  "nmcli device status",
  "ping -c 3 archlinux.org",
  "systemctl status NetworkManager",
  "journalctl -b",
  "sudo pacman -Syu",
  "pacman -Ss tree",
  "sudo pacman -S tree",
  "pacman -Q tree",
  "tree",
  "sudo pacman -R tree",
  "pacman -Ql pacman",
  "pacman -Qo /usr/bin/pacman",
  "pacman -Si firefox",
  "pacman -Qs nano",
  "pacman -Qi linux",
  "uname -r",
];
const guides = {
  less: "less Belgeler/oku.txt dosyayı değiştirmeden açar. Ok tuşlarıyla kaydır, q ile kapat.",
  mv: "mv deneme.txt ikinci.txt dosyayı yeniden adlandırır. Hedef bir klasörse dosya oraya taşınır. Gerçekte aynı adlı dosyanın üzerine yazılabilir.",
  rm: "rm bir dosyayı siler. Gerçekte çoğu zaman onay sormaz ve çöp kutusuna göndermez. Bu provada yalnızca deneme dosyasıyla çalış ve önce adını doğrula.",
  ps: "ps çalışan işleri listeler. PID her işin numarası. ps aux başka kullanıcıların işlerini de gösterir.",
  top: "İşlemciyi en çok kullanan işleri incele. %CPU işlemci payı, %MEM bellek payıdır. Gerçekte q ile çıkarsın.",
  free: "free -h geçici belleği okunaklı birimlerle gösterir. available kullanılabilir bellek, buff/cache gerektiğinde kısmen boşaltılabilen alandır.",

  whoami:
    "Geçerli kullanıcıyı gösterir. Kurulum USB’sinde yönetici root hesabındaydın. Şimdi günlük hesabın ada açık.",
  pwd: "Şu an bulunduğun klasörün adresini gösterir. /home/ada bu bilgisayardaki ev klasörün. Kısaca ~ diye yazılır.",
  touch:
    "touch deneme.txt yoksa boş bir dosya oluşturur. Varsa içeriğini korur. Gerçek sistemde dosyanın zaman bilgisi de yenilenir.",
  uname:
    "uname -r etkin çekirdeğin sürümünü gösterir. Güncellediğin çekirdek yeniden başlatınca etkinleşir.",
  df: "df -h ile diskteki boş alanı oku. Used kullanılan, Avail senin kullanabileceğin alandır. En sağdaki / sistem bölümüdür.",
  lscpu:
    "İşlemci bilgilerini gösterir. x86_64 bu kurulum dosyasının desteklediği işlemci türü. Vendor ID, üreticiyi belirtir.",
  lspci:
    "lspci -k -d ::03xx sanal bilgisayardaki örnek ekran kartlarını listeler. -d ::03xx görüntü aygıtlarını seçer. -k ile Kernel driver in use satırında etkin sürücüyü görürsün. Hibrit bilgisayarda iki kartın satırlarını ayrı oku. pacman -Q nvidia-open ise paketin kurulu olup olmadığını gösterir.",
  findmnt:
    "findmnt / ile sistemin kurulu olduğu bölümü gör. TARGET klasör, SOURCE bölüm, FSTYPE dosya sistemi türüdür.",
  ip: "ip link bağlantı parçalarını gösterir. ip addr ile inet satırında bu bilgisayarın ağdaki adresini görürsün.",
  nmcli:
    "nmcli device status ile NetworkManager’ın hangi aygıtı hangi ağa bağladığını öğren. connected bağlı, disconnected bağlantısı kesildi demek.",
  ping: "ping -c 3 archlinux.org üç mesaj gönderir. received yanıt sayısı. Bir adresin yanıt vermemesi her zaman internetin kesildiği anlamına gelmez.",
  timedatectl:
    "System clock synchronized saatin eşitlendiğini, NTP service eşitleme hizmetinin durumunu anlatır. Hizmetin açık olması tek başına yeterli bir kanıt değildir.",
  tree: "Bulunduğun klasördeki dosyaları ve alt klasörleri bir ağaç halinde gösterir. İçeri çekilmiş bir satır, üstündeki klasörün içindedir.",
  ls: "ls bulunduğun klasörü listeler. -l izinleri, -a gizli adları gösterir. Birlikte kullan · ls -la",
  cd: "cd klasör değiştirir. cd .. bir üst klasöre, cd ~ evine gider. Boşluklu adları tırnağa al.",
  mkdir:
    "mkdir Deneme yeni klasör açar. mkdir -p Deneme/İç gerekirse üst klasörü de oluşturur.",
  cp: "Önce kaynak, sonra hedef yazılır. cp notum.txt Belgeler/ örneği notu oraya kopyalar. Aynı isimli dosyanın üzerine yazabilir.",
  cat: "cat dosyanın içindeki yazıyı terminalde gösterir. Örnek · cat /etc/hostname",
  chmod:
    "ls -l çıktısında ilk üç izin dosya sahibine aittir. r okuma, w yazma, x çalıştırma. chmod u-r deneme.txt okuma iznini kaldırır. chmod u+r deneme.txt geri verir. chmod 600 deneme.txt ile yalnızca sahibi okuyup yazabilir.",
  pacman:
    "-Ss depoda arar. -Si depodaki paketin bilgilerini, -Qi kurulu paketin bilgilerini verir. -Q kurulu sürümü gösterir. -Ql kurulu paketin dosyalarını, -Qo ise dosyanın hangi pakete ait olduğunu gösterir. -S kurar, -R kaldırır. -Syu tam güncelleme yapar. Yalnız değişiklik için yönetici izni gerekir.",
  nano: "nano deneme.txt bir metin dosyası açar. Gerçek nano içinde Ctrl+O, ardından Enter ile yazarsın. Ctrl+X ile çıkarsın.",
  lsblk:
    "Bağlı diskler ve bölümler. -f dosya sistemini, -o NAME,SIZE,MODEL ise ad, boyut ve modeli gösterir.",
  systemctl:
    "systemctl status NetworkManager ağ hizmetinin çalışıp çalışmadığını gösterir. İnternet bağlantısı için ayrıca ping -c 3 archlinux.org dene.",
  journalctl:
    "journalctl -b bu açılışın kayıtlarını gösterir. Burada ağ hizmetine ait örnek satırları görürsün.",
};
function tokenize(line) {
  const words = [];
  let q = "",
    word = "",
    escaped = false,
    started = false;
  for (const ch of line) {
    if (escaped) {
      word += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\" && q !== "'") {
      escaped = true;
      started = true;
      continue;
    }
    if (q) {
      if (ch === q) q = "";
      else word += ch;
    } else if (ch === "'" || ch === '"') {
      q = ch;
      started = true;
    } else if (/\s/.test(ch)) {
      if (started) words.push(word);
      started = false;
      word = "";
    } else {
      if (/[;|&<>`$]/.test(ch))
        return {
          error:
            "Bir seferde tek komut yaz. Başındaki $ veya # işaretini ekleme.",
        };
      started = true;
      word += ch;
    }
  }
  if (q || escaped)
    return {
      error:
        'Adın sonundaki tırnak veya ters eğik çizgi eksik kaldı. Örnek · mkdir "İlk ders"',
    };
  if (started) words.push(word);
  return { words };
}
export function run(s, input) {
  const line = input.trim();
  if (s.pager) {
    if (line !== "q") return "Okumayı bitirince q ile kapat.";
    s.pager = null;
    return "";
  }
  if (s.pending?.kind === "unlink") return confirmUnlink(s, line);
  if (s.pending) return confirmPackage(s, line);
  if (!line) return "";
  if (line.length > 512)
    return "Bu provada en fazla 512 karakterlik komutlar kullan.";
  const { words, error } = tokenize(line);
  if (error) return error;
  const asRoot = words[0] === "sudo";
  if (asRoot) words.shift();
  const [cmd, ...args] = words;
  if (asRoot && cmd !== "pacman")
    return "Bu provada sudo sadece paket işlemlerinde kullanılıyor. Normal dosya işlemleri için ada hesabını kullan.";
  if (cmd === "help")
    return (
      "Örnek komutlar · " +
      commands.join("  •  ") +
      "\nÖrneğin man ls yazarsan burada kısa bir Türkçe ders açılır. Gerçek sistemde man, kuruluysa ayrıntılı kılavuzu açar. q ile kapatırsın."
    );
  if (cmd === "man" || args[0] === "--help") {
    const topic = cmd === "man" ? args[0] : cmd;
    return Object.hasOwn(guides, topic)
      ? "Kısa ders · " + guides[topic]
      : "Bu provada kısa açıklamalar · " + Object.keys(guides).join(", ");
  }
  if (cmd === "pacman") return pacman(s, asRoot, args);
  if (
    [
      "ls",
      "cd",
      "pwd",
      "mv",
      "rm",
      "less",
      "cp",
      "cat",
      "touch",
      "nano",
      "chmod",
      "mkdir",
      "tree",
    ].includes(cmd)
  )
    return files(s, cmd, args);
  return diagnostics(s, cmd, args);
}
