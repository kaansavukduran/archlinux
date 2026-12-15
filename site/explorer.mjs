import { fresh, run, writeEditor, canRead, canWrite } from "./model.mjs";
import { icon } from "./art.mjs";

export const home = "/home/ada";
export const escapeText = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const h = escapeText;
export function sandbox(workspace) {
  const pc = (workspace.pc ??= {
    ...fresh(),
    booted: true,
    installed: true,
    packages: [
      "base",
      "linux",
      "pacman",
      "nano",
      "tree",
      "networkmanager",
      "sudo",
    ],
    scratch: false,
  });
  return pc;
}
export const locationOf = (pc) =>
  pc.cwd.startsWith("/") ? pc.cwd : pc.cwd ? home + "/" + pc.cwd : home;
export function fullPath(pc, s = ".") {
  const from =
    s === "~" || s.startsWith("~/")
      ? home + s.slice(1)
      : s.startsWith("/")
        ? s
        : locationOf(pc) + "/" + s;
  const path = [];
  for (const k of from.split("/"))
    if (k === "..") path.pop();
    else if (k && k !== ".") path.push(k);
  return "/" + path.join("/");
}
const guides = {
  "/": "Tüm klasörler / ile başlayan tek ağaçta yer alır. Bu başlangıç noktasına kök denir. /root ise yönetici hesabının ev klasörüdür.",
  "/home":
    "Kullanıcıların ev klasörleri burada. ada’yı aç. ~ simgesi o anki kullanıcının evini anlatır.",
  "/home/ada":
    "Kendi belgelerini burada tut. Yeni klasör ve metin oluşturup diğer terminal dersinde de açabilirsin.",
  "/etc":
    "Bilgisayar genelindeki ayarlar. hostname bilgisayarın adını, fstab ise disk bölümlerinin hangi klasöre bağlanacağını belirtir.",
  "/usr":
    "Kurulu programlar, kütüphaneler ve ortak dosyalar burada. Kullanıcı belgelerini /home altında ara.",
  "/usr/bin":
    "Çalıştırılabilir programlar. Birine dokunarak onu hangi paketin sağladığını öğren.",
  "/var":
    "Sistem kullanıldıkça değişen günlükler ve önbellekler. Hangi paket ne zaman kuruldu diye merak edersen log klasörünü aç.",
  "/var/log":
    "Günlükler geçmiş işlemlerin kaydını tutar. pacman.log paket yöneticisinin günlüğüdür.",
  "/boot":
    "Açılışta kullanılacak çekirdek ve başlangıç dosyaları. İçerik kurulum düzenine bağlıdır. Bu örnekte ayrı bir disk bölümü buraya bağlandı.",
  "/dev":
    "Çekirdeğin gördüğü aygıtların dosya adları. Bir diskin bölümlerini görmek için lsblk kullan. Üzerine yazmak gerçek veriyi silebilir.",
  "/proc":
    "Çekirdek bu bilgileri okuduğun anda üretir. Gerçek bilgisayarda bellek kullanımı değiştikçe aynı dosyadan farklı sayılar okuyabilirsin.",
  "/tmp":
    "Kısa süreli işler için geçici alan. Bu örnekte RAM kullanıyor. Yeniden başlatınca temizlenir. Korumak istediğin notu evine kaydet.",
  "/sys":
    "Donanımlar ve çekirdeğin sunduğu bilgiler burada. Salt okunur örnekleri inceleyebilirsin.",
  "/mnt":
    "Disk bölümlerini geçici olarak bağlayabileceğin bir konum. Kurulumda yeni sistemin kökünü burada hazırladın.",
  "/opt": "Bazı ek yazılım paketleri kendi klasörlerini burada kullanır.",
  "/srv": "Sunucuların sağladığı dosyalar için ayrılabilir.",
  "/run":
    "Bu açılışa özel çalışma verisi. Bazı servisler çalışırken burada kayıt tutar.",
};
const missions = [
  [
    "/etc/hostname",
    "Bilgisayarın adını öğren",
    "etc klasörüne gir ve hostname dosyasını aç. /etc/hostname yolundaki her eğik çizgi seni bir sonraki seviyeye götürür.",
    "cat /etc/hostname",
  ],
  [
    "/usr/bin/pacman",
    "Paketin izini sür",
    "usr → bin içinde pacman’ı bul. pacman -Qo bir dosyanın hangi pakete ait olduğunu sorgular.",
    "pacman -Qo /usr/bin/pacman",
  ],
  [
    "/var/log/pacman.log",
    "Geçmişe bak",
    "var → log içinde pacman.log dosyasını oku. installed kuruldu, upgraded güncellendi demektir.",
    "cat /var/log/pacman.log",
  ],
  [
    "/boot/vmlinuz-linux",
    "Çekirdeği bul",
    "boot içinde vmlinuz-linux dosyasını incele. Açılış yöneticisi işletim sisteminin çekirdeğini buradan yükler.",
    "file /boot/vmlinuz-linux",
  ],
  [
    "/dev/nvme0n1",
    "Bir aygıtın bölümlerini ayırt et",
    "dev içinde nvme0n1 diskinin listesini aç. p1 ve p2 aynı diskin iki bölümüdür.",
    "lsblk /dev/nvme0n1",
  ],
  [
    "/proc/meminfo",
    "Belleği oku",
    "proc içindeki meminfo dosyasını aç. MemTotal toplam belleği, MemAvailable uygulamaların kullanabileceği tahmini miktarı gösterir.",
    "cat /proc/meminfo",
  ],
  [
    "/tmp",
    "Geçici olanı sınayalım",
    "tmp klasöründe prova.txt oluştur. Ardından sanal oturumu yeniden başlat ve dosyanın kaybolduğunu gör.",
    "touch /tmp/prova.txt",
  ],
  [
    home,
    "İki pencerede aynı belge",
    "Evine dön. Yeni metin ile ilk.txt adında bir not yaz. Dosya zaten varsa açıp Düzenle’yi seç. Terminalde cat ~/ilk.txt komutunu çalıştırarak içeriği doğrula.",
    "cat ~/ilk.txt",
  ],
];
function examples(pc) {
  return {
    "/boot/vmlinuz-linux": [
      "file",
      "Linux kernel x86 boot executable bzImage · vmlinuz-linux",
    ],
    "/boot/initramfs-linux.img": [
      "file",
      "Zstandard compressed data · İlk açılış için sıkıştırılmış araçlar",
    ],
    "/dev/nvme0n1": [
      "lsblk",
      "NAME          SIZE TYPE MOUNTPOINTS\nnvme0n1       128G disk\n├─nvme0n1p1     1G part /boot\n└─nvme0n1p2   127G part /",
    ],
    "/dev/nvme0n1p1": [
      "lsblk",
      "NAME          SIZE TYPE MOUNTPOINTS\nnvme0n1p1       1G part /boot",
    ],
    "/dev/nvme0n1p2": [
      "lsblk",
      "NAME          SIZE TYPE MOUNTPOINTS\nnvme0n1p2     127G part /",
    ],
    "/var/log/pacman.log": [
      "cat",
      "[ALPM] installed nano (9.3-1)\n[ALPM] installed tree (2.2.1-1)" +
        (pc.updated
          ? "\n[ALPM] upgraded linux (7.3.7.arch1-1 -> 7.3.8.arch1-1)"
          : ""),
    ],
    "/proc/meminfo": [
      "cat",
      "MemTotal:        8192000 kB\nMemFree:         1100000 kB\nMemAvailable:    4490000 kB",
    ],
    ...(pc.scratch ? { "/tmp/prova.txt": ["cat", ""] } : {}),
  };
}
const extras = (pc, path) =>
  Object.keys(examples(pc))
    .filter((k) => k.slice(0, k.lastIndexOf("/")) === path)
    .map((k) => k.split("/").pop());
