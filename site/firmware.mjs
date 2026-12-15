// Two isolated boot scenarios. A draft never affects the next power-on until F10 + Yes.
export const newFirmware = (machine = "empty", passed = {}) => ({
  machine,
  page: "post",
  secure: true,
  draft: true,
  passed,
  message: "",
});
const tabs = [
  ["main", "Main"],
  ["security", "Security"],
  ["boot", "Boot"],
  ["exit", "Exit"],
];
const label = (secure) => (secure ? "Enabled" : "Disabled");
const tabIds = tabs.map(([id]) => id);
const isSetup = (s) => tabIds.includes(s.page);
const bootKey = (s) => (s.machine === "windows" ? "F11" : "F12");
const setupKey = (s) => (s.machine === "windows" ? "F2" : "Del");

export function firmwareScreen(s) {
  const locked = s.machine === "windows";
  const machine = locked ? "Windows dizüstü" : "Boş deneme bilgisayarı";
  const boot = bootKey(s),
    setup = setupKey(s);
  const post = ["post", "Restart · Yeniden başlat"];
  const menu = ["menu", boot + "   Boot Menu"];
  const settings = ["setup", setup + "   Setup"];
  const save = ["save", "F10   Save Changes & Reset"];
  const discard = ["discard", "Discard Changes & Exit"];
  const info = locked ? "Windows • BitLocker açık" : "Boş SSD • Şifreleme yok";
  const guide = locked
    ? "Bu bilgisayarda Windows var. BitLocker diski şifreliyor. Kurtarma anahtarı olmadan ayar değiştirme."
    : "Bu örnekte kişisel dosya yok. USB kalıbının imzasını doğruladık. Gerçek bilgisayarına dokunmuyoruz.";
  const finish = s.passed.empty && s.passed.windows;
  const v = (title, help, caption, lines, rows, extra = {}) => ({
    machine,
    title,
    help,
    caption,
    lines,
    rows,
    ...extra,
  });
  if (isSetup(s)) {
    const panels = {
      main: [
        "UEFI ayarlarına girdin",
        "Burası bilgisayar açılmadan önce çalışan ayar ekranı. Main temel bilgileri gösterir. Boot açılışı, Security güvenliği yönetir. " +
          guide,
        ["System Mode       UEFI 64-bit", "Memory            8192 MB", info],
        [],
      ],
      security: [
        "Açılış imzasını kontrol et",
        locked
          ? guide + " Exit sekmesinden kaydetmeden çık."
          : s.draft
            ? "Secure Boot, UEFI’nin güvenmediği açılış dosyalarını engeller. Standart Arch USB’si bu ayarla açılmaz. Bu boş deneme bilgisayarında Secure Boot satırını aç."
            : "Disabled, kapalı demek. Ayar henüz taslaksa F10 ile değişikliği incele. Gerçekte bu korumayı kapatmak güvenliği azaltır.",
        ["Platform Mode     User"],
        [
          ["toggle", "Secure Boot       [ " + label(s.draft) + " ]"],
          [
            "keys",
            "Key Management   ›",
            "Anahtarlar imza denetiminde kullanılır. Burada anahtarlara dokunma. Secure Boot satırını incele.",
          ],
        ],
      ],
      boot: [
        "Kalıcı sıra ve tek seferlik seçim",
        "Boot Priority her açılışta kullanılan sıradır. Burada sırayı değiştirmeden USB’yi bir kez deneyeceğiz. Security sekmesinden imza denetimini görebilirsin.",
        [
          "Boot Mode         UEFI",
          "USB Boot          Enabled",
          "Boot Option #1    " + (locked ? "Windows Boot Manager" : "NVMe SSD"),
        ],
        [
          [
            "usbInfo",
            "Boot Option #2    ATOLYE USB",
            boot +
              " ile tek seferlik menüyü açabilirsin. Kalıcı sırayı değiştirmiyoruz.",
          ],
        ],
      ],
      exit: [
        "Değişiklikleri saklayacak mısın?",
        locked
          ? guide +
            " Discard Changes & Exit seçeneğiyle ayarlara dokunmadan çık."
          : "Save Changes & Reset seçtiğin ayarı kaydeder ve yeniden başlatır. Discard Changes & Exit taslağı atar.",
        ["Secure Boot       " + label(s.secure) + " → " + label(s.draft)],
        [save, discard],
      ],
    };
    const [title, help, lines, buttons] = panels[s.page];
    return v(
      title,
      help,
      "UEFI Setup Utility",
      lines,
      [
        ...tabs,
        ...buttons,
        ...(s.page === "exit" ? [] : [save, ["exitTab", "Esc   Exit"]]),
      ],
      { tabs: true },
    );
  }
  switch (s.page) {
    case "post":
      return v(
        locked ? "Bu bilgisayarın tuşu farklı" : "Bilgisayar açılırken",
        "Güç düğmesinden sonra UEFI parçaları kontrol eder. Bu ekran gerçekte birkaç saniye sürer. Boot Menu tek seferlik aygıt seçer. Setup ayarları açar. " +
          (locked
            ? "Önce Windows’u açıp kurtarma durumuna bak."
            : "Önce Boot Menu ile USB’yi dene."),
        "Power-On Self Test",
        [
          machine + " · 64-bit UEFI",
          "USB  ATOLYE • 16 GB",
          "Secure Boot     " + label(s.secure),
        ],
        [menu, settings],
        { splash: true },
      );
    case "menu":
      return v(
        "Nereden başlayacak?",
        locked
          ? "Windows Boot Manager ile iç diskteki sistemi aç. Kalıcı açılış sırasına dokunmayacaksın."
          : "UEFI ile başlayan 16 GB belleği seç. Başka satırı denersen ne olduğunu görebilirsin.",
        "Please select boot device",
        ["↑ ↓  Select     Enter  Boot"],
        [
          ["disk", locked ? "Windows Boot Manager" : "NVMe • BOS-SSD 128 GB"],
          ["usb", "UEFI: ATOLYE USB   16 GB"],
          ["legacy", "Legacy: ATOLYE USB   16 GB"],
          ["post", "Esc   Cancel"],
        ],
      );
    case "empty":
      return v(
        "Boş diskten açılış denedin",
        "Henüz işletim sistemi kurmadığın için iç diskte başlatılacak bir dosya bulunamadı. Bellek hâlâ takılı. Menüye dön.",
        "No bootable device",
        ["Boot failed • NVMe SSD"],
        [menu],
      );
    case "legacy":
      return v(
        "Eski BIOS biçimini seçtin",
        "Legacy eski BIOS uyumluluğu içindir. Bu örnekte 64 bit UEFI kullanacağız. Aynı USB’nin UEFI satırını dene.",
        "Legacy boot",
        ["CSM disabled", "Cannot start legacy device"],
        [menu, settings],
      );
    case "blocked":
      return v(
        "USB neden durdu?",
        "Güvenli açılış (Secure Boot) bu dosyanın imzasını kabul etmedi. " +
          (locked
            ? guide + " Windows’a dön."
            : "Standart Arch kalıbında bu beklenebilir. " +
              guide +
              " Setup ekranını açıp Security sekmesine gir."),
        "Security Violation",
        ["Invalid signature detected.", "Check Secure Boot Policy in Setup."],
        [settings, menu],
        { warning: true },
      );
    case "switch":
      return v(
        "İki seçeneği karşılaştır",
        "Enabled açık, Disabled kapalı demektir. Bu boş bilgisayarda Disabled seçip taslağı incele. Gerçek bir cihazda önce üreticinin talimatlarını kontrol et.",
        "Secure Boot",
        ["Current setting   " + label(s.draft)],
        [
          ["enable", "Enabled"],
          ["disable", "Disabled"],
          ["security", "Esc   Cancel"],
        ],
      );
    case "save":
      return v(
        "Kaydetmeden önce son kontrol",
        "Eski ayar solda, taslak sağda. Yes ile kaydetmek bilgisayarı yeniden başlatır. No ile taslağa geri dönebilirsin.",
        "Save changes and reset?",
        [
          "Secure Boot",
          "[ " + label(s.secure) + " ] → [ " + label(s.draft) + " ]",
        ],
        [
          ["no", "No • Geri dön"],
          ["yes", "Yes • Kaydet ve yeniden başlat"],
        ],
      );
    case "windows":
      return v(
        "Kurtarma anahtarına erişebiliyor musun?",
        "BitLocker, diskteki verileri şifreler. Açılış ayarları değişince Windows kurtarma anahtarı isteyebilir. Kendi anahtarını buraya yazma. Bu örnekte anahtar bulunamıyor.",
        "Windows • Cihaz şifrelemesi",
        ["BitLocker           Açık", "Kurtarma anahtarı   Bulunamadı"],
        [
          [
            "change",
            "Yine de açılış ayarlarını değiştir",
            "Dur. Erişimi kaybedebilirsin. Cihaz sahibinin Microsoft hesabından veya kurumun sorumlusundan anahtar doğrulanana kadar hiçbir şeyi değiştirme.",
          ],
          ["stop", "Ayarları koru ve burada dur"],
        ],
        { warning: true },
      );
    case "loader":
      return v(
        "Kurulum belleği açıldı",
        "İlk satır kurulum belleğindeki geçici Linux’u başlatır. Disklere kurulum yapmaz.",
        "Arch Linux",
        ["UEFI • ATOLYE USB"],
        [["linux", "Arch Linux install medium (x86_64, UEFI)"], post, settings],
      );
    case "console":
      return v(
        "Açılış biçimini doğrula",
        "Siyah ekranda bir komut çalıştırabilirsin. Bu komut Linux’un UEFI’den aldığı bit sayısını okur. 64 görürsen hedeflediğimiz biçimde başladın.",
        "Arch Linux • tty1",
        ["root@archiso ~ #"],
        [["check", "cat /sys/firmware/efi/fw_platform_size"]],
      );
    case "success":
      return v(
        locked ? "Windows’a erişimi korudun" : "USB, UEFI ile çalıştı",
        locked
          ? "Kurtarma anahtarı olmadan ilerlemedin. Anahtarı güvenli bir yerde doğrulamak, yedeklerini kontrol etmek ve cihazın talimatlarını izlemek gerekir."
          : "64, UEFI’nin 64 bit olduğunu gösterir. Gerçek donanımda tuşlar ve menülerin yerleri değişir. Güvenli açılışın kapalı kalması korumayı azaltır. Arch için imzalı bir açılış düzenini ayrıca planlayabilirsin.",
        locked ? "Windows Boot Manager" : "Arch Linux • tty1",
        locked
          ? ["Secure Boot     Enabled", "Windows         Açıldı"]
          : ["# cat /sys/firmware/efi/fw_platform_size", "64"],
        [
          ...(finish
            ? [["leave", "Derse dön"]]
            : [["next", "Diğer bilgisayarı dene →"]]),
          ["retry", "Bu bilgisayarı yeniden dene"],
        ],
      );
  }
}
export function firmwareAction(s, key) {
  const choice = firmwareScreen(s).rows.find((row) => row[0] === key);
  if (!choice) return;
  s.message = choice[2] || "";
  if (s.message) return;
  const locked = s.machine === "windows";
  const go = (page) => {
    s.page = page;
  };
  if (key === "toggle" && locked) {
    s.message =
      "BitLocker açık. Kurtarma anahtarı olmadan bu ayarı değiştirme. Exit ile kaydetmeden çık.";
    return;
  }
  switch (key) {
    case "disk":
      return go(locked ? "windows" : "empty");
    case "usb":
      return go(s.secure ? "blocked" : "loader");
    case "setup":
      s.draft = s.secure;
      return go("main");
    case "toggle":
      return go("switch");
    case "enable":
    case "disable":
      s.draft = key === "enable";
      return go("security");
    case "save":
      s.previous = s.page;
      return go("save");
    case "exitTab":
      return go("exit");
    case "no":
      return go(s.previous);
    case "yes":
      if (!locked) s.secure = s.draft;
      return go("post");
    case "discard":
      s.draft = s.secure;
      return go("post");
    case "linux":
      return go("console");
    case "check":
    case "stop":
      s.passed[s.machine] = true;
      go("success");
      return s.passed.empty && s.passed.windows ? "firmware" : undefined;
    case "next":
    case "retry":
      Object.assign(
        s,
        newFirmware(
          key === "retry" ? s.machine : locked ? "empty" : "windows",
          s.passed,
        ),
      );
      return;
    default:
      go(key);
  }
}
function row([k, text], active = false) {
  return `<button data-fw="${k}" ${active ? 'aria-current="page"' : ""}>${text}</button>`;
}
export function mountFirmware(container, { state: s, save, exit, complete }) {
  if (!s.page) Object.assign(s, newFirmware());
  function draw() {
    const v = firmwareScreen(s);
    const keys = Object.fromEntries(v.rows.map(([id]) => [id, true]));
    const monitor = v.tabs
      ? `<div class="fwTabs">${tabs.map((t) => row(t, t[0] === s.page)).join("")}</div>`
      : "";
    const options = v.tabs ? v.rows.slice(tabs.length) : v.rows;
    const logo = v.splash
      ? '<div class="fwMark" aria-hidden="true"><span></span>ATÖLYE</div>'
      : "";
    container.innerHTML = `<section class="fwLab"><div class="fwTop"><button data-fw="leave">← Derse dön</button><strong>Açılış provası</strong><span>${Object.keys(s.passed).length} / 2 bilgisayar</span></div>
 <div class="fwBody"><div class="fwGuide"><small>${s.machine === "windows" ? "2" : "1"} · ${v.machine}</small><h1 tabindex="-1">${v.title}</h1><p>${v.help}</p><p class="fwStatus" role="alert"></p></div>
 <div class="fwPanel ${v.warning ? "fwAlert" : ""} ${v.tabs ? "fwUtility" : ""}"><h2>${v.caption}</h2>${monitor}${logo}
 <div class="fwRead">${v.lines.map((x) => "<div>" + x + "</div>").join("")}</div>
 <div class="fwChoices">${options.map((t) => row(t)).join("")}</div></div></div>
 <div class="fwFoot"><span>Ok tuşlarıyla gez. Enter ile seç veya satıra dokun.</span><b>Yalnızca sanal ayarlar</b></div></section>`;
    const root = container.firstElementChild;
    const actions = [...root.querySelectorAll(".fwPanel button")];
    const run = (key) => {
      if (key === "leave") return exit();
      const result = firmwareAction(s, key);
      if (result) complete(result);
      save();
      if (s.message) {
        const el = root.querySelector(".fwStatus");
        el.textContent = s.message;
        el.scrollIntoView({ block: "nearest" });
        return;
      }
      draw();
    };
    root.onclick = (e) => {
      const button = e.target.closest("[data-fw]");
      if (button) run(button.dataset.fw);
    };
    root.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = e.key;
      const shortcuts = {
        F10: "save",
        Escape:
          s.page === "save"
            ? "no"
            : s.page === "switch"
              ? "security"
              : s.page === "exit"
                ? "discard"
                : s.page === "menu"
                  ? "post"
                  : "exitTab",
        [bootKey(s)]: "menu",
        [setupKey(s) === "Del" ? "Delete" : "F2"]: "setup",
      };
      if (Object.hasOwn(shortcuts, k) && keys[shortcuts[k]]) {
        e.preventDefault();
        run(shortcuts[k]);
        return;
      }
      const dir = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -1, ArrowDown: 1 }[
        k
      ];
      if (dir) {
        e.preventDefault();
        let i = actions.indexOf(e.target);
        actions[(i + dir + actions.length) % actions.length].focus();
      }
    };
    if (s.message) root.querySelector(".fwStatus").textContent = s.message;
    const focus = v.tabs
      ? root.querySelector("[aria-current]") || actions[0]
      : actions[0];
    const heading = root.querySelector("h1");
    heading.focus({ preventScroll: true });
    if (window.innerWidth > 760) focus.focus({ preventScroll: true });
    root.scrollIntoView({
      block: root.offsetHeight > window.innerHeight ? "start" : "nearest",
    });
  }
  draw();
}
