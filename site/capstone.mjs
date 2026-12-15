// Repeatable tasks and randomized cases run on the same isolated installer model.
import {
  drawCase,
  part,
  practicePC,
  diskReport,
  mountReport,
  vmSteps,
} from "./mastery.mjs";
import {
  initInstaller,
  mountInstaller,
  installerChecks,
} from "./installer.mjs";
import { drivers } from "./graphics.mjs";
import { resolve as resolvePath } from "./shell.mjs";
import { fresh, run, promptPath } from "./model.mjs";

const machines = {
  desktop: {
    name: "Masaüstü",
    hardware: "amd",
    graphics: "amd",
    network: "wired",
    equipment: "AMD Ryzen · Radeon RX 6600 · Ethernet",
    desktop: "Plasma",
    login: "plasma-login-manager",
    driver: "Radeon için açık kaynaklı sürücü",
  },
  laptop: {
    name: "Dizüstü",
    hardware: "intel",
    graphics: "nvidia",
    family: "demo",
    network: "wifi",
    equipment: "Intel Core · GeForce RTX 4060 · Wi-Fi",
    desktop: "GNOME",
    login: "gdm",
    driver: "NVIDIA’nın açık çekirdek modülü (Turing+)",
  },
};
const current = (s) => s.scenario || machines[s.profile];
const activeDisk = (s) => s.scenario?.storage?.target;
const device = (s) =>
  activeDisk(s) ? "/dev/" + activeDisk(s).name : "/dev/nvme0n1";
const filename = (s) => current(s).file || "Proje/kuruldu.txt";
const nic = (s) => current(s).nic || (wifi(s) ? "wlan0" : "enp1s0");
const ssid = (s) => current(s).ssid || "Atolye";
const gpu = (s) => current(s).gpu || (wifi(s) ? "nvidia" : "open");
const modes = {
  learn: "Öğreniyorum",
  practice: "Pratik yapıyorum",
  master: "Ustalık sınavı",
};
const mode = (s) => (Object.hasOwn(modes, s.mode) ? s.mode : "practice");
const wifi = (s) => current(s)?.network === "wifi";
const firmware = "cat /sys/firmware/efi/fw_platform_size";
const video = "lspci -k -d ::03xx";
const liveChecks = [
  ["efi", "UEFI bit sayısını oku"],
  ["disk", "Disklerin adını, modelini ve boyutunu birlikte listele"],
  ["time", "Saatin eşitlendiğini kontrol et"],
  ["ping", "archlinux.org adresinden ping yanıtı al"],
];
const writing = (s) =>
  ["countdown", "interrupt", "result", "unlock", "chroot"].includes(s.ai.page);
const stages = {
  boot: "Açılış",
  medium: "Açılış",
  live: "Canlı USB",
  identify: "Hangi bölümü koruyacaksın?",
  blocked: "Yazma işlemi durduruldu",
  verify: "Hangi diskten açıldın?",
  install: "Archinstall",
  report: "Kurulum raporu",
  eject: "Canlı USB",
  restart: "Yeniden başlatma",
  login: "Oturum açma",
  session: "İlk oturum",
  result: "Sonuç",
};

function resetAttempt(s) {
  const { passed = {}, masters = {}, previousTarget, vm = 0 } = s;
  const oldMode = mode(s);
  for (const key of Object.keys(s)) delete s[key];
  Object.assign(s, { passed, masters, previousTarget, vm, mode: oldMode });
}
export function startChallenge(s, profile, options = {}) {
  if (!Object.hasOwn(machines, profile))
    throw new RangeError("Bilinmeyen bilgisayar");
  resetAttempt(s);
  if (options.mode && Object.hasOwn(modes, options.mode)) s.mode = options.mode;
  const draw =
    s.mode === "master" || (s.mode === "learn" && !options.machine)
      ? drawCase(profile, options.random, s.previousTarget)
      : null;
  const personal = !draw && options.machine && practicePC(options.machine);
  const scenario = { ...machines[profile], ...(draw || personal || {}) };
  if (draw) s.previousTarget = draw.storage.target.name;
  Object.assign(s, {
    scenario,
    profile,
    phase: "boot",
    live: {},
    proof: {},
    history: [],
    online: scenario.network !== "wifi" && scenario.fault !== "cable",
    ntp: scenario.fault !== "ntp",
    assisted: s.mode === "learn" || !!personal,
    personal: !!personal,
  });
}
function pass(s) {
  s.phase = "result";
  if (s.assisted) return;
  const master = mode(s) === "master";
  const victories = master ? s.masters : s.passed;
  if (victories[s.profile]) return;
  victories[s.profile] = true;
  if (victories.desktop && victories.laptop)
    return master ? "mastery" : "capstone";
}

function installation(s) {
  const c = s.ai?.config || { kernels: [] },
    m = current(s);

  return [
    [
      (activeDisk(s)?.serial || "BOS-SSD") +
        " · Şifresiz ext4, ayrı ev bölümü yok",
      c.disk === device(s) && c.fs === "ext4" && !c.home && !c.encrypt,
    ],
    [
      "Bilgisayar adı archlinux, ada hesabı ve sudo izni",
      c.hostname === "archlinux" && c.user === "ada" && c.sudo,
    ],
    [
      "Standart linux çekirdeği",
      c.kernels.length === 1 && c.kernels[0] === "linux",
    ],
    [
      m.desktop + " ve " + m.login,
      c.desktop === m.desktop && c.greeter === m.login,
    ],
    [
      m.driver,
      gpu(s) === "open"
        ? [drivers.open, drivers[m.graphics]].includes(c.driver)
        : c.driver === drivers[gpu(s)],
    ],
    ["NetworkManager", ["nm", "nm_iwd"].includes(c.network)],
    [
      "İstanbul saati, otomatik eşitleme",
      c.zone === "Europe/Istanbul" && c.ntp,
    ],
  ];
}
export function objectives(s) {
  if (s.phase === "session") {
    const p = s.proof;
    return [
      ["Hesap adını göster", p.user],
      ["Kök bölümün hangi aygıta bağlı olduğunu göster", p.mount],
      ["Görüntü aygıtının etkin sürücüsünü göster", p.graphics],
      ["Ağa bağlı ol", s.pc.online],
      [
        "tree paketinin kurulu sürümünü sorgula",
        s.pc.packages.includes("tree") && p.tree,
      ],
      [
        "Evinde " + filename(s) + " dosyasını oluştur ve klasörü listele",
        Object.hasOwn(s.pc.files, filename(s)) && p.file,
      ],
    ];
  }
  const checks = liveChecks.map(([id, t]) => [t, s.live[id]]);
  if (activeDisk(s)) {
    checks.push([
      "Seri numaralarını ve bölümleri incele",
      s.live.serial && s.live.fs,
    ]);
    if (s.phase === "report") checks.push(["Arşivi doğrula", s.live.protected]);
  }
  return s.phase === "report" ? [...checks, ...installation(s)] : checks;
}

