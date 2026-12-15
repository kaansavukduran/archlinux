// Two isolated, repeatable installation assignments. Nothing is executed on the host.
import {
  initInstaller,
  mountInstaller,
  installerChecks,
} from "./installer.mjs";
import { drivers } from "./graphics.mjs";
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
const wifi = (s) => s.profile === "laptop";
const firmware = "cat /sys/firmware/efi/fw_platform_size";
const video = "lspci -k -d ::03xx";
const target = "/dev/nvme0n1";
const path = "Proje/kuruldu.txt";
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
  install: "Archinstall",
  report: "Kurulum raporu",
  eject: "Canlı USB",
  restart: "Yeniden başlatma",
  login: "Oturum açma",
  session: "İlk oturum",
  result: "Sonuç",
};

export function startChallenge(s, profile) {
  if (!Object.hasOwn(machines, profile))
    throw new RangeError("Bilinmeyen bilgisayar");
  const passed = s.passed || {};
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, {
    passed,
    profile,
    phase: "boot",
    live: {},
    proof: {},
    history: [],
    online: profile !== "laptop",
    assisted: false,
  });
}

function installation(s) {
  const c = s.ai?.config || { kernels: [] },
    m = machines[s.profile];

  return [
    [
      "BOS-SSD, şifresiz ext4, ayrı ev bölümü yok",
      c.disk === target && c.fs === "ext4" && !c.home && !c.encrypt,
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
      wifi(s)
        ? c.driver === drivers.nvidia
        : [drivers.open, drivers.amd].includes(c.driver),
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
        "Evinde " + path + " dosyasını oluştur ve klasörü listele",
        Object.hasOwn(s.pc.files, path) && p.file,
      ],
    ];
  }
  const checks = liveChecks.map(([id, t]) => [t, s.live[id]]);
  return s.phase === "report" ? [...checks, ...installation(s)] : checks;
}

function remember(s, cmd, output) {
  s.history.push([cmd, output]);
  s.history = s.history.slice(-14);
}
const unknown =
  "Bu kullanım simülasyonun komut kümesinde yok. help ile desteklenen komut adlarını görebilirsin.";
