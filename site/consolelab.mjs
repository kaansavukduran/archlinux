// Browser-only model. Never execute or evaluate user-entered text on the host.
import {
  sandbox,
  labRun,
  entries,
  locationOf,
  fullPath,
  home,
  escapeText as h,
} from "./explorer.mjs";
import { writeEditor, canRead } from "./model.mjs";
import { icon } from "./art.mjs";

const reference = {
  shells: [
    "Kabuklar",
    "Komutlarını yorumlayan programa kabuk denir. Bu örnekte Bash ve Zsh kurulu. echo bir değeri ekrana yazar. $SHELL giriş kabuğunu, $0 bu örnekte çalışan kabuğu gösterir. Zsh içindeyken ikisini karşılaştır, sonra exit ile Bash’e dön.",
    "zsh",
    "echo $SHELL",
    "echo $0",
    "exit",
  ],
  users: [
    "Kullanıcı ve izinler",
    "id ile hesabını gör. touch boş bir dosya açar. chmod 600 sahibine okuma (4) ve yazma (2) verir. Grup ve diğer kişiler sıfır izin alır. ls -l ile denetle. sudo -u ece ile aynı dosyayı Ece olarak okumayı dene. Ada bu deneme için yetkilidir. Parola yazma.",
    "id",
    "touch ~/ozel.txt",
    "chmod 600 ~/ozel.txt",
    "ls -l ~/ozel.txt",
    "sudo -u ece cat ~/ozel.txt",
  ],
  editor: [
    "Nano ile düzenle",
    "Nano metin düzenleyicisidir. Bir not açıp en az iki satır yaz. Ctrl + O, Enter ve Ctrl + X sırasıyla kaydet, onayla ve çık. cat dosyayı ekrana yazar. Notun Linux klasörleri dersinin Ev bölümünde de görünür.",
    "nano ~/satirlar.txt",
    "cat ~/satirlar.txt",
  ],
  pipe: [
    "Çıktıyı yönlendir",
    "echo metin üretir. > hedefi yeniden yazar, >> sona ekler. | çıktıyı sonraki komuta verir. Üç satırı sırala, yan yana gelen tekrarları uniq ile ele. Sonucu iki satırlık liste.txt dosyasından doğrula.",
    "echo Mavi > ~/renkler.txt",
    "echo Mor >> ~/renkler.txt",
    "echo Mavi >> ~/renkler.txt",
    "cat ~/renkler.txt | sort | uniq > ~/liste.txt",
    "wc -l ~/liste.txt",
    "cat ~/liste.txt",
  ],
  process: [
    "Çalışan süreçler",
    "sleep bekleyen bir örnek süreç açar. & arka planda bırakır. ps listesindeki sleep satırının PID değerini bul. Bu numara çalışan bir işi tanımlar. kill ile yalnız bu örnek işi sonlandır, sonra ps ile listeden çıktığını doğrula.",
    "sleep 300 &",
    "ps",
    "kill PID",
    "ps",
  ],
  service: [
    "Hizmet ve açılış",
    "Hizmet, arka planda çalışan bir programdır. systemd hizmetleri yönetir. start şimdi başlatır, enable açılışta başlatır. İkisini de uygula ve Active ile Loaded satırlarını kontrol et. journalctl hizmet günlüğünü gösterir.",
    "systemctl status bluetooth",
    "sudo systemctl start bluetooth",
    "systemctl is-enabled bluetooth",
    "sudo systemctl enable bluetooth",
    "journalctl -u bluetooth",
    "systemctl status bluetooth",
  ],
  update: [
    "Paket güncelle",
    "Bu örnekte duyurular, yedek ve boş alan kontrol edildi. sudo yönetici izni ister. pacman paketleri depolardan alır. S depo işlemi, y liste yenileme, u tam yükseltme demektir. Bu üçü için -Syu yazılır. Bağımlılıklar, programların birlikte çalışması için gereken paketlerdir. Özeti oku, y ile onayla ve linux paket sürümünü sorgula. uname -r yeniden başlatana kadar eski çekirdeği gösterebilir.",
    "pacman -Q linux",
    "sudo pacman -Syu",
    "pacman -Q linux",
    "uname -r",
  ],
};
const ids = Object.keys(reference);
const builtins =
  "help man clear history bash zsh exit echo id whoami groups pwd ls cd touch mkdir nano less cat cp mv rm chmod tree grep sort uniq wc head tail sleep jobs ps kill sudo systemctl journalctl pacman uname findmnt lsblk free df ip ping lspci lscpu nmcli".split(
    " ",
  );