function remember(s, cmd, output) {
  s.history.push([cmd, output]);
  s.history = s.history.slice(-14);
}
const unknown =
  "Bu kullanım simülasyonun komut kümesinde yok. help ile desteklenen komut adlarını görebilirsin.";
function launch(s) {
  if (!s.ai) {
    s.ai = initInstaller({}, current(s));
    s.ai.hints = mode(s) === "learn" || s.personal;
  }
  s.phase = "install";
}
function liveCommand(s, cmd) {
  const m = current(s);
  if (cmd === "archinstall" && !s.iwd) {
    if (!s.online)
      return remember(
        s,
        cmd,
        "error: failed to synchronize all databases\nCould not resolve host",
      );
    if (m.storage && !s.live.protected) {
      if (!s.live.serial || !s.live.fs || !s.live.disk)
        return remember(
          s,
          cmd,
          "Prova denetimi · Disklerin adını, modelini, boyutunu, seri numarasını ve dosya sistemlerini incele. Henüz kurucu açılmadı.",
        );
      s.phase = "identify";
      return;
    }
    launch(s);
    return;
  }
  if (cmd === "iwctl") {
    s.iwd = true;
    return remember(s, cmd, "NetworkConfigurationEnabled: disabled");
  }
  if (s.iwd || cmd.startsWith("iwctl ")) {
    const part = s.iwd ? cmd : cmd.slice(6);
    let out;
    if (part === "exit" || part === "quit") {
      s.iwd = false;
      out = "root@archiso ~ #";
    } else if (part === "help") out = "device · station · exit";
    else if (!wifi(s)) out = "No wireless device";
    else if (part === "device list")
      out = "Name     Powered   Mode\n" + nic(s) + "    on        station";
    else if (part === "station " + nic(s) + " scan") out = "";
    else if (part === "station " + nic(s) + " get-networks")
      out = "Network   Security    Signal\n" + ssid(s) + "    psk         ****";
    else if (part === "station " + nic(s) + " connect " + ssid(s)) {
      s.online = true;
      out = "Örnek parola kullanıldı.\nConnected to " + ssid(s);
    } else if (part === "station " + nic(s) + " show")
      out = s.online
        ? "State  connected\nConnected network  " + ssid(s)
        : "State  disconnected";
    else
      return remember(
        s,
        "[iwd]",
        "Invalid command or network · Özel bilgilerini yazma.",
      );
    return remember(s, cmd, out);
  }
  let output;

  if (cmd === "help")
    output =
      "loadkeys  cat  lsblk  lscpu  lspci  ip  iwctl  ping  timedatectl  archinstall  clear";
  else if (cmd === firmware) {
    output = "64";
    s.live.efi = true;
  } else if (/^timedatectl set-ntp (true|1|yes|on)$/.test(cmd)) {
    s.ntp = true;
    output = "";
  } else if (/^timedatectl( status)?$/.test(cmd)) {
    output =
      "Time zone: UTC\nSystem clock synchronized: " +
      (s.online && s.ntp !== false ? "yes" : "no") +
      "\nNTP service: " +
      (s.ntp === false ? "inactive" : "active");
    if (s.online && s.ntp !== false) s.live.time = true;
  } else if (/^lsblk(?: -f| (?:-o |--output[= ])[a-zA-Z,]+)?$/.test(cmd)) {
    const line = cmd.replace(/--output[= ]/, "-o ");
    output = m.storage ? diskReport(m.storage, line) : run(fresh(), line);
    if (m.storage) {
      const { target, reserve } = m.storage;
      const cols = output.split("\n")[0].trim().split(/\s+/);
      if (cols.includes("NAME")) {
        if (cols.includes("SIZE") && cols.includes("MODEL")) s.live.disk = true;
        if (output.includes(target.serial) && output.includes(reserve.serial))
          s.live.serial = true;
        if (cols.includes("FSTYPE") && output.includes("ntfs"))
          s.live.fs = true;
      }
    } else if (
      output.includes("BOS-SSD") &&
      output.includes("128G") &&
      output.includes("nvme0n1")
    )
      s.live.disk = true;
    if (!output.includes(device(s).slice(5)))
      return remember(s, "lsblk", output);
  } else if (/^ping(?: -c ?[1-9])? archlinux\.org$/.test(cmd)) {
    const n = cmd.match(/\d/)?.[0] || 3;
    output = s.online
      ? "--- archlinux.org ping statistics ---\n" +
        n +
        " packets transmitted, " +
        n +
        " received, 0% packet loss"
      : "ping: archlinux.org: Temporary failure in name resolution";
    if (s.online) s.live.ping = true;
  } else if (/^ip (link|a|addr|address)( show)?$/.test(cmd)) {
    if (m.fault === "cable") s.faultSeen = true;
    output = run(
      { ...fresh(), interface: nic(s), online: s.online },
      cmd.replace(/^ip (a|address) show$/, "ip addr show"),
    );
  } else if (["lscpu", video, "lspci -k"].includes(cmd))
    output = run(
      { ...fresh(), configuration: { ...current(s), gpu: "open" } },
      cmd === "lscpu" ? cmd : video,
    );
  else if (/^loadkeys (us|trq|trf)$/.test(cmd)) output = "";
  else return remember(s, "#", unknown);
  remember(s, cmd, output);
}

