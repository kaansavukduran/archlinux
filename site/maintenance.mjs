import { boot, fresh, run } from "./model.mjs";
import { resolve } from "./shell.mjs";

// Carry forward a fictional machine label only. Never copy a learner's files.
export function latestMachine(exam) {
  if (
    exam?.phase !== "result" ||
    exam.mode !== "master" ||
    exam.assisted ||
    !exam.masters?.desktop ||
    !exam.masters?.laptop
  )
    return;
  const { file, desktop } = exam.scenario || {};
  if (
    /^(Atolye|Arsiv|Deneme)\d{1,2}\/not\.txt$/.test(file) &&
    ["Plasma", "GNOME", "Xfce"].includes(desktop)
  )
    return { path: file, desktop };
}
export const external = "/mnt/yedek/not.txt";
export function begin(guided = true, machine, random = Math.random) {
  const pc = fresh();
  pc.desktop = machine?.desktop || "Plasma";
  const code = 10 + Math.floor(random() * 90);
  const path = machine?.path || "Proje" + code + "/not.txt";
  const original =
    "Sunum " +
    code +
    " · " +
    ["Salı", "Çarşamba", "Perşembe"][code % 3] +
    " günü saat " +
    (10 + (code % 8)) +
    ".00";
  pc.dirs.push(path.split("/")[0]);
  pc.files[path] = original;
  pc.packages.push("sudo", "tree");
  pc.installed = pc.booted = true;
  return {
    pc,
    path,
    original,
    fromExam: !!machine,
    guided,
    log: [],
    mounted: false,
    message: "",
  };
}