const routes = ["NetworkManager", "bluetooth"];
const active = (s) => s.shells.at(-1);
const prompt = (s, pc) =>
  "ada@arch " +
  locationOf(pc).replace(/^\/home\/ada(?=\/|$)/, "~") +
  (active(s) === "zsh" ? " %" : " $");
const grant = (s, id) => {
  s.passed[id] = true;
};
export function initConsole(s = {}, workspace = {}) {
  const pc = sandbox(workspace);
  s.history ??= [];
  s.log ??= [];
  s.passed ??= {};
  s.seen ??= {};
  s.topic ??= ids[0];
  s.shells ??= ["bash"];
  s.jobs ??= [];
  s.pid ??= 2400;
  s.cwd ??= "";
  s.services ??= {
    NetworkManager: {
      on: true,
      enabled: true,
      log: ["Started NetworkManager.service."],
    },
    bluetooth: {
      on: false,
      enabled: false,
      log: ["Bluetooth adapter detected."],
    },
  };
  if (!s.started) {
    s.started = true;
    pc.review = true;
  }
  pc.cwd = s.cwd;
  return pc;
}
export function tabComplete(pc, text) {
  const word = text.split(/\s/).at(-1),
    start = text.slice(0, -word.length || text.length);
  let candidates = [];
  if (!start) candidates = builtins;
  else if (/\bsystemctl \S+ $|\bjournalctl -u $/.test(start))
    candidates = routes;
  else {
    const pre = word.slice(0, word.lastIndexOf("/") + 1);
    const dir = fullPath(pc, pre || ".");
    if (dir !== "/root" && !labRun({ ...pc }, "cd " + '"' + dir + '"')) {
      candidates = entries(pc, dir)
        .filter((r) => !start.startsWith("cd ") || r.dir)
        .map((r) => pre + r.name + (r.dir ? "/" : ""));
    }
  }
  const list = candidates.filter((k) => k.startsWith(word)).sort();
  let prefix = list[0] || word;
  while (prefix && list.some((k) => !k.startsWith(prefix)))
    prefix = prefix.slice(0, -1);
  if (list.length === 1)
    prefix = prefix.includes(" ")
      ? '"' + prefix + '"'
      : prefix.endsWith("/")
        ? prefix
        : prefix + " ";
  return { line: start + prefix, items: list };
}
function service(s, pc, line) {
  const m =
    /^(sudo )?systemctl (status|is-active|is-enabled|start|stop|restart|enable|disable)( --now)? ([\w-]+?)(?:\.service)?$/.exec(
      line,
    );
  const logs = /^journalctl (?:-b )?-u ([\w-]+?)(?:\.service)?(?: -b)?$/.exec(
    line,
  );
  if (!m && !logs)
    return "Örnek kullanım · systemctl status bluetooth veya journalctl -u NetworkManager";
  const name = m?.[4] || logs[1];
  if (!routes.includes(name))
    return "Unit not found · Bu provada bluetooth ve NetworkManager var.";
  const item = s.services[name];
  const bt = name === "bluetooth";
  if (logs) {
    if (bt && item.on) s.seen.log = true;
    return item.log.map((x, i) => "arch systemd[1] " + x).join("\n");
  }
  const [, sudo, op, now] = m;
  if (op === "status") {
    if (bt && s.seen.log && item.on && item.enabled) grant(s, "service");
    return (
      name +
      ".service\n  Loaded: loaded (/usr/lib/systemd/system/" +
      name +
      ".service; " +
      (item.enabled ? "enabled" : "disabled") +
      ")\n  Active: " +
      (item.on ? "active (running)" : "inactive (dead)")
    );
  }
  if (op === "is-active") return item.on ? "active" : "inactive";
  if (op === "is-enabled") return item.enabled ? "enabled" : "disabled";
  if (!sudo)
    return "Access denied · Bu alıştırmada değişiklik için komut başına sudo ekle.";
  if (["disable", "enable"].includes(op)) item.enabled = op === "enable";
  if (now || !["disable", "enable"].includes(op)) {
    item.on = !["disable", "stop"].includes(op);
    item.log.push((item.on ? "Started " : "Stopped ") + name + ".service.");
    item.log = item.log.slice(-8);
    if (!bt) pc.online = item.on;
  }
  return "";
}
function processes(s, line) {
  const now = Date.now();
  s.jobs = s.jobs.filter((j) => j.until > now);
  const add = /^sleep (\d{1,4})\s*&$/.exec(line);
  if (add) {
    if (s.jobs.length >= 16) return "16 örnek süreç açık. jobs ile listele.";
    const id = ++s.pid;
    s.jobs.push({ id, until: now + Number(add[1]) * 1000, seconds: add[1] });
    return "[" + s.jobs.length + "] " + id;
  }
  if (line === "jobs")
    return s.jobs
      .map((j, i) => "[" + (i + 1) + "]  Running  sleep " + j.seconds + " &")
      .join("\n");
  if (["ps", "ps aux", "ps -ef"].includes(line)) {
    s.seen.pids = s.jobs.map((j) => j.id);
    if (s.seen.ended && !s.seen.pids.includes(s.seen.ended))
      grant(s, "process");
    return (
      (line === "ps"
        ? "PID   TTY     CMD\n1123  pts/0   " + active(s)
        : "PID   USER    CMD   (özet)\n1     root    systemd\n1123  ada     " +
          active(s)) +
      s.jobs
        .map(
          (j) =>
            "\n" +
            j.id +
            (line === "ps" ? "  pts/0   " : "  ada     ") +
            "sleep " +
            j.seconds,
        )
        .join("") +
      "\n1201  " +
      (line === "ps" ? "pts/0   " : "ada     ") +
      "ps"
    );
  }
  const kill = /^kill (?:-TERM |-15 )?(\d+)$/.exec(line);
  if (kill) {
    const id = Number(kill[1]),
      index = s.jobs.findIndex((j) => j.id === id);
    if (index < 0)
      return "Bu PID ile oluşturduğun bir sleep işi yok. ps ile güncel listeyi kontrol et.";
    if (s.seen.pids?.includes(id)) s.seen.ended = id;
    s.jobs.splice(index, 1);
    return "";
  }
  return "Örnek kullanım · sleep 300 & ardından ps. kill komutuna listede gördüğün numarayı yaz.";
}
// Split operators only outside quotes. Every stage is an interpreted training command.
function splitLine(line) {
  const parts = [""];
  let quote = "",
    dest = "",
    append = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === quote) quote = "";
    else if (!quote) {
      if (ch === "'" || ch === '"') quote = ch;
      else if (ch === "|") {
        parts.push("");
        continue;
      } else if (ch === ">") {
        append = line[i + 1] === ">";
        dest = line.slice(i + (append ? 2 : 1)).trim();
        if (!dest || /[|<>]/.test(dest)) return {};
        break;
      }
    }
    parts[parts.length - 1] += ch;
  }
  if (quote || parts.some((p) => !p.trim())) return {};
  return { parts: parts.map((p) => p.trim()), dest, append };
}
const unquote = (word) => word.replace(/^(["'])(.*)\1$/, "$2");
function filter(pc, cmd, input) {
  const m = /^(grep|sort|uniq|wc|head|tail)(?: (.*))?$/.exec(cmd);
  if (!m) return null;
  const [, op, args = ""] = m;
  const opts = args.match(/"[^"]*"|'[^']*'|\S+/g) || [];
  const insensitive = op === "grep" && opts[0] === "-i";
  if (insensitive) opts.shift();
  const pattern = op === "grep" ? opts.shift() : undefined;
  if (op === "grep" && !pattern)
    return { error: "grep ile aranacak kelimeyi yaz." };
  if (op === "wc" && opts.shift() !== "-l")
    return { error: "Bu provada satır sayısı için wc -l kullan." };
  let n = 10;
  if (["head", "tail"].includes(op) && opts[0] === "-n") {
    opts.shift();
    n = Number(opts.shift());
    if (!Number.isInteger(n) || n < 1)
      return { error: "Pozitif bir sayı yaz." };
  }
  if (opts.length > 1 || opts[0]?.startsWith("-"))
    return { error: "Bu seçenek provada yok. help ile örneklere bak." };
  let from = "";
  if (opts.length) {
    from = opts[0];
    input = labRun(pc, "cat " + from);
    if (bad(input)) return { error: input };
  }
  if (input === undefined)
    return { error: "Dosya adı yaz veya | ile önceki komutun çıktısını ver." };
  const rows = input ? input.replace(/\n$/, "").split("\n") : [];
  if (op === "wc")
    return { text: rows.length + (from ? " " + unquote(from) : "") };
  if (op === "grep") {
    const norm = (x) => (insensitive ? x.toLowerCase() : x);
    return {
      text: rows
        .filter((line) => norm(line).includes(norm(unquote(pattern))))
        .join("\n"),
    };
  }
  if (op === "sort") rows.sort();
  if (op === "uniq")
    return { text: rows.filter((r, i) => !i || rows[i - 1] !== r).join("\n") };
  return {
    text: (op === "head"
      ? rows.slice(0, n)
      : op === "tail"
        ? rows.slice(-n)
        : rows
    ).join("\n"),
  };
}
function bad(out) {
  return /^(No such|Permission denied|Bu provada|Bu kullanım|Is a directory|Bu bir çalıştırılabilir|error:|zsh:|bash:|Bu komut|Komut bulunamadı|Tanımadığım|Bu örnekte)/.test(
    out,
  );
}
function simple(s, pc, cmd) {
  const sh = active(s);
  if (cmd === "man grep")
    return "grep satırlarda belirli bir metin arar. Bu örnekte grep -i mor ~/renkler.txt büyük küçük harfi önemsemez.";
  if (cmd === "man echo")
    return "echo yazdığın metni veya $HOME gibi bir değişkenin değerini gösterir.";
  if (cmd === "man kill")
    return "kill sayı ile belirttiğin bir sürece sonlanma isteği gönderir. Bu çalışma yalnızca arka planda açtığın sleep görevlerini sonlandırır.";
  if (cmd === "man sudo")
    return "sudo bir komutu izin verilen hesapla çalıştırır. -u ile hesap belirtmezsen varsayılan hesap genellikle root olur. Kaynağını bilmediğin komutları yönetici olarak çalıştırma.";
  if (cmd === "help")
    return (
      builtins.join("  ") +
      "\nÖrnekler\ncat /etc/os-release | grep NAME\necho Merhaba > ~/ilk-not.txt\nsystemctl status bluetooth\nTab ile tamamla, yukarı ok ile son komutu getir."
    );
  if (cmd === "history")
    return s.history.map((r, i) => " " + (i + 1) + "  " + r).join("\n");
  if (cmd === "clear") {
    s.log = [];
    return "";
  }
  if (cmd === "zsh" || cmd === "bash") {
    if (s.shells.length >= 8) return "Önce exit ile bir kabuktan çık.";
    s.shells.push(cmd);
    return "";
  }
  if (cmd === "exit") {
    if (s.shells.length === 1)
      return "Başlangıç kabuğundasın. Üstten Derse dön ile çıkabilirsin.";
    if (
      s.shells.pop() === "zsh" &&
      active(s) === "bash" &&
      s.seen.shell &&
      s.seen.zero
    )
      grant(s, "shells");
    return "";
  }
  if (cmd === "echo" || cmd.startsWith("echo ")) {
    const raw = cmd.slice(5);
    if (raw.startsWith("'") && raw.endsWith("'")) return unquote(raw);
    const fields = {
      $SHELL: "/bin/bash",
      $0: sh,
      $HOME: home,
      $USER: "ada",
      $PWD: locationOf(pc),
    };
    const piece = unquote(raw);
    if (sh === "zsh" && piece === "$SHELL") s.seen.shell = true;
    if (sh === "zsh" && piece === "$0") s.seen.zero = true;
    return piece.replace(/\$(SHELL|0|HOME|USER|PWD)\b/g, (key) => fields[key]);
  }
  if (cmd === "groups") return "ada wheel";
  if (cmd === "id" || cmd === "id ada") {
    s.seen.id = true;
    return "uid=1000(ada) gid=1000(ada) groups=1000(ada),998(wheel)";
  }
  if (cmd === "id ece") return "uid=1001(ece) gid=1001(ece) groups=1001(ece)";
  const other = /^sudo -u ece cat (.+)$/.exec(cmd);
  if (other) {
    const file = fullPath(pc, unquote(other[1]));
    if (!file.startsWith(home + "/"))
      return "Bu provada yalnızca Ada’nın örnek ev dosyalarında dene.";
    const name = file.slice(home.length + 1);
    if (!Object.hasOwn(pc.files, name)) return "No such file or directory";
    const mode = pc.modes[name] ?? 0o644;
    if ((mode & 4) === 0) {
      if (name === "ozel.txt" && mode === 0o600 && s.seen.id && s.seen.perms)
        grant(s, "users");
      return (
        "cat: " +
        file +
        ": Permission denied\nEce dosyanın sahibi veya grubunda değil. Son üç izin hanesini kontrol et."
      );
    }
    return pc.files[name];
  }
  if (/^(?:sudo )?systemctl\b|^journalctl (?:-b )?-u\b/.test(cmd))
    return service(s, pc, cmd);
  if (/^(sleep|jobs|ps|kill)\b/.test(cmd)) return processes(s, cmd);
  if (cmd === "sudo pacman -Syu") s.seen.updating = true;
  const out = labRun(pc, cmd);
  if (
    /^ls -l\b/.test(cmd) &&
    out.includes("ozel.txt") &&
    pc.modes["ozel.txt"] === 0o600
  )
    s.seen.perms = true;
  if (
    /^cat /.test(cmd) &&
    fullPath(pc, unquote(cmd.slice(4))) === home + "/satirlar.txt" &&
    s.seen.edit &&
    canRead(pc, "satirlar.txt") &&
    out === pc.files["satirlar.txt"] &&
    out.trim().includes("\n")
  )
    grant(s, "editor");
  if (cmd === "pacman -Q linux" && s.seen.updating && pc.updated)
    grant(s, "update");
  return out;
}
function evaluate(s, pc, line) {
  if (!line) return "";
  const { parts, dest, append } = splitLine(line);
  if (!parts)
    return "Eksik tırnak, komut veya hedef var. Örnek · echo Merhaba > ~/not.txt";
  if (parts.length > 1 || dest) {
    if (
      !/^(cat|echo|ls|pwd|whoami|id|history|head|tail|sort|uniq|grep|wc|ps|jobs|lsblk|journalctl|uname|free)( |$)/.test(
        parts[0],
      )
    )
      return "Bu provada örneğin cat veya echo çıktısını bağlayabilirsin.";
  }
  let output;
  for (const [i, part] of parts.entries()) {
    const res = filter(pc, part, output);
    if (res?.error) return res.error;
    if (i && !res)
      return "Boru sonrasında grep, sort, uniq, head, tail veya wc -l kullan.";
    output = res ? res.text : simple(s, pc, part);
    if (bad(output)) return output;
  }
  if (dest) {
    if (!/^("[^"]+"|'[^']+'|[^\s"'<>]+)$/.test(dest))
      return "Bir dosya adı kullan. Boşluk varsa tırnak içine al.";
    const target = fullPath(pc, unquote(dest));
    if (!target.startsWith(home + "/"))
      return "Permission denied · Bu provada yalnızca ev klasörüne yazabilirsin.";
    const key = target.slice(home.length + 1);
    const old = Object.hasOwn(pc.files, key) ? pc.files[key] : "";
    const value =
      append && old ? old.replace(/\n$/, "") + "\n" + output : output;
    const msg = writeEditor({ ...pc, editor: { path: key } }, value);
    if (!msg.startsWith("Kaydedildi")) return msg;
    if (
      key === "liste.txt" &&
      parts.includes("sort") &&
      parts.includes("uniq") &&
      output === "Mavi\nMor"
    )
      s.seen.pipe = true;
    return "";
  }
  if (
    s.seen.pipe &&
    /^wc -l /.test(line) &&
    fullPath(pc, unquote(line.slice(6))) === home + "/liste.txt" &&
    output.startsWith("2 ")
  )
    grant(s, "pipe");
  return output;
}
export function execute(s, pc, raw) {
  const line = raw.trim();
  if (s.editor) return "";
  const prefix = s.pending
    ? s.pending.kind === "unlink"
      ? "[y/N]"
      : "[Y/n]"
    : s.pager
      ? "less"
      : prompt(s, pc);
  if (line && !s.pending && !s.pager && line !== s.history.at(-1)) {
    s.history.push(line.slice(0, 320));
    s.history = s.history.slice(-50);
  }
  pc.pending = s.pending || null;
  pc.pager = s.pager || null;
  const output = (
    pc.pending || pc.pager ? labRun(pc, line) : evaluate(s, pc, line)
  ).slice(0, 8000);
  s.cwd = pc.cwd;
  for (const k of ["pending", "pager", "editor"]) {
    s[k] = pc[k];
    pc[k] = null;
  }
  if (line !== "clear") s.log.push([prefix + " " + line.slice(0, 320), output]);
  s.log = s.log.slice(-45);
  return output;
}
export function saveNote(s, pc) {
  if (!s.editor) return "";
  const msg = writeEditor({ ...pc, editor: s.editor }, s.editor.text);
  if (msg.startsWith("Kaydedildi")) {
    if (s.editor.path === "satirlar.txt" && s.editor.text.trim().includes("\n"))
      s.seen.edit = true;
    s.editor.dirty = false;
    s.editor.confirm = false;
  }
  return msg;
}
const btn = (a, text, v = "", attr = "") =>
  '<button type="button" data-cl="' +
  a +
  '" data-value="' +
  h(v) +
  '" ' +
  attr +
  ">" +
  text +
  "</button>";
function editorPanel(s) {
  const e = s.editor;
  return (
    '<div class="clNano"><div>GNU nano · ' +
    h(e.path) +
    (e.dirty ? " *" : "") +
    '</div><textarea aria-label="Nano metni" spellcheck="false" maxlength="1500">' +
    h(e.text) +
    "</textarea>" +
    (e.confirm
      ? '<form class="clConfirm">Dosya adı · ' +
        h(e.path) +
        " <button>Enter · Onayla</button></form>"
      : "") +
    '<div class="clKeys">' +
    btn("write", "Ctrl + O · Yaz") +
    btn("close", "Ctrl + X · Çık") +
    (e.confirm ? btn("cancel", "Vazgeç") : "") +
    "</div></div>"
  );
}
function terminal(s, pc) {
  if (s.editor) return editorPanel(s);
  if (s.pager)
    return (
      '<pre class="clLog">' +
      h(s.pager.text) +
      "</pre>" +
      btn("quit", "q · Kapat")
    );
  const log = s.log
    .map(
      ([line, out]) =>
        "<div><b>" + h(line) + "</b>" + (out ? "\n" + h(out) : "") + "</div>",
    )
    .join("");
  return (
    '<div class="clLog" role="log" aria-label="Terminal çıktısı" tabindex="0">' +
    (log ||
      "Arch Linux · ada\nKomutu kendin yaz veya bir örneği seçip Enter’a bas.\n\nhelp   Komutları gör\nman ls Listelemeyi öğren\npwd    Bulunduğun yolu göster") +
    "</div>" +
    '<form class="clForm"><label>' +
    h(
      s.pending
        ? s.pending.kind === "unlink"
          ? "[y/N]"
          : "[Y/n]"
        : prompt(s, pc),
    ) +
    '<input aria-label="Komut satırı" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="320"></label><button>Enter ↵</button></form>' +
    '<div class="clKeys">' +
    (s.pending
      ? btn("yes", "y · Onayla") + btn("no", "n · Vazgeç")
      : btn("tab", "Tab · Tamamla") +
        btn("up", "↑ Önceki") +
        btn("down", "↓ Sonraki")) +
    btn("cancel", "Ctrl + C") +
    "</div>"
  );
}
export function restartConsole(s, pc) {
  if (s.pending || s.editor || s.pager || !pc.updated) return false;
  s.jobs = [];
  s.shells = ["bash"];
  s.cwd = pc.cwd = "";
  s.draft = "";
  pc.scratch = false;
  pc.kernelUpgraded = true;
  for (const [name, item] of Object.entries(s.services)) {
    item.on = item.enabled;
    item.log = [
      item.on ? "Started " + name + ".service." : name + ".service disabled.",
    ];
  }
  pc.online = s.services.NetworkManager.on;
  s.log = [["Yeni oturum · uname -r", labRun(pc, "uname -r")]];
  return true;
}
function kernelPanel(s, pc) {
  if (s.topic !== "update") return "";
  const disk = labRun(pc, "pacman -Q linux");
  const active = labRun(pc, "uname -r");
  const pending = pc.updated && !pc.kernelUpgraded;
  return (
    '<div class="clKernel"><strong>Çekirdek sürümleri</strong><div>Diskte <code>' +
    h(disk) +
    "</code></div><div>Çalışan <code>" +
    h(active) +
    "</code></div>" +
    (pending
      ? "Yeni sürüm diskte. Bilgisayar açılırken bu sürümü belleğe yükleyecek. /tmp içindeki deneme dosyası ve açık işler kapanacak." +
        (s.pending || s.editor || s.pager
          ? ""
          : btn("reboot", "Sanal oturumu yeniden başlat"))
      : pc.kernelUpgraded
        ? "Yeni çekirdek çalışıyor. uname -r ile doğrula."
        : "Güncellemeyi onayladıktan sonra iki satırı karşılaştır.") +
    "</div>"
  );
}
export function mountConsolelab(
  root,
  { state: s, save, exit, complete, workspace = (s.workspace ??= {}) },
) {
  const pc = initConsole(s, workspace);
  const shell = document.createElement("section");
  shell.className = "clLab";
  root.replaceChildren(shell);
  const q = (k) => shell.querySelector(k);
  const input = () => q(".clForm input");
  let cursor = null,
    partial = "",
    toast = "",
    lastTab = null;
  function paint(focus = false) {
    const count = ids.filter((k) => s.passed[k]).length;
    const [name, body, ...demo] = reference[s.topic];
    const next = ids.find((k) => !s.passed[k]);
    const pid = s.jobs.find((j) => j.until > Date.now())?.id;
    const buttons = demo
      .map((raw) => {
        const x = raw === "kill PID" && pid ? "kill " + pid : raw;
        return btn(
          "example",
          h(x),
          x,
          s.pending || s.editor || s.pager ? "disabled" : "",
        );
      })
      .join("");
    shell.innerHTML =
      '<div class="clNav">' +
      btn("exit", "← Derse dön") +
      "<b>Terminal atölyesi</b><span>" +
      count +
      " / 7 çalışma</span></div>" +
      '<nav class="clTabs" aria-label="Çalışmalar">' +
      ids
        .map((k) =>
          btn(
            "topic",
            (s.passed[k] ? "✓ " : "") + reference[k][0],
            k,
            'aria-pressed="' + (s.topic === k) + '"',
          ),
        )
        .join("") +
      "</nav>" +
      '<div class="clSplit"><div class="clGuide"><h1 tabindex="-1">' +
      name +
      "</h1><p>" +
      body +
      "</p>" +
      (s.passed[s.topic]
        ? '<div class="clOk">' +
          (next
            ? btn("topic", "✓ Sıradaki · " + reference[next][0] + " →", next)
            : btn("exit", "✓ Yedi çalışma tamam · Dön")) +
          "</div>"
        : "") +
      kernelPanel(s, pc) +
      '<div class="clExamples">' +
      buttons +
      "</div></div>" +
      '<div class="clTerminal"><div class="clTitle">' +
      icon("term") +
      "ada@arch · " +
      active(s) +
      "<span>" +
      (pc.online ? "Ağ bağlı" : "Çevrimdışı") +
      "</span></div>" +
      terminal(s, pc) +
      '<div class="clNotify" role="status">' +
      h(toast) +
      "</div></div></div>" +
      '<div class="clFooter"><details><summary>Komutları nasıl denerim?</summary><p>Örnek satırlar zorunlu değil. İstediğin sırayla keşfet. Komutta ilk harfleri yazıp Tab’a bas. Boş satırda veya Shift + Tab ile odağı taşı. ↑ ve ↓ geçmişte gezer. Ctrl + L görüntüyü temizler. Bir hata aldığında son komutu ↑ ile getirip düzelt.</p><p>Linux klasörleri ve bu terminal aynı örnek dosyaları kullanır. Evde yazabilirsin. nano kaldırılmışsa sudo pacman -S nano ile kur. Çıktılar kısaltıldı. Kabukların ortak komutları, temel filtreler ve iki örnek hizmet desteklenir. Komutlar cihazına ulaşmaz. Geçmiş ve örnek metinler tarayıcıya kaydedilir. Özel bilgi girme.</p></details><a href="https://wiki.archlinux.org/title/Command-line_shell" target="_blank" rel="noopener">ArchWiki · Kabuklar</a></div>';
    if (q(".clLog") && !s.pager)
      q(".clLog").scrollTop = q(".clLog").scrollHeight;
    if (focus) {
      const el =
        q(".clConfirm button") ||
        q("textarea") ||
        input() ||
        q("[data-cl=quit]");
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "nearest" });
    }
    if (count === 7 && !s.awarded) {
      s.awarded = true;
      complete("consolelab");
    }
    save();
  }
  function send(line) {
    const was = Object.keys(s.passed).length;
    execute(s, pc, line);
    cursor = null;
    partial = "";
    toast = Object.keys(s.passed).length > was ? "✓ Çalışma tamamlandı." : "";
    paint(true);
  }
  function action(key, value = "") {
    if (key === "exit") {
      s.draft = input()?.value || "";
      save();
      return exit();
    }
    const box = input();
    if (key === "reboot" && !s.pending && restartConsole(s, pc)) {
      cursor = null;
      toast = "Sanal bilgisayar açıldı. Güncel çekirdeği kontrol et.";
      paint(true);
      return;
    }
    if (key === "topic") {
      const old = box?.value || "";
      s.topic = value;
      toast = "";
      paint();
      if (input()) input().value = old;
      q("h1").focus({ preventScroll: true });
      q("h1").scrollIntoView({ block: "nearest" });
      return;
    }
    if (key === "cancel") {
      if (s.editor) s.editor.confirm = false;
      else {
        s.pending = null;
        s.pager = null;
        s.log.push(["^C", ""]);
      }
      toast = "İptal edildi.";
      cursor = null;
      paint(true);
      return;
    }
    if (key === "quit" || key === "yes" || key === "no") {
      send({ quit: "q", yes: "y", no: "n" }[key]);
      return;
    }
    if (s.editor) {
      if (key === "write") {
        s.editor.confirm = true;
        toast = "Dosya adını kontrol et ve Enter ile kaydet.";
      } else if (key === "confirm") {
        toast = saveNote(s, pc);
      } else if (key === "close") {
        if (
          s.editor.dirty &&
          !window.confirm("Kaydedilmemiş değişiklikler silinecek. Çıkılsın mı?")
        )
          return;
        s.editor = null;
        toast = "Nano kapatıldı.";
      }
      paint(true);
      return;
    }
    if (!box) return;
    if (key === "example") {
      box.value = value;
      cursor = null;
    }
    if (key === "up" || key === "down") {
      if (cursor === null) {
        partial = box.value;
        cursor = s.history.length;
      }
      cursor = Math.min(
        s.history.length,
        Math.max(0, cursor + (key === "up" ? -1 : 1)),
      );
      box.value = s.history[cursor] ?? partial;
    }
    if (key === "tab") {
      const { line, items } = tabComplete(pc, box.value);
      box.value = line;
      q(".clNotify").textContent =
        items.length === 1
          ? "Tamamlandı."
          : items.join("  ") || "Eşleşme bulunamadı.";
    }
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  }
  shell.onclick = (e) => {
    const b = e.target.closest("[data-cl]");
    if (b) action(b.dataset.cl, b.dataset.value);
  };
  shell.oninput = (e) => {
    if (e.target.matches("textarea")) {
      s.editor.text = e.target.value;
      s.editor.dirty = true;
      s.editor.confirm = false;
      q(".clConfirm")?.remove();
      save();
    }
  };
  shell.onsubmit = (e) => {
    e.preventDefault();
    if (s.editor) action("confirm");
    else send(input().value);
  };
  shell.onkeydown = (e) => {
    let key;
    if (e.ctrlKey && !e.shiftKey) {
      if (s.editor)
        key = { o: "write", x: "close", c: "cancel" }[e.key.toLowerCase()];
      else if (e.key === "c" && !window.getSelection()?.toString())
        key = "cancel";
      else if (e.key === "l" && !s.pending && !s.pager) {
        e.preventDefault();
        send("clear");
        return;
      }
    } else if (s.pager && e.key === "q") key = "quit";
    else if (e.target === input() && !s.pending) {
      if (
        e.key === "Tab" &&
        !e.shiftKey &&
        input().value.trim() &&
        !input().value.endsWith(" ")
      ) {
        if (input().value === lastTab) {
          lastTab = null;
          return;
        }
        lastTab = input().value;
        key = "tab";
      } else lastTab = null;
      if (e.key === "ArrowUp") key = "up";
      if (e.key === "ArrowDown") key = "down";
    }
    if (key) {
      e.preventDefault();
      action(key);
    }
  };
  paint();
  if (input()) {
    input().value = s.draft || "";
    s.draft = "";
  }
}