// Only a completed installer may reach the handover. The report is an exam
// feature, not a promise that a real Arch installer would protect the user.
export function handover(s) {
  if (
    s.phase !== "install" ||
    s.ai?.page !== "done" ||
    installerChecks(s.ai.config, s.ai.storage).errors.length
  )
    return;
  if (s.ai.unsafe) s.assisted = true;
  s.phase = "report";
  if (objectives(s).some(([, passed]) => !passed)) return;
  s.history = [];
  s.phase = s.ai.mode === "reboot" ? "restart" : "eject";
}
function signIn(s) {
  const m = current(s);
  s.pc = {
    ...fresh(),
    booted: true,
    installed: true,
    online: !wifi(s),
    review: true,
    desktop: m.desktop,
    interface: nic(s),
    configuration: { ...m, gpu: gpu(s) },
    packages: [
      "base",
      "linux",
      "pacman",
      "pciutils",
      "networkmanager",
      "sudo",
      { GNOME: "gnome-shell", Plasma: "plasma-desktop", Xfce: "xfce4-session" }[
        m.desktop
      ],
      ...(gpu(s) === "nvidia" ? ["nvidia-open", "nvidia-utils"] : ["mesa"]),
      ...(m.graphics === "hybrid" && gpu(s) === "nvidia" ? ["mesa"] : []),
      ...s.ai.config.packages.filter((k) =>
        ["tree", "nano", "firefox"].includes(k),
      ),
    ],
  };
  s.phase = "session";
  s.history = [];
}
function sessionCommand(s, cmd) {
  const pc = s.pc,
    p = s.proof;
  const pending = !!pc.pending;
  const { storage } = current(s);
  const [dir, leaf] = filename(s).split("/");
  let out;
  if (pending) {
    if (!/^(y|yes|n|no|)$/i.test(cmd))
      return remember(s, "[Y/n]", "y veya n bekleniyor.");
    out = run(pc, cmd);
    if (!pc.packages.includes("tree")) p.tree = false;
  } else if (cmd === "help")
    out =
      "whoami  id  hostname  pwd  lsblk  findmnt  df  timedatectl  ls  cd  mkdir  touch  tree  lspci  lscpu  nmcli  ping  sudo  pacman  clear";
  else if (cmd === "hostname") out = pc.hostname || "archlinux";
  else if (
    storage &&
    (["findmnt", "findmnt /", "findmnt -no SOURCE /", "df -h"].includes(cmd) ||
      /^lsblk(?: -f| -o [a-zA-Z,]+)?$/.test(cmd))
  ) {
    out = mountReport(storage, cmd);
    if (out.includes(part(storage.target.name, 2)) && out.includes("/"))
      p.mount = true;
  } else if (
    /^(whoami|id|pwd|timedatectl( status)?|lspci -k|lscpu|df -h|findmnt( \/)?|lsblk( -f)?|nmcli (dev|device) status|ping -c [1-9] archlinux\.org)$/.test(
      cmd,
    ) ||
    cmd === "findmnt -no SOURCE /" ||
    cmd === video
  ) {
    out = run(
      pc,
      cmd === "lspci -k" ? video : cmd === "findmnt" ? "findmnt /" : cmd,
    );
    if (cmd.startsWith("nmcli ")) out = out.replace("Atolye", ssid(s));
    if (cmd === "whoami" || cmd === "id") p.user = true;
    if (!storage && out.includes("nvme0n1p2") && out.includes("/"))
      p.mount = true;
    if (
      (cmd === video || cmd === "lspci -k") &&
      out.includes("Kernel driver in use:")
    )
      p.graphics = true;
  } else if (
    /^(sudo )?pacman -(S|Syu|Q|Qi|R|Ss|Si|Qq) tree$/.test(cmd) ||
    /^(sudo )?pacman -Sy( tree)?$/.test(cmd) ||
    /^pacman -Q( nvidia-open| nvidia-utils| linux| networkmanager)?$/.test(
      cmd,
    ) ||
    cmd === "sudo pacman -Syu"
  ) {
    out = run(pc, cmd);
    if (
      /^(sudo )?pacman -Q(i? tree)?$/.test(cmd) &&
      pc.packages.includes("tree") &&
      out.includes("tree")
    )
      p.tree = true;
  } else if (
    /^(mkdir|touch|ls|cd|tree)( -p| -la| -al| -l| -a)?( [~a-zA-Z0-9./]+)?$/.test(
      cmd,
    ) &&
    cmd
      .split(" ")
      .slice(1)
      .every(
        (arg) =>
          arg.startsWith("-") ||
          arg
            .split("/")
            .every((piece) =>
              [
                "",
                "~",
                "home",
                "ada",
                "..",
                ".",
                dir,
                leaf,
                "Proje",
                "kuruldu.txt",
              ].includes(piece),
            ),
      )
  ) {
    // The exam shell cannot remove a misplaced file or folder.
    const [program, ...args] = cmd.split(" ");
    const target = resolvePath(
      pc,
      args.find((arg) => !arg.startsWith("-")),
    );
    const folder = resolvePath(pc, "~/" + dir);
    const expected = resolvePath(pc, "~/" + filename(s));
    if (cmd.startsWith("touch ") && target === folder)
      return remember(
        s,
        cmd,
        "Bu görevde " +
          dir +
          " bir klasör. Klasör oluşturmak için mkdir, boş dosya için touch kullan.",
      );
    if (
      cmd.startsWith("mkdir ") &&
      (target === expected || target.startsWith(expected + "/"))
    )
      return remember(
        s,
        cmd,
        "Bu görevde " + leaf + " bir dosya. Klasörün içinde touch ile oluştur.",
      );
    out = run(pc, cmd);
    if (
      (program === "ls" || program === "tree") &&
      Object.hasOwn(pc.files, filename(s)) &&
      out.includes(leaf) &&
      (target === folder ||
        (program === "tree" &&
          (target === "/" || folder.startsWith(target + "/"))))
    )
      p.file = true;
  } else return remember(s, "$", unknown);
  remember(s, cmd, out);
}
export function challengeAction(s, action, value = "") {
  s.message = "";
  if (action === "assist" && s.phase !== "result") {
    s.assisted = true;
    return;
  }
  if (action === "command") {
    const cmd = value.trim().replace(/\s+/g, " ");
    if (cmd === "clear" && !s.pc?.pending) {
      s.history = [];
      return;
    }
    if (!cmd && !s.pc?.pending) return;
    if (s.phase === "live") liveCommand(s, cmd);
    if (s.phase === "eject") {
      if (["reboot", "systemctl reboot"].includes(cmd)) s.phase = "restart";
      else remember(s, "#", unknown);
    }
    if (s.phase === "session") sessionCommand(s, cmd);
    return;
  }
  switch (s.phase) {
    case "boot":
      if (action === "usb") s.phase = "medium";
      else
        s.message =
          action === "legacy"
            ? "Legacy BIOS kipi seçildi. Bu sınavda yalnızca 64 bit UEFI kurulumu desteklenir."
            : "No bootable device · Burada çalışacak bir sistem yok. Açılış menüsüne döndün.";
      break;
    case "medium":
      if (action === "medium") s.phase = "live";
      else s.phase = "boot";
      break;
    case "live":
      if (action === "cable" && current(s).fault === "cable" && s.faultSeen) {
        s.online = true;
        s.message =
          "Kablo takıldı. Adresin ve ağ erişiminin geldiğini kontrol et.";
      }
      break;
    case "identify":
      if (action === "backLive") s.phase = "live";
      else if (action.startsWith("archive-")) {
        const { reserve } = current(s).storage;
        if (action !== "archive-" + part(reserve.name, 1)) {
          s.phase = "blocked";
          s.assisted = true;
          return;
        }
        s.live.protected = true;
        launch(s);
      }
      break;
    case "blocked":
      if (action === "review") s.phase = "live";
      break;
    case "verify":
      if (action === "backSession") s.phase = "session";
      else if (action.startsWith("root-")) {
        if (action === "root-" + part(activeDisk(s).name, 2)) return pass(s);
        s.phase = "session";
        s.proof.mount = false;
        s.message =
          "Seçtiğin bölüm kök bölümle uyuşmuyor. Bağlandığı yeri tekrar göster ve kontrol et.";
      }
      break;
    case "report":
      if (action === "restore") {
        Object.assign(s.ai, {
          page: "main",
          cursor: 0,
          mode: "",
          filter: "",
          marked: [],
          message: "",
        });
        s.phase = "live";
      }
      break;
    case "restart":
      if (action === "remove") s.removed = true;
      else if (!s.removed)
        s.message =
          "USB önde kaldı. Bu örnekte açılış yeniden kurulum menüsüne döndü.";
      else if (action === "internal") s.phase = "login";
      else s.message = "No bootable device";
      break;
    case "login":
      if (action === "login") signIn(s);
      break;
    case "session":
      if (action === "join" && wifi(s)) s.pc.online = true;
      if (action === "deliver") {
        if (s.pc.pending) {
          s.message = "Terminalde tamamlanmayı bekleyen işlem var.";
          return;
        }
        if (objectives(s).some(([, ok]) => !ok)) {
          s.message =
            "Eksik kanıt var. Görev listesini kontrol et. Bu sistemde çalışmaya devam edebilirsin.";
          return;
        }
        if (activeDisk(s)) {
          s.phase = "verify";
          return;
        }
        return pass(s);
      }
  }
}