export function step(s) {
  if (s.pc.pending) return "confirm";
  if (!s.read) return "read";
  if (!s.backup) return s.mounted ? "copy" : "attach";
  if (!s.verified) return "verify";
  if (!s.isolated) return "detach";
  if (!s.pc.review) return "news";
  if (!s.pc.updated) return "update";
  if (!s.installed) return "installed";
  if (!s.before) return "before";
  if (!s.pc.kernelUpgraded) return "reboot";
  if (!s.after) return "running";
  if (!s.damaged) return "incident";
  if (!s.rescued) {
    if (!s.mounted) return "reconnect";
    if (!s.inspected) return "inspect";
    if (!s.restored) return "restore";
    return "readBack";
  }
  return s.mounted ? "eject" : "done";
}
export function finished(s) {
  return (
    step(s) === "done" &&
    !!s.original &&
    s.pc.files[s.path] === s.original &&
    s.backup === s.original &&
    s.restored &&
    s.pc.reviewedUpdate &&
    s.before !== s.after &&
    s.installed === "linux " + s.after.replace("-arch", ".arch")
  );
}
const add = (s, line, output) => {
  s.log.push([line, output]);
  if (s.log.length > 16) s.log.shift();
};
function files(s, cmd, args) {
  const pc = s.pc,
    home = resolve(pc, "~/" + s.path),
    src = resolve(pc, args[0]),
    dest = resolve(pc, args[1]);
  const targetDir = home.slice(0, home.lastIndexOf("/"));
  if (cmd === "cmp") {
    if (
      !s.mounted ||
      !s.backup ||
      args.length !== 2 ||
      !(
        (src === home && dest === external) ||
        (src === external && dest === home)
      )
    ) {
      s.cmpCode = 2;
      return "cmp için asıl notun ve bağlı diskteki kopyanın yolunu yaz.";
    }
    s.cmpCode = s.backup === pc.files[s.path] ? 0 : 1;
    return s.cmpCode ? args.join(" ") + " differ: byte 1, line 1" : "";
  }
  if (cmd === "cd" && !args.length) {
    pc.cwd = "";
    return "";
  }
  if (cmd === "ls") {
    const path = resolve(
      pc,
      args.find((arg) => !arg.startsWith("-")),
    );
    if (path === "/mnt") return s.mounted ? "yedek" : "";
    if (path === "/mnt/yedek" && s.mounted) return s.backup ? "not.txt" : "";
  }
  if (
    (src.startsWith("/mnt/yedek") || dest.startsWith("/mnt/yedek")) &&
    !s.mounted
  )
    return "Yedek diski bağla. Bu provada /mnt/yedek ancak o zaman kullanılabilir.";
  if (cmd === "cd" && src === "/mnt/yedek" && args.length === 1) {
    pc.cwd = src;
    return "";
  }
  if (cmd === "ls" || cmd === "cd") return run(pc, [cmd, ...args].join(" "));
  if (cmd === "cat" && args.length === 1) {
    if (src === external && s.backup) {
      if (s.backup === s.original) {
        s.verified = true;
        if (s.damaged) s.inspected = true;
      }
      return s.backup;
    }
    if (src === home) {
      const text = run(pc, "cat " + home);
      if (text === s.original) {
        s.read = true;
        if (s.damaged && s.restored) s.rescued = true;
      }
      return text;
    }
    return "Bu çalışmada yalnız notunu ve onun harici kopyasını açabilirsin.";
  }
  if (cmd === "cp" && args.length === 2) {
    if (src === home && [external, "/mnt/yedek"].includes(dest)) {
      if (s.damaged || pc.files[s.path] !== s.original)
        return "Dur. Bozuk notu yedeğin üzerine yazmak sağlam kopyayı kaybettirir. Önce kaynağı, sonra hedefi yaz.";
      if (!s.read) return "Önce notun içeriğini aç ve kontrol et.";
      s.backup = pc.files[s.path];
      s.verified = false;
      return "";
    }
    if (src === external && [home, targetDir].includes(dest)) {
      if (!s.damaged)
        return "Asıl not hâlâ sağlam. Bu adımda hedef harici disk olmalı.";
      if (!s.inspected || s.backup !== s.original)
        return "Önce yedek diskteki notu okuyup içeriğini denetle.";
      pc.files[s.path] = s.backup;
      s.restored = true;
      return "";
    }
    return "Yolları kontrol et. cp önce kaynak dosyayı, sonra hedefi alır. Yalnız görevdeki iki konum kullanılabilir.";
  }
  return "Dosya yolunu kontrol et. Bir dosya açmak için cat, kopyalamak için cp kullan.";
}
function command(s, line) {
  const pc = s.pc;
  if (pc.pending) {
    if (!/^(y|yes|n|no|)$/i.test(line))
      return "Önce bekleyen işlemi y ile onayla veya n ile iptal et.";
    return run(pc, line);
  }
  const cmpCode = s.cmpCode;
  delete s.cmpCode;
  if (line === "echo $?")
    return cmpCode === undefined
      ? "Bu ders yalnız cmp komutunun hemen sonraki çıkış kodunu gösterir."
      : String(cmpCode);
  if (line === "help")
    return "pwd  ls  cd  cat  cp  cmp  echo $?  sudo  pacman  uname  systemctl  reboot  clear";
  if (line === "pwd") return run(pc, line);
  if (line === "uname -r") {
    const v = run(pc, line);
    if (pc.kernelUpgraded) s.after = v;
    else if (pc.updated) s.before = v;
    return v;
  }
  if (line === "pacman -Q linux") {
    const v = run(pc, line);
    if (pc.updated) s.installed = v;
    return v;
  }
  if (/^(sudo )?pacman -Sy( \w+)?$/.test(line)) return run(pc, line);
  if (/^(sudo )?pacman -Syu$/.test(line)) {
    if (!s.isolated || !pc.review)
      return "Bu derste önce doğrulanmış yedeği ayır ve örnek Arch haberini oku.";
    return run(pc, line);
  }
  const [cmd, ...args] = line.split(" ");
  if (["cat", "cp", "ls", "cd", "cmp"].includes(cmd))
    return files(s, cmd, args);
  return "Komut bu dersin dışında. Desteklenen komut adları için help yaz.";
}
export function act(s, action, raw = "") {
  const next = step(s);
  s.message = "";
  if (next === "done") return;
  if (action === "hint") {
    s.guided = true;
    return;
  }
  if (action === "command") {
    const line = raw.trim().replace(/\s+/g, " ");
    if (!s.pc.pending) {
      if (line === "clear") {
        s.log = [];
        delete s.cmpCode;
        return;
      }
      if (
        [
          "systemctl reboot",
          "reboot",
          "sudo reboot",
          "sudo systemctl reboot",
        ].includes(line)
      )
        return act(s, "reboot");
      if (!line) return;
    }
    const confirmation = !!s.pc.pending;
    const output = command(s, line);
    add(s, (confirmation ? "[Y/n] " : "$ ") + line, output);
    return;
  }
  if (s.pc.pending) {
    s.message = "Terminal onay bekliyor. İşlem bitmeden devam edemezsin.";
    return;
  }
  if (action === "attach" && ["attach", "reconnect"].includes(next)) {
    s.mounted = true;
    add(s, "YEDEK", "Harici disk /mnt/yedek konumuna bağlandı.");
  } else if (action === "detach" && ["detach", "eject"].includes(next)) {
    if (s.pc.cwd === "/mnt/yedek") s.pc.cwd = "";
    s.isolated = true;
    s.mounted = false;
    add(s, "YEDEK", "Bekleyen yazma işlemleri tamamlandı. Disk ayrıldı.");
  } else if (action === "news" && next === "news") {
    s.pc.review = true;
    add(
      s,
      "Arch haberleri · Örnek",
      "Bu güncelleme için ek işlem gerekmiyor. Yeni çekirdek paketini kurduktan sonra yeniden başlat.",
    );
  } else if (action === "reboot" && next === "reboot") {
    boot(s.pc);
    s.log = [];
    add(
      s,
      "Arch Linux",
      "Sanal bilgisayar yeniden başladı. ada hesabıyla " +
        s.pc.desktop +
        " oturumu açıldı.",
    );
  } else if (action === "incident" && next === "incident") {
    s.damaged = true;
    s.pc.files[s.path] = "Taslak · Tarih silindi";
    add(
      s,
      "Bir gün sonra",
      "Notlar uygulamasında eski taslağı yanlışlıkla notunun üzerine kaydettin. Güncelleme dosyayı değiştirmedi.",
    );
  } else
    s.message =
      "Önce ekrandaki görevi tamamla. Henüz bir değişiklik yapılmadı.";
}