function liveCommand(s, cmd) {
  if (cmd === "archinstall" && !s.iwd) {
    if (!s.online)
      return remember(
        s,
        cmd,
        "error: failed to synchronize all databases\nCould not resolve host",
      );
    if (!s.ai) {
      s.ai = initInstaller({}, machines[s.profile]);
      s.ai.hints = false;
    }
    s.phase = "install";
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
      out = "Name     Powered   Mode\nwlan0    on        station";
    else if (part === "station wlan0 scan") out = "";
    else if (part === "station wlan0 get-networks")
      out = "Network   Security    Signal\nAtolye    psk         ****";
    else if (part === "station wlan0 connect Atolye") {
      s.online = true;
      out = "Örnek parola kullanıldı.\nConnected to Atolye";
    } else if (part === "station wlan0 show")
      out = s.online
        ? "State  connected\nConnected network  Atolye"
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
  } else if (/^timedatectl( status)?$/.test(cmd)) {
    output =
      "Time zone: UTC\nSystem clock synchronized: " +
      (s.online ? "yes" : "no") +
      "\nNTP service: active";
    if (s.online) s.live.time = true;
  } else if (/^lsblk(?: -f| (?:-o |--output[= ])[a-zA-Z,]+)?$/.test(cmd)) {
    const line = cmd.replace(/--output[= ]/, "-o ");
    output = run(fresh(), line);
    if (
      output.includes("BOS-SSD") &&
      output.includes("128G") &&
      output.includes("nvme0n1")
    )
      s.live.disk = true;
    if (
      !output.includes("128G") &&
      !output.includes("nvme0n1") &&
      !output.includes("BOS-SSD")
    )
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
  } else if (/^ip (link|a|addr|address)( show)?$/.test(cmd))
    output = run(
      { ...fresh(), interface: wifi(s) ? "wlan0" : "enp1s0", online: s.online },
      cmd.replace(/^ip (a|address) show$/, "ip addr show"),
    );
  else if (["lscpu", video, "lspci -k"].includes(cmd))
    output = run(
      { ...fresh(), configuration: { ...machines[s.profile], gpu: "open" } },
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
    installerChecks(s.ai.config).errors.length
  )
    return;
  s.phase = "report";
  if (objectives(s).some(([, passed]) => !passed)) return;
  s.history = [];
  s.phase = s.ai.mode === "reboot" ? "restart" : "eject";
}
function signIn(s) {
  const m = machines[s.profile];
  s.pc = {
    ...fresh(),
    booted: true,
    installed: true,
    online: !wifi(s),
    review: true,
    desktop: m.desktop,
    interface: wifi(s) ? "wlan0" : "enp1s0",
    configuration: { ...m, gpu: wifi(s) ? "nvidia" : "open" },
    packages: [
      "base",
      "linux",
      "pacman",
      "pciutils",
      "networkmanager",
      "sudo",
      ...(wifi(s)
        ? ["gnome-shell", "nvidia-open", "nvidia-utils"]
        : ["plasma-desktop", "mesa"]),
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
    if (cmd === "whoami" || cmd === "id") p.user = true;
    if (out.includes("nvme0n1p2") && out.includes("/")) p.mount = true;
    if (
      (cmd === video || cmd === "lspci -k") &&
      out.includes("Kernel driver in use:")
    )
      p.graphics = true;
  } else if (
    /^(sudo )?pacman -(S|Syu|Q|Qi|R|Ss|Si|Qq) tree$/.test(cmd) ||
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
    /^(mkdir|touch|ls|cd|tree)( -p| -la| -al| -l| -a)?( (?:~|\/home\/ada|\.\.?|Proje|kuruldu\.txt)(?:\/(?:Proje|kuruldu\.txt))*\/?)?$/.test(
      cmd,
    )
  ) {
    out = run(pc, cmd);
    if (
      /^(ls|tree)\b/.test(cmd) &&
      Object.hasOwn(pc.files, path) &&
      out.includes("kuruldu.txt") &&
      (cmd.startsWith("tree") ||
        /(?:^|[ /])Proje\/?$/.test(cmd) ||
        pc.cwd === "Proje")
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
        s.phase = "result";
        if (!s.assisted && !s.passed[s.profile]) {
          s.passed[s.profile] = true;
          if (s.passed.desktop && s.passed.laptop) return "capstone";
        }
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
  `<button type="button" class="${kind}" data-final="${id}">${esc(title)}</button>`;
const goalList = (s) =>
  `<ul class="finalGoals">${objectives(s)
    .map(
      ([label, ok]) =>
        `<li class="${ok ? "verified" : ""}"><b aria-label="${ok ? "Tamamlandı" : "Bekliyor"}">${ok ? "✓" : "○"}</b> ${esc(label)}</li>`,
    )
    .join("")}</ul>`;
const count = (s) => Number(!!s.passed?.desktop) + Number(!!s.passed?.laptop);
function profiles(s) {
  return `<div class="finalChoices">${Object.entries(machines)
    .map(
      ([id, m]) => `
 <button type="button" data-final="${id}">
 <svg aria-hidden="true" viewBox="0 0 66 52" stroke="currentColor" fill="none" stroke-width="2.6" stroke-linejoin="round"><rect x="9" y="4" width="48" height="34" rx="3" fill="#d6edff"/>
 <path d="M12 32l14-16 9 10 6-7 13 13" fill="#90cff8"/>
 <path d="${id === "desktop" ? "M32 38v8M20 46h26" : "M9 38l-6 7h60l-6-7z"}"/></svg>
 <strong>${m.name} · ${m.desktop}</strong><span>${m.equipment}</span>
 <em>${s.passed?.[id] ? "✓ Geçtin · Tekrar dene" : "Sınava başla →"}</em></button>`,
    )
    .join("")}</div>`;
}
function brief(s) {
  const m = machines[s.profile];
  return `<details class="finalBrief"><summary>Kurulum hedefleri · ${m.name}</summary>
 <p>${m.equipment}. ${wifi(s) ? "Ağ adı Atolye. Örnek parola otomatik girilir." : ""} Yalnızca 128 GiB BOS-SSD silinebilir. ARSIV korunacak.</p>
 <ul>${installation(s)
   .map(([label]) => `<li>${label}</li>`)
   .join("")}</ul>
 <p>Diğer ayarlar sana kalmış. Türkçe menü seçebilirsin. F1 ile yardım açarsan bu tur alıştırmaya dönüşür.</p></details>`;
}
const description = {
  boot: "Doğrulanmış bir Arch USB’si takılı. Bilgisayarı 64 bit UEFI ile başlat. İçinde dosya olan ARSIV diskine dokunma.",
  medium: "USB’deki menü açıldı. Kuruluma başlayacağın canlı sistemi çalıştır.",
  live: "Dört denetimi istediğin sırayla yap. Ardından Archinstall’ı başlat. Komut adlarını görmek için help yaz.",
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
  if (s.phase === "live")
    steps = s.iwd
      ? [
          "device list",
          "station wlan0 scan",
          "station wlan0 get-networks",
          "station wlan0 connect Atolye",
          "exit",
        ]
      : [
          firmware,
          "lsblk -o NAME,SIZE,MODEL",
          ...(wifi(s) && !s.online
            ? ["iwctl station wlan0 connect Atolye"]
            : []),
          "ping -c 3 archlinux.org",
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
          "mkdir Proje",
          "touch Proje/kuruldu.txt",
          "ls Proje",
        ];
  return `<details class="finalTips"><summary>Örnek komutları aç</summary><p>Bir örneğe dokun, satırı kontrol et ve Enter’a bas. ${s.phase === "session" ? "Gerekirse önce yukarıdan ağa bağlan." : ""}</p>${steps.map((t) => `<button type="button" data-fill="${esc(t)}">${esc(t)}</button>`).join("")}</details>`;
}
function consoleView(s) {
  const session = s.phase === "session",
    pending = s.pc?.pending;
  const label = session
    ? wifi(s)
      ? "GNOME · Console"
      : "Plasma · Konsole"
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
 ${session && wifi(s) && !s.pc.online ? button("join", "Wi-Fi · Atolye ağına bağlan") : ""}
 <pre role="log" tabindex="0" aria-label="Terminal çıktısı">${log || (session ? "Arch Linux · " + machines[s.profile].desktop : s.phase === "eject" ? "Installation completed." : "Arch Linux install medium (x86_64)\nTo install Arch Linux follow the installation guide.")}</pre>
 <form><label for="finalCmd">${esc(ps)}</label><input id="finalCmd" aria-label="Sanal terminal" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="110"><button>Enter ↵</button></form></div>`;
}
function computer(s) {
  const m = machines[s.profile];
  switch (s.phase) {
    case "boot":
      return `<div class="finalScreen finalBoot"><strong>Please select boot device</strong>${button("blank", "NVMe · BOS-SSD 128 GB")}${button("usb", "UEFI: ATOLYE USB, Partition 1")}${button("legacy", "USB: ATOLYE USB (Legacy)")}</div>`;
    case "medium":
      return `<div class="finalScreen finalBoot"><strong>Arch Linux</strong>${button("medium", "Arch Linux install medium (x86_64, UEFI)")}${button("firmware", "Reboot Into Firmware Interface")}</div>`;
    case "restart":
      return `<div class="finalScreen finalBoot"><strong>Boot Manager</strong>${s.removed ? "USB bağlantısı kesildi." : button("remove", "USB belleği çıkar")}${button("internal", "Arch Linux · BOS-SSD")}</div>`;
    case "login":
      return `<div class="finalScreen finalLogin"><span>${m.login} · ${m.desktop}</span><strong>ada</strong>${button("login", "Örnek parolayla oturum aç")}</div>`;
    case "report":
      return `<div>${goalList(s)}${button("restore", "Sanal diski geri al ve düzelt", "finalPrimary")}</div>`;
    default:
      return consoleView(s);
  }
}
function view(s) {
  const m = machines[s.profile];
  const title = !m
    ? "İki bilgisayara Arch kur"
    : s.phase === "result"
      ? s.assisted
        ? "Alıştırmayı bitirdin"
        : count(s) === 2
          ? "İki bilgisayar da hazır"
          : m.name + " sınavını geçtin"
      : stages[s.phase];
  const navbar = `<div class="finalHead">${button("exit", "← Derse dön")}<strong>Kurulum sınavı</strong><span>${count(s)} / 2 başarılı</span></div>`;
  if (!m || s.phase === "result") {
    const desc = !m
      ? "Hazır USB’den başla. Canlı ortamı kontrol et, Archinstall ile sistemi kur ve ilk oturumda çalıştığını göster. İki bilgisayarı da yardımsız kurarsan sınavı geçersin. Türkçe menü serbest. Çözümü veya F1 yardımını açarsan o tur alıştırma sayılır."
      : s.assisted
        ? "Yardımı açtığın için bu tur sınava sayılmadı. Bilgisayarı tekrar seçip yardımsız deneyebilirsin."
        : count(s) === 2
          ? "İki kurulumu da yardımsız bitirdin. Her ikisinde de sürücüyü, paketi ve oluşturduğun dosyayı kontrol ettin."
          : "İlk kurulum başarılı. İkinci bilgisayar için gereken ağ, sürücü ve masaüstü farklı.";
    return `<section class="finalLab">${navbar}<div class="finalIntro"><h1 tabindex="-1">${title}</h1><p>${desc}</p>${profiles(s)}<p class="finalNote">Sanal çalışma alanı · Ekranlar ve komutlar ders kapsamıyla sınırlı. Gerçek diske dokunulmaz. Özel bilgi yazma. İlerleme bu tarayıcıda saklanır.</p></div></section>`;
  }
  if (s.phase === "install")
    return `<div class="finalHost"><div class="finalLab finalStrip">${brief(s)}<b data-attempt></b>${button("backUSB", "Canlı USB’ye dön")}${button("restartAttempt", "Turu sıfırla")}</div><div data-host></div></div>`;
  const terminal = ["live", "eject", "session"].includes(s.phase);
  return `<section class="finalLab">${navbar}<div class="finalSplit"><div><strong class="finalMode">${m.name} · ${s.assisted ? "Alıştırma" : "Yardımsız"}</strong>
 <h1 tabindex="-1">${title}</h1><p>${description[s.phase]}</p>
 ${s.phase === "live" && wifi(s) ? "<p>Wi-Fi ağı <b>Atolye</b>. Örnek parola otomatik girilir.</p>" : ""}
 ${["session", "live"].includes(s.phase) ? goalList(s) : ""}
 ${brief(s)}</div>
 <div>${computer(s)}<div role="status">${esc(s.message || "")}</div>
 ${s.phase === "session" ? button("deliver", "Sonucu gönder", "finalPrimary") : ""}</div></div>
 <div class="finalFoot">${terminal ? guide(s) : "<span>Yalnızca sanal bilgisayar</span>"}${button("restartAttempt", "Turu sıfırla")}</div></section>`;
}

export function mountCapstone(root, { state: s, save, exit, complete }) {
  function paint(focus = true) {
    const keep = s.phase;
    const expanded = [...root.querySelectorAll("details[open]")].map(
      (d) => d.className,
    );
    root.innerHTML = view(s);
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
        for (const key of Object.keys(s)) if (key !== "passed") delete s[key];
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
        if (s.ai.hints) s.assisted = true;
        q('[data-final="backUSB"]').hidden = writing(s);
        q("[data-attempt]").textContent = s.assisted
          ? "Alıştırma"
          : "Yardımsız";
      }
      status();
      mountInstaller(q("[data-host]"), {
        state: s.ai,
        assessment: true,
        answers: machines[s.profile],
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