const call = (pc, cmd) =>
  run({ ...pc, editor: null, pager: null, pending: null }, cmd);
const quoted = (p) => '"' + p + '"';
export function entries(pc, path = locationOf(pc)) {
  const l = call(pc, "ls -A1 " + quoted(path));
  return [...(l ? l.split("\n") : []), ...extras(pc, path)]
    .sort()
    .map((name) => {
      const key = fullPath(pc, path + "/" + name);
      const dir = key === "/root" || !call(pc, "cd " + quoted(key));
      return { name, key, dir };
    });
}
export function labRun(pc, cmd) {
  const line = cmd.trim();
  if (pc.pending || pc.pager) return run(pc, cmd);
  const list = /^ls(?:\s+(-[alAh1]+))?(?:\s+([^\s"']+))?$/.exec(line);
  if (list) {
    const base = run(pc, line);
    const rows = extras(pc, fullPath(pc, list[2])).map((name) =>
      list[1]?.includes("l")
        ? (name.startsWith("nvme")
            ? "brw-rw----  root  disk  "
            : name === "prova.txt"
              ? "-rw-r--r--  ada  ada  "
              : "-rw-r--r--  root  root  ") +
          "…  " +
          name
        : name,
    );
    return [base, ...rows].filter(Boolean).join("\n");
  }
  const match = /^(cat|file|lsblk|touch)\s+([^\s"']+)$/.exec(line);
  if (match) {
    const [, verb, p] = match,
      key = fullPath(pc, p);
    if (key === "/tmp/prova.txt" && verb === "touch") {
      pc.scratch = true;
      return "";
    }
    const record = examples(pc)[key];
    if (record) {
      if (record[0] === verb) return record[1];
      return "İncelemek için " + record[0] + " " + key + " kullan.";
    }
  }
  return run(pc, cmd);
}
function reader(pc, path) {
  return path.startsWith("/usr/bin/")
    ? "pacman -Qo"
    : examples(pc)[path]?.[0] || "cat";
}
export function explore(s, pc, action, value = "", text = "") {
  s.passed ??= {};
  s.log ??= [];
  const term = action === "run";
  const path = locationOf(pc);
  let cmd = value.trim();
  const before = path;
  if (action === "open") {
    const item = entries(pc).find((x) => x.key === value);
    if (!item) return;
    cmd = item.dir
      ? "cd " + quoted(value)
      : reader(pc, value) + " " + (value.includes(" ") ? quoted(value) : value);
  } else if (action === "go") {
    cmd = "cd " + quoted(value);
  } else if (action === "mkdir" || action === "save") {
    if (
      !/^[\p{L}\d_][\p{L}\p{M}\d_. -]{0,60}$/u.test(cmd) ||
      cmd === "__proto__"
    ) {
      s.warning =
        "Kısa bir ad yaz. Harf veya rakamla başla. / işareti klasörleri ayırır.";
      return;
    }
    if (!path.startsWith(home + "/") && path !== home) {
      s.warning = "Kendi evinde bir ad seç.";
      return;
    }
    if (action === "save") {
      const file = fullPath(pc, cmd),
        key = file.slice(home.length + 1);
      if (Object.hasOwn(pc.files, key) && s.editing !== file) {
        s.warning = "Bu dosya var. Düzenlemek için önce dosyayı aç.";
        return;
      }
      if (!text.trim()) {
        s.warning = "Notuna en az bir kelime ekle.";
        return;
      }
      const err = run(
        { ...pc, files: { ...pc.files } },
        "touch " + quoted(file),
      );
      if (err) {
        s.warning = err;
        return;
      }
      const output = writeEditor({ ...pc, editor: { path: key } }, text);
      if (!output.startsWith("Kaydedildi")) {
        s.warning = output;
        return;
      }
      if (key === "ilk.txt") s.wrote = text;
      cmd = "cat " + quoted(file);
    } else cmd = "mkdir " + quoted(cmd);
  } else if (action === "restart") {
    if (pc.scratch) s.passed["/tmp"] = true;
    pc.scratch = false;
    s.log = s.log.slice(-15);
    s.log.push([
      "Yeniden başlatma",
      "/tmp temizlendi. Ev klasöründeki dosyalar korunuyor.",
    ]);
    return;
  }
  s.warning = "";
  s.editing = "";
  const allowed =
    /^(cd|ls|pwd|man|touch|mkdir|mv|cp|cat|tree|lsblk|file|pacman -Qo)( |$)/.test(
      cmd,
    );
  const result = allowed
    ? labRun(pc, cmd)
    : "Bu pencerede ls, cd, pwd, cat, mkdir, touch, cp, mv, tree, lsblk, file ve pacman -Qo kullanılabilir. man ls ile kısa açıklama al.";
  if (action === "mkdir" && result) {
    s.warning = result;
    return;
  }
  const pair = /^(cat|file|lsblk|pacman -Qo)\s+"?([^"]+)"?$/.exec(cmd);
  if (pair) {
    const key = fullPath(pc, pair[2]);
    if (
      missions.slice(0, 6).some(([id]) => id === key) &&
      reader(pc, key) === pair[1] &&
      result === labRun(pc, pair[1] + " " + key)
    )
      s.passed[key] = true;
    if (
      term &&
      key === home + "/ilk.txt" &&
      s.wrote &&
      s.wrote === pc.files["ilk.txt"] &&
      canRead(pc, "ilk.txt") &&
      result === s.wrote
    )
      s.passed[home] = true;
    if (
      key.startsWith(home + "/") &&
      Object.hasOwn(pc.files, key.slice(home.length + 1)) &&
      canRead(pc, key.slice(home.length + 1)) &&
      canWrite(pc, key.slice(home.length + 1))
    )
      s.editing = key;
  }
  s.log.push(["[" + before + "] $ " + cmd, result.slice(0, 4000)]);
  s.log = s.log.slice(-16);
}
const done = (s) => missions.filter(([key]) => s.passed?.[key]).length;
const button = (act, text, val = "", cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-ex="' +
  act +
  '" data-path="' +
  h(val) +
  '">' +
  text +
  "</button>";
export function mountExplorer(
  root,
  { state: s, save, exit, complete, workspace = (s.workspace ??= {}) },
) {
  const pc = sandbox(workspace);
  if (!s.log) pc.cwd = "/";
  s.log ??= [];
  s.passed ??= {};
  const shell = document.createElement("section");
  shell.className = "expLab";
  root.replaceChildren(shell);
  let form = "",
    draft = "",
    title = "";
  const q = (sel) => shell.querySelector(sel);
  function draw(focus = "") {
    const path = locationOf(pc),
      own = path === home || path.startsWith(home + "/");
    let goal = missions.find(([k]) => !s.passed[k]);
    if (goal?.[0] === "/tmp" && pc.scratch)
      goal = [
        "/tmp",
        "Yeniden açınca ne kalır?",
        "Geçici dosya hazır. /tmp içinde sanal oturumu yeniden başlat. Hangi dosyanın kaybolacağını tahmin et.",
        "cd /tmp",
      ];
    const rows = entries(pc, path);
    const canEdit =
      s.editing?.startsWith(home + "/") &&
      s.editing.slice(0, s.editing.lastIndexOf("/")) === path &&
      Object.hasOwn(pc.files, s.editing.slice(home.length + 1));
    const crumbs = (path === "/" ? [""] : path.split("/"))
      .map((v, i, all) =>
        button("go", h(v || "/"), all.slice(0, i + 1).join("/") || "/"),
      )
      .join('<span aria-hidden="true">›</span>');
    const log = s.log
      .map(
        ([k, r]) =>
          "<div><b>" + h(k) + "</b>" + (r ? "\n" + h(r) : "") + "</div>",
      )
      .join("");
    shell.innerHTML = `<div class="expTop">${button("exit", "← Derse dön")}<strong>Linux klasörleri</strong><span>${done(s)} / 8 keşif</span></div>
    <div class="expIntro"><div><h1 tabindex="-1">${goal ? h(goal[1]) : "Sekiz keşfi tamamladın"}</h1><p>${goal ? h(goal[2]) : "Notun evinde kaldı. Diğer klasörleri keşfet veya terminalde yeni dosyalar oluştur."}</p></div>
    ${goal ? button("fill", "Örneği satıra aktar<br><code>" + h(goal[3]) + "</code>", goal[3]) : button("exit", "Derse dön")}</div>
    <div class="expSplit">
    <section class="expFiles"><div class="expBar">${icon("files")}Dosyalar${button("go", "/ Kök", "/")}${button("go", "~ Ev", home)}</div>
    <nav class="expCrumbs" aria-label="Konum">${crumbs}</nav>
    <div class="expGuide">${h(guides[path] || (own ? "Bu klasör evinin içinde. Terminalde pwd tam yolunu gösterir." : "Örnek sistemde yalnızca bazı dosyalar gösterilir."))}</div>
    <div class="expTools">${own ? button("mkdir", "+ Klasör") + button("save", "+ Yeni metin") + (canEdit ? button("edit", "Düzenle") : "") : path === "/tmp" ? button(pc.scratch ? "restart" : "scratch", pc.scratch ? "Sanal oturumu yeniden başlat" : "+ prova.txt oluştur") : ""}</div>
    ${form ? `<form class="expInput"><label>Ad<input name="name" maxlength="61" required value="${h(title)}" ${form === "edit" ? "readonly" : ""}></label>${form !== "mkdir" ? '<label>Not<textarea name="note" maxlength="1500" required>' + h(draft) + "</textarea></label>" : ""}<div>${button("cancel", "Vazgeç")}<button type="submit">Kaydet</button></div></form>` : ""}
    <div class="expError" role="alert">${h(s.warning || "")}</div>
    <div class="expGrid">${rows.map(({ key, name, dir }) => button("open", icon(dir ? "files" : key.startsWith("/usr/bin/") ? "term" : key.startsWith("/dev/") ? "pc" : "note") + "<span>" + h(name) + "</span>", key)).join("") || "<p>Klasör boş.</p>"}</div>
    </section>
    <section class="expTerm"><div class="expBar">${icon("term")}Terminal${button("fill", "pwd", "pwd")}${button("fill", "ls", "ls")}</div>
    <div class="expLog" role="log" aria-label="Komut sonuçları" tabindex="0">${log || "Bir klasöre dokun. Terminalde eşleşen cd komutunu göreceksin.\n\npwd konumunu gösterir.\nls bu konumdaki adları listeler.\ncd / köke döner."}</div>
    <form class="expLine"><label>ada@arch <span>${h(path === home ? "~" : path)}</span> $<input aria-label="Komut" maxlength="220" autocapitalize="off" autocomplete="off" spellcheck="false"></label><button>Enter ↵</button></form></section></div>
    <p class="expFoot">Bu provada iki pencere aynı klasörü izler. Gerçekte ayrı konumlarda gezebilirler. Yalnızca örnek dosyalar kullan. <a href="https://man.archlinux.org/man/file-hierarchy.7" target="_blank" rel="noopener">Klasörler hakkında</a></p>`;
    q(".expLog").scrollTop = q(".expLog").scrollHeight;
    if (focus) q(focus)?.focus({ preventScroll: true });
    if (done(s) === 8 && !s.awarded) {
      s.awarded = true;
      complete("explorer");
    }
    save();
  }
  shell.onclick = (e) => {
    const b = e.target.closest("[data-ex]");
    if (!b) return;
    const act = b.dataset.ex,
      val = b.dataset.path;
    if (act === "exit") return exit();
    if (form && !["cancel"].includes(act)) {
      q(".expError").textContent = "Önce açık metni kaydet veya vazgeç.";
      return;
    }
    if (act === "fill") {
      q(".expLine input").value = val;
      q(".expLine input").focus();
      return;
    }
    s.warning = "";
    if (["mkdir", "save", "edit"].includes(act)) {
      form = act;
      draft = act === "edit" ? pc.files[s.editing.slice(home.length + 1)] : "";
      title =
        act === "edit"
          ? s.editing.split("/").at(-1)
          : act === "save" &&
              locationOf(pc) === home &&
              !Object.hasOwn(pc.files, "ilk.txt")
            ? "ilk.txt"
            : "";
      draw(act === "edit" ? "textarea" : ".expInput input");
      return;
    }
    form = "";
    if (act !== "cancel")
      explore(
        s,
        pc,
        act === "scratch" ? "run" : act,
        act === "scratch" ? "touch prova.txt" : val,
      );
    draw("h1");
  };
  shell.onsubmit = (e) => {
    e.preventDefault();
    if (e.target.matches(".expInput")) {
      const data = new FormData(e.target);
      title = data.get("name");
      draft = data.get("note") || "";
      explore(s, pc, form === "edit" ? "save" : form, title, draft);
      if (!s.warning) form = "";
      draw(s.warning ? ".expInput input" : "h1");
    } else {
      const cmd = q(".expLine input").value;
      if (!cmd.trim()) return;
      if (form) {
        q(".expError").textContent = "Önce açık metni kaydet veya vazgeç.";
        return;
      }
      explore(s, pc, "run", cmd);
      draw(".expLine input");
    }
  };
  draw();
}