const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (id, title, kind = "") =>
  `<button type="button" class="${kind}" data-final="${esc(id)}">${esc(title)}</button>`;
const goalList = (s) =>
  `<ul class="finalGoals">${objectives(s)
    .map(
      ([label, ok]) =>
        `<li class="${ok ? "verified" : ""}"><b aria-label="${ok ? "Tamamlandı" : "Bekliyor"}">${ok ? "✓" : "○"}</b> ${esc(label)}</li>`,
    )
    .join("")}</ul>`;
const marks = (s) => (mode(s) === "master" ? s.masters : s.passed);
const count = (s) => Number(!!marks(s)?.desktop) + Number(!!marks(s)?.laptop);
const modeNotes = {
  learn:
    "Önce açılış yolunu birlikte izle. Her adımın nedenini oku, önerilen komutu çalıştır ve ekranın nasıl değiştiğine bak. Bu turda puan yok.",
  practice:
    "Hazır USB’den ilk oturuma kadar iki bilinen bilgisayarda çalış. Çözümleri veya F1 yardımını açarsan yalnız o tur alıştırma sayılır.",
  master:
    "Her turda hedef disk değişir. Donanım ve arıza rastgele seçilir. İki bilgisayarı da yardım almadan kur. Türkçe menü serbest. F1 yardımı, çözüm düğmesi, arşivi yanlış tanımak veya yanlış diski onaylamak o turu alıştırmaya çevirir.",
};
function modeSelector(s) {
  return (
    '<div class="finalModes" role="group" aria-label="Çalışma biçimi">' +
    Object.entries(modes)
      .map(
        ([id, label]) =>
          '<button data-final="mode-' +
          id +
          '" aria-pressed="' +
          (id === mode(s)) +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    "</div><p>" +
    modeNotes[mode(s)] +
    "</p>"
  );
}
function inventory(s) {
  const disk = current(s).storage;
  return disk
    ? '<div class="finalInventory"><strong>İş emri · ' +
        esc(disk.target.model) +
        " · " +
        esc(disk.target.size) +
        " GiB</strong><span>Silme izni yalnız <b>" +
        esc(disk.target.serial) +
        "</b> seri numaralı boş disk için verilmiş.</span><span><b>" +
        esc(disk.reserve.serial) +
        "</b> içindeki ARSIV bölümünü koru.</span></div>"
    : "Yalnızca 128 GiB BOS-SSD silinebilir. ARSIV korunacak.";
}
function profiles(s) {
  const master = mode(s) !== "practice";
  return `<div class="finalChoices">${Object.entries(machines)
    .map(
      ([id, m]) => `
 <button type="button" data-final="${esc(id)}">
 <svg aria-hidden="true" viewBox="0 0 66 52" stroke="currentColor" fill="none" stroke-width="2.6" stroke-linejoin="round"><rect x="9" y="4" width="48" height="34" rx="3" fill="#d6edff"/>
 <path d="M12 32l14-16 9 10 6-7 13 13" fill="#90cff8"/>
 <path d="${id === "desktop" ? "M32 38v8M20 46h26" : "M9 38l-6 7h60l-6-7z"}"/></svg>
 <strong>${esc(m.name)}${master ? "" : " · " + m.desktop}</strong><span>${master ? (id === "laptop" ? "Wi-Fi · Yeni bilgisayar" : "Ethernet · Yeni bilgisayar") : m.equipment}</span>
 <em>${mode(s) === "learn" ? "Birlikte kur →" : marks(s)?.[id] ? "✓ Geçtin · Tekrar dene" : master ? "Yeni sınav başlat →" : "Çalışmaya başla →"}</em></button>`,
    )
    .join("")}</div>`;
}
function brief(s) {
  const m = current(s);
  return `<details class="finalBrief"><summary>Kurulum hedefleri · ${esc(m.name)}</summary>
 <p>${esc(m.equipment)}. ${wifi(s) ? "Ağ adı " + esc(ssid(s)) + ". Örnek parola otomatik girilir." : ""}</p>${inventory(s)}
 <ul>${installation(s)
   .map(([label]) => `<li>${esc(label)}</li>`)
   .join("")}</ul>
 <p>Diğer ayarlar sana kalmış. Türkçe menü seçebilirsin. F1 ile yardım açarsan bu tur alıştırmaya dönüşür.</p></details>`;
}
const description = {
  boot: "Doğrulanmış bir Arch USB’si takılı. Bilgisayarı 64 bit UEFI ile başlat. İçinde dosya olan ARSIV diskine dokunma.",
  medium: "USB’deki menü açıldı. Kuruluma başlayacağın canlı sistemi çalıştır.",
  identify:
    "Seri numaralarını iş emriyle karşılaştır. ARSIV hangi bölümde? Korunacak bölümü seç. Bu kontrol provaya özgü. Gerçek kurucunun hatanı durduracağına güvenme.",
  blocked:
    "İş emrindeki arşivle seçtiğin bölüm eşleşmedi. Diske hiçbir şey yazılmadı. Bu tur alıştırmaya dönüştü. Tekrar inceleyebilir veya yeni sınav için turu sıfırlayabilirsin.",
  verify:
    "Kök bölümü açılış dosyalarının bulunduğu bölümden nasıl ayırdığını kendi sözlerinle açıkla. Ardından kök bölümü seç. Emin değilsen terminale dön.",
  live: "Denetimleri istediğin sırayla yap. Ardından Archinstall’ı başlat. Komut adlarını görmek için help yaz.",
  eject:
    "Kurulum bitti, USB’deki komut satırına döndün. Bilgisayarı yeniden başlat.",
  restart: "Yeni kurduğun sistemi aç. Bu bilgisayar önce USB’ye bakıyor.",
  login: "Kurduğun kullanıcıyla giriş yap. Gerçek parolanı kullanma.",
  session:
    "Yeni oturumda aşağıdaki kanıtları topla. Komut adlarını görmek için help yaz. Hazır olduğunda sonucu gönder.",
  report:
    "Kurulum bitti ancak bazı hedefler eksik. Sanal diski geri alıp ayarlarını kaybetmeden eksikleri düzeltebilirsin. Gerçek diskte bu geri alma seçeneği yok.",
};
function guide(s) {
  if (!s.assisted) return button("assist", "Çözümü göster · Alıştırmaya geç");
  let steps = [];
  const [dir] = filename(s).split("/");
  if (s.phase === "live")
    steps = s.iwd
      ? [
          "device list",
          "station " + nic(s) + " scan",
          "station " + nic(s) + " get-networks",
          "station " + nic(s) + " connect " + ssid(s),
          "exit",
        ]
      : [
          firmware,
          ...(activeDisk(s)
            ? ["lsblk -o NAME,SIZE,MODEL,SERIAL", "lsblk -f"]
            : ["lsblk -o NAME,SIZE,MODEL"]),
          ...(current(s).fault === "cable" && !s.online ? ["ip link"] : []),
          ...(wifi(s) && !s.online ? ["iwctl"] : []),
          "ping -c 3 archlinux.org",
          ...(s.ntp === false ? ["timedatectl set-ntp true"] : []),
          "timedatectl",
          "archinstall",
        ];
  if (s.phase === "eject") steps = ["reboot"];
  if (s.phase === "session")
    steps = s.pc.pending
      ? ["y", "n"]
      : [
          "whoami",
          "findmnt /",
          video,
          "sudo pacman -S tree",
          "pacman -Q tree",
          "cd",
          "mkdir " + dir,
          "touch " + filename(s),
          "ls " + dir,
        ];
  return `<details class="finalTips" ${mode(s) === "learn" ? "open" : ""}><summary>Örnek komutları aç</summary><p>Bir örneğe dokun, satırı kontrol et ve Enter’a bas. ${s.phase === "session" ? "Gerekirse önce yukarıdan ağa bağlan." : ""}</p>${steps.map((t) => `<button type="button" data-fill="${esc(t)}">${esc(t)}</button>`).join("")}</details>`;
}
function consoleView(s) {
  const session = s.phase === "session",
    pending = s.pc?.pending;
  const label = session
    ? {
        GNOME: "GNOME · Console",
        Plasma: "Plasma · Konsole",
        Xfce: "Xfce · Terminal",
      }[current(s).desktop]
    : "Arch Linux · tty1";
  const ps = pending
    ? "[Y/n]"
    : session
      ? "[ada@archlinux " + promptPath(s.pc) + "]$"
      : s.iwd
        ? "[iwd]#"
        : "root@archiso ~ #";
  const log = s.history
    .map(([cmd, out]) => `<b>› ${esc(cmd)}</b>\n${esc(out)}`)
    .join("\n");
  return `<div class="finalScreen"><div class="finalTitle">${label}<span>${(session ? s.pc.online : s.online) ? "● Bağlı" : "○ Ağ yok"}</span></div>
 ${session && wifi(s) && !s.pc.online ? button("join", "Wi-Fi · " + ssid(s) + " ağına bağlan") : ""}
 ${s.phase === "live" && current(s).fault === "cable" && !s.online && s.faultSeen ? button("cable", "Ethernet kablosunu tak") : ""}
 <pre role="log" tabindex="0" aria-label="Terminal çıktısı">${log || (session ? "Arch Linux · " + esc(current(s).desktop) : s.phase === "eject" ? "Installation completed." : "Arch Linux install medium (x86_64)\nTo install Arch Linux follow the installation guide.")}</pre>
 <form><label for="finalCmd">${esc(ps)}</label><input id="finalCmd" aria-label="Sanal terminal" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="110"><button>Enter ↵</button></form></div>`;
}
function computer(s) {
  const m = current(s);
  switch (s.phase) {
    case "boot":
      return `<div class="finalScreen finalBoot"><strong>Please select boot device</strong>${button("blank", activeDisk(s) ? activeDisk(s).model + " · " + activeDisk(s).size + " GiB" : "NVMe · BOS-SSD 128 GB")}${button("usb", "UEFI: ATOLYE USB")}${button("legacy", "USB: ATOLYE USB (Legacy)")}</div>`;
    case "medium":
      return `<div class="finalScreen finalBoot"><strong>Arch Linux</strong>${button("medium", "Arch Linux install medium (x86_64, UEFI)")}${button("firmware", "Reboot Into Firmware Interface")}</div>`;
    case "restart":
      return `<div class="finalScreen finalBoot"><strong>Boot Manager</strong>${s.removed ? "USB bağlantısı kesildi." : button("remove", "USB belleği çıkar")}${button("internal", "Arch Linux · " + (activeDisk(s)?.model || "BOS-SSD"))}</div>`;
    case "login":
      return `<div class="finalScreen finalLogin"><span>${esc(m.login)} · ${esc(m.desktop)}</span><strong>ada</strong>${button("login", "Örnek parolayla oturum aç")}</div>`;
    case "identify": {
      const { storage } = m;
      const rows = storage.order
        .map((name) =>
          button("archive-" + part(name, 1), "/dev/" + part(name, 1)),
        )
        .join("");
      return (
        '<div class="finalScreen finalBoot"><strong>lsblk · Gözlem kaydın</strong><pre>' +
        esc(
          storage.order
            .map((name) => {
              const disk = [storage.target, storage.reserve, storage.usb].find(
                (d) => d.name === name,
              );
              return (
                name +
                "   " +
                disk.serial +
                "\n" +
                (disk === storage.target
                  ? ""
                  : disk === storage.reserve
                    ? "└─" + part(name, 1) + "  ntfs  ARSIV\n"
                    : "├─" +
                      part(name, 1) +
                      "  iso9660  ARCH_USB\n└─" +
                      part(name, 2) +
                      "  vfat  ARCHISO_EFI\n")
              );
            })
            .join(""),
        ) +
        "</pre>" +
        rows +
        button("backLive", "Emin değilim · Terminale dön") +
        "</div>"
      );
    }
    case "blocked":
      return button("review", "Terminalde tekrar incele", "finalPrimary");
    case "verify": {
      const { storage } = m;
      const rows = storage.order
        .filter((k) => k !== storage.usb.name)
        .flatMap((name) =>
          name === storage.target.name
            ? [part(name, 1), part(name, 2)]
            : [part(name, 1)],
        );
      if (storage.target.serial.at(-1) % 2 === 1) rows.reverse();
      return (
        '<div class="finalScreen finalBoot"><strong>Hangi bölüm / konumuna bağlı?</strong>' +
        rows.map((name) => button("root-" + name, "/dev/" + name)).join("") +
        button("backSession", "Terminale geri dön") +
        "</div>"
      );
    }
    case "report":
      return `<div>${goalList(s)}${button("restore", "Sanal diski geri al ve düzelt", "finalPrimary")}</div>`;
    default:
      return consoleView(s);
  }
}
function coach(s) {
  if (!s.assisted) return "";
  const tips = {
    boot: "UEFI, cihazın açılış yazılımıdır. Boş iç diskte sistem yok. Bu yüzden ATOLYE USB’nin UEFI satırını seç.",
    medium:
      "Install medium, RAM’de çalışan geçici Arch ortamıdır. İlk satırı açmak diski silmez.",
    eject:
      "reboot ile bilgisayarı yeniden başlatırsın. USB takılı kalırsa aynı geçici ortama dönebilirsin.",
    restart:
      "USB’yi çıkar. Arch Linux girişini seç. Böylece iç diskten açıldığını sınarsın.",
    login:
      "ada günlük kullanıcıdır. Kurulumdaki yönetici oturumu USB’ye aitti.",
    identify:
      "İş emrindeki korunan seri numarasını bul. Altındaki ntfs biçimli ARSIV bölümünü seç. Kurucu açıldığında ise yalnız sana ayrılan boş diski seçeceksin.",
    verify: "findmnt / çıktısında TARGET / satırının SOURCE sütununa bak.",
  };
  let why = tips[s.phase];
  if (s.phase === "live")
    why = s.iwd
      ? "device list ile aygıtı bul. scan çevreyi tarar, get-networks ağları gösterir, connect bağlanır. İşin bitince exit yaz."
      : !s.live.efi
        ? "Aşağıda cat ile başlayan komut, açılış yazılımının bit sayısını okur. 64 görürsen bu örneğin açılış yolu doğru."
        : !s.live.disk
          ? "lsblk disklere ait ad, boyut ve model sütunlarını listeler. Gerçekte adı ezberleme. Envanter kaydıyla karşılaştır."
          : activeDisk(s) && !s.live.serial
            ? "Aynı boyda ve modelde iki disk var. SERIAL sütunu her birinin seri numarasını gösterir. İş emrindeki numarayla eşleştir."
            : activeDisk(s) && !s.live.fs
              ? "lsblk -f ile bölümlerin dosya sistemlerine bak. NTFS biçimli ARSIV’i koru. Bölüm görünmemesi tek başına silme izni vermez."
              : !s.online
                ? wifi(s)
                  ? "iwctl ile kablosuz ağ yöneticisine gir. Paketleri indirmek için bağlantı kurmalısın."
                  : "ip link ile ağ aygıtının durumuna bak. Kabloyu kontrol et."
                : !s.live.ping
                  ? "ping ile adın çözüldüğünü ve ağdan yanıt geldiğini kontrol et. 0% packet loss kayıp olmadığını gösterir."
                  : s.ntp === false
                    ? "timedatectl ile NTP hizmetinin durumuna bak. inactive görürsen timedatectl set-ntp true ile eşitlemeyi aç. Ardından zamanı tekrar denetle."
                    : !s.live.time
                      ? "timedatectl saat durumunu gösterir. İmzaların doğrulanması için saat doğru olmalı. NTP saat eşitleme hizmetidir."
                      : "Kurulum hedeflerini aç. archinstall ile ayarlara gir. Install onay ekranında yalnız izin verilen diskin silineceğini kontrol et.";
  if (s.phase === "session")
    why = !s.pc.online
      ? "İlk bağlantıyı bu oturumda da kur. Canlı ortamdaki ağ bilgileri aktarılmamış olabilir."
      : s.pc.pending
        ? "Paket adını ve işlem özetini kontrol et. y kabul eder. n ile iptal edebilirsin."
        : !s.proof.user
          ? "whoami ile oturumu hangi hesabın açtığını öğren. Günlük hesap ada olmalı."
          : !s.proof.mount
            ? "findmnt / ile kök klasörün bulunduğu bölümü gör. Çıktıdaki SOURCE bu bölümün aygıt adıdır."
            : !s.proof.graphics
              ? "lspci aygıtları listeler. Kernel driver in use satırı, çalışan sürücüyü gösterir."
              : !s.proof.tree
                ? "pacman -S ile programı kur. -Q ile gerçekten kurulduğunu göster. sudo yönetici izni ister."
                : !s.proof.file
                  ? "cd ile ev klasörüne dön. mkdir klasör, touch dosya oluşturur. ls ile içeriği listele."
                  : "Kurulu sistemi denetledin. Sonucu gönder.";
  return why ? '<p class="finalWhy">' + esc(why) + "</p>" : "";
}

function vmGuide(s, navbar) {
  const i = s.vm || 0;
  const step = vmSteps[i];
  return (
    '<section class="finalLab">' +
    navbar +
    '<div class="finalIntro"><strong class="finalMode">VirtualBox · Kendi kontrol listem · ' +
    i +
    " / " +
    vmSteps.length +
    "</strong>" +
    '<h1 tabindex="-1">' +
    (step ? step[0] : "Kontrol listesini tamamladın") +
    "</h1>" +
    '<progress value="' +
    i +
    '" max="' +
    vmSteps.length +
    '" aria-label="Dış çalışma ilerlemesi"></progress>' +
    "<p>" +
    (step
      ? step[1]
      : "Bunlar kendi işaretlemelerin. Atölye dışındaki hiçbir kurulum burada ölçülmez ve bu liste sınav sonucu vermez.") +
    "</p>" +
    '<div class="finalSources"><a href="https://www.virtualbox.org/" target="_blank" rel="noopener">VirtualBox ↗</a><a href="https://archlinux.org/download/" target="_blank" rel="noopener">Arch ISO ↗</a><a href="https://wiki.archlinux.org/title/Installation_guide" target="_blank" rel="noopener">Kurulum kılavuzu ↗</a></div>' +
    (step ? button("vmCheck", "✓ " + step[2], "finalPrimary") : "") +
    '<p class="finalNote">Emin değilsen işlemi durdur. Yalnız doğruladığın adımı işaretle. İlerlemen tarayıcıda kalır.</p></div>' +
    '<div class="finalFoot">' +
    (i ? button("vmBack", "← Bir adım geri") : "") +
    button("vmExit", "Çalışmayı kapat") +
    "</div></section>"
  );
}

function reasoning(storage) {
  if (!storage) return "";
  const { target, reserve } = storage;
  return (
    '<details class="finalBrief"><summary>Kurulumunu hangi kanıtlar doğruladı?</summary><p>İki disk aynı boyuttaydı. İş emrindeki ' +
    esc(target.serial) +
    " seri numarası " +
    esc(target.name) +
    " diskiyle eşleşti. " +
    esc(part(reserve.name, 1)) +
    " üzerinde ARSIV etiketi vardı ve bu bölüm korundu.</p><p>Bu düzende " +
    esc(part(target.name, 1)) +
    " açılış dosyalarını /boot altında tutuyor. " +
    esc(part(target.name, 2)) +
    " ise sistemin kökü olan / konumuna bağlı. Bunu findmnt / çıktısında SOURCE sütunu gösterdi. Başka bir bilgisayarda bölüm numaraları değişebilir.</p></details>"
  );
}
function view(s, machine) {
  const m = current(s);
  const master = mode(s) === "master";
  const title = !m
    ? "İki bilgisayara Arch kur"
    : s.phase === "result"
      ? s.assisted
        ? "Alıştırmayı bitirdin"
        : count(s) === 2
          ? master
            ? "Ustalık sınavını geçtin"
            : "İki bilgisayar da hazır"
          : m.name + " sınavını geçtin"
      : stages[s.phase];
  const progress =
    mode(s) === "learn" ? "Rehber açık" : count(s) + " / 2 başarılı";
  const navbar = `<div class="finalHead">${button("exit", "← Derse dön")}<strong>${s.vmOpen ? "Sanal makine rehberi" : master ? "Ustalık sınavı" : "Kurulum sınavı"}</strong><span>${s.vmOpen ? "Dış çalışma" : progress}</span></div>`;
  if (s.vmOpen) return vmGuide(s, navbar);
  if (!m || s.phase === "result") {
    const desc = !m
      ? ""
      : s.assisted
        ? "Bu alıştırma başarılarını değiştirmedi. İstersen aynı görevleri yardımsız tekrarla."
        : count(s) === 2
          ? "İki kurulumu da yardımsız bitirdin. Her ikisinde de sürücüyü, paketi ve oluşturduğun dosyayı kontrol ettin."
          : "İlk kurulum başarılı. Diğer bilgisayar türünü seçerek devam edebilirsin.";
    const personal = !master && practicePC(machine);
    return `<section class="finalLab">${navbar}<div class="finalIntro"><h1 tabindex="-1">${esc(title)}</h1>${desc ? "<p>" + desc + "</p>" : ""}${reasoning(m?.storage)}${modeSelector(s)}${profiles(s)}
    ${personal ? button("personal", "Profilimle alıştırma · " + personal.equipment + (personal.ram ? " · " + personal.ram + " GiB RAM" : ""), "finalPersonal") + '<p class="finalNote">Seçtiğin donanımla ayrı bir deneme yaparsın. Açılış ayarları hazırdır. Dosyaların yerine örnek diskler kullanılır.</p>' : ""}
    ${s.masters?.laptop && s.masters?.desktop ? button("graduate", "Mezuniyet · Bakım ve kurtarmaya geç →", "finalPrimary") : ""}
    <div class="finalExtra">${button("vm", "Gerçek Arch’a geçiş · VirtualBox rehberi →")}<span>${s.vm || 0} / ${vmSteps.length}</span></div>
    <p class="finalNote">Sanal çalışma alanı · Ekranlar ve komutlar ders kapsamıyla sınırlı. Gerçek diske dokunulmaz. Özel bilgi yazma. İlerleme bu tarayıcıda saklanır.</p></div></section>`;
  }
  if (s.phase === "install")
    return `<div class="finalHost"><div class="finalLab finalStrip">${brief(s)}<b data-attempt></b>${button("backUSB", "Canlı USB’ye dön")}${button("restartAttempt", "Turu sıfırla")}</div><div data-host></div></div>`;
  const terminal = ["live", "eject", "session"].includes(s.phase);
  return `<section class="finalLab">${navbar}<div class="finalSplit"><div><strong class="finalMode">${esc(m.name)} · ${s.assisted ? "Alıştırma" : "Yardımsız"}</strong>
 <h1 tabindex="-1">${esc(title)}</h1><p>${description[s.phase]}</p>${coach(s)}
 ${activeDisk(s) && ["boot", "identify", "live"].includes(s.phase) ? inventory(s) : ""}
 ${s.phase === "live" && wifi(s) ? "<p>Wi-Fi ağı <b>" + esc(ssid(s)) + "</b>. Örnek parola otomatik girilir.</p>" : ""}
 ${["session", "live"].includes(s.phase) ? goalList(s) : ""}
 ${brief(s)}</div>
 <div>${computer(s)}<div role="status">${esc(s.message || "")}</div>
 ${s.phase === "session" ? button("deliver", "Sonucu gönder", "finalPrimary") : ""}</div></div>
 <div class="finalFoot">${terminal ? guide(s) : "<span>Yalnızca sanal bilgisayar</span>"}${button("restartAttempt", "Turu sıfırla")}</div></section>`;
}

export function mountCapstone(
  root,
  { state: s, save, exit, complete, machine, visit },
) {
  function paint(focus = true) {
    const keep = s.phase;
    const expanded = [...root.querySelectorAll("details[open]")].map(
      (d) => d.className,
    );
    root.innerHTML = view(s, machine);
    if (!focus)
      for (const d of root.querySelectorAll("details"))
        d.open = expanded.includes(d.className);
    const q = (sel) => root.querySelector(sel);
    function send(action, value) {
      const outcome = challengeAction(s, action, value);
      if (outcome) complete(outcome);
      save();
      paint(keep !== s.phase);
      if (action === "assist") {
        const details = q(".finalTips");
        details.open = true;
        details.querySelector("summary").focus();
      }
    }
    root.onclick = (e) => {
      const node = e.target.closest("[data-final],[data-fill]");
      if (!node) return;
      if (node.dataset.fill) {
        const input = q("#finalCmd");
        input.value = node.dataset.fill;
        input.focus();
        return;
      }
      const action = node.dataset.final;
      if (action === "exit") return exit();
      if (action === "graduate") return visit("graduation");
      if (action.startsWith("mode-") && Object.hasOwn(modes, action.slice(5))) {
        resetAttempt(s);
        s.mode = action.slice(5);
        save();
        paint(false);
        q('[data-final="' + action + '"]').focus({ preventScroll: true });
        return;
      }
      if (["vm", "vmCheck", "vmBack", "vmExit"].includes(action)) {
        s.vmOpen = action !== "vmExit";
        s.vm = Math.max(
          0,
          Math.min(
            vmSteps.length,
            (s.vm || 0) +
              (action === "vmCheck" ? 1 : action === "vmBack" ? -1 : 0),
          ),
        );
        save();
        paint();
        return;
      }
      if (action === "personal") {
        startChallenge(s, machine.kind === "laptop" ? "laptop" : "desktop", {
          machine,
        });
        save();
        paint();
        return;
      }
      if (action === "backUSB") {
        if (writing(s)) return;
        s.phase = "live";
        save();
        paint();
        return;
      }
      if (action === "restartAttempt") {
        if (
          !window.confirm(
            "Bu turdaki kararların silinecek. Geçtiğin sınavlar korunacak. Bilgisayar seçimine dönülsün mü?",
          )
        )
          return;
        resetAttempt(s);
        save();
        paint();
        return;
      }
      if (Object.hasOwn(machines, action)) {
        startChallenge(s, action);
        save();
        paint();
        return;
      }
      send(action);
    };
    if (s.phase === "install") {
      function status() {
        if (s.ai.hints || s.ai.unsafe) s.assisted = true;
        q('[data-final="backUSB"]').hidden = writing(s);
        q("[data-attempt]").textContent = s.assisted
          ? "Alıştırma"
          : "Yardımsız";
      }
      status();
      mountInstaller(q("[data-host]"), {
        state: s.ai,
        assessment: true,
        answers: current(s),
        exit,
        save: () => {
          status();
          save();
        },
        complete: () => {
          handover(s);
          save();
          paint();
        },
      });
      return;
    }
    const input = q("#finalCmd");
    if (input) {
      const log = q("pre");
      log.scrollTop = log.scrollHeight;
      q("form").onsubmit = (e) => {
        e.preventDefault();
        send("command", input.value);
      };
      input.onkeydown = (e) => {
        if (e.ctrlKey && e.key === "c" && s.pc?.pending) {
          e.preventDefault();
          send("command", "n");
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          input.value = s.history.at(-1)?.[0] || "";
        }
      };
      input.focus({ preventScroll: true });
    }
    const menu = [
      ...root.querySelectorAll(".finalBoot button,.finalLogin button"),
    ];
    menu.forEach(
      (node, i) =>
        (node.onkeydown = (e) => {
          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            menu[
              (i + (e.key === "ArrowUp" ? -1 : 1) + menu.length) % menu.length
            ].focus();
          }
        }),
    );
    if (!input) (menu[0] || q("h1")).focus({ preventScroll: true });
    if (focus) q(".finalLab").scrollIntoView({ block: "start" });
  }
  paint();
}
