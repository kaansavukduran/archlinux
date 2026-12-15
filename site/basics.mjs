// One running system and two kinds of memory. Power-off discards only the working copy.
const parts = {
  power: [
    "Güç",
    "Sanal bilgisayarı açar. Donanım çalışmaya başlayınca ilk denetimi UEFI yapar.",
  ],
  uefi: [
    "UEFI",
    "Anakarttaki açılış yazılımı parçaları kontrol eder ve seçtiğin aygıtta çalıştırılabilir bir başlangıç dosyası arar.",
  ],
  usb: [
    "USB",
    "Taşınabilir bellekte açılabilen bir sistem var. Kurulum yapmadan Linux’u çalıştırabilirsin.",
  ],
  ssd: [
    "SSD",
    "Elektrik kesildiğinde bile dosyaları koruyan kalıcı depolama. Başlangıçta burada işletim sistemi yok.",
  ],
  cpu: [
    "İşlemci",
    "Yazılımın komutlarını yerine getirir. Programların hangi sırayla işlemciyi kullanacağını çekirdek düzenler.",
  ],
  ram: [
    "RAM",
    "Çalışan programların kullandığı geçici bellek. Bu örnekte elektrik kesilince içindeki taslak silinir.",
  ],
  gpu: [
    "Ekran kartı",
    "Ekrana çizilecek görüntüyü hazırlar. Sürücü, işletim sisteminin bu parçayla çalışmasını sağlar.",
  ],
};
const systems = {
  win: [
    "Windows",
    "Microsoft’un işletim sistemi ailesi. Bu örnekte Dosya Gezgini ile dosyalara bakarsın. Yazılımlar mağazadan veya kurulum dosyalarından gelebilir.",
  ],
  ubuntu: [
    "Ubuntu",
    "Linux çekirdeğini, programları ve hazır ayarları birlikte sunan bir dağıtım. Paket kurmak için APT kullanılabilir.",
  ],
  arch: [
    "Arch Linux",
    "Ubuntu gibi Linux çekirdeğini kullanır. Paketleri pacman yönetir. Hangi masaüstünü ve programları kuracağına sen karar verirsin. Paketler sürekli güncellenir.",
  ],
};
export const bootSteps = [
  [
    "Bilgisayar kapalı",
    "İşletim sistemi programların çalışmasını ve parçaların birlikte kullanılmasını sağlar. Önce sanal bilgisayarı aç.",
    "power",
    "Gücü aç",
  ],
  [
    "Açılışta ilk ne çalışır?",
    "İşlemci ilk komutları anakarttaki yazılımdan alır. Başlangıç aygıtını arayan UEFI’yi bul.",
    "uefi",
    "Açılış aygıtını ara",
  ],
  [
    "Nereden başlatalım?",
    "İç disk henüz boş. Başlamak için hangi parçada sistem dosyası olduğunu bul. Yanlış seçim yaparsan yeniden deneyebilirsin.",
    "usb",
    "Bellekten başlat",
  ],
  [
    "Çekirdek nasıl çalışır?",
    "USB’deki başlatıcı Linux çekirdeğini belleğe yükledi. Çekirdek, programların işlemciyi ve belleği paylaşmasını yönetir. Komutları hangi parça işler?",
    "cpu",
    "Çekirdeği çalıştır",
  ],
  [
    "Görüntü neden gelmiyor?",
    "Çekirdek çalışıyor. Sürücü, yazılımın donanımla konuşmasını sağlar. Görüntü oluşturacak parçayı seç.",
    "gpu",
    "Görüntü sürücüsünü yükle",
  ],
  [
    "Oturum açılıyor",
    "systemd, ağ bağlantısı gibi işleri arka planda yapan servisleri başlatır. Burada masaüstü hazır bir Linux örneğini açıyoruz. Gerçek Arch kurulum belleği ilk olarak yazı ekranı açar.",
    "login",
    "Örnek masaüstünü aç",
  ],
  [
    "Aynı bilgisayar, farklı sistemler",
    "Üç sistemi de seç. Her birinde dosyaları hangi uygulamanın gösterdiğine ve programların nasıl kurulduğuna bak.",
    "compare",
    "Karşılaştır",
  ],
  [
    "Linux nerede?",
    "Çekirdek temel işleri yürütür. Dağıtım, çekirdeği paketlerle bir araya getirir. Aşağıdaki sistemlerden hangileri Linux çekirdeğini kullanır?",
    "both",
    "Ubuntu ve Arch Linux",
  ],
  [
    "İlk notunu yaz",
    "Şimdi Arch kurulu bir örneğe geçtik. Metin düzenleyici bir uygulamadır. Notta ilk satırı oluştur.",
    "write",
    "“Merhaba” yaz",
  ],
  [
    "Nereye kaydedersin?",
    "Not yalnızca RAM’de. Kapanıştan sonra okuyabilmek için kalıcı bir hedef seç. Bu örnekte USB çıkarıldı.",
    "ssd",
    "Diske kaydet",
  ],
  [
    "Taslağı değiştir",
    "Diske kaydettiğin metni ekranda değiştir. Düzenleyicide otomatik kayıt kapalı.",
    "edit",
    "“ Arch” ekle",
  ],
  [
    "Kaydetmeden kapatırsan…",
    "Değişikliği kaydetmeden sadece bu örnek bilgisayarı kapat. RAM ve SSD’de yazanları karşılaştır.",
    "off",
    "Son değişikliği at ve kapat",
  ],
  [
    "Hangi satır geri gelir?",
    "Bilgisayar kapandı. Tekrar açıp diskteki Not.txt dosyasını okuduğunda ne göreceksin?",
    "saved",
    "Merhaba",
  ],
  [
    "Dosyanı geri açtın",
    "Diskte Merhaba kaldı. Son kelime sadece geçici bellekteydi. Kurulumda USB’yi çıkardığında da bilgisayarın kendi diskinden başlayabilmesi için önce oraya sistem ve açılış dosyaları yazılmalıdır.",
    "exit",
    "Derse dön",
  ],
];
export function bootAction(s, key) {
  const n = s.n ?? 0,
    need = bootSteps[n][2];
  s.feedback = "";
  if (n === 6 && Object.hasOwn(systems, key)) {
    s.system = key;
    (s.seen ??= {})[key] = true;
    return;
  }
  if (key !== need) {
    s.feedback =
      n === 2 && key === "ssd"
        ? "No bootable device · SSD’de henüz başlatılacak bir sistem yok. Kurulum USB’sinde bir kopya var."
        : n === 9 && key === "ram"
          ? "Şimdilik okuyabilirsin. Fakat RAM elektrik kesilince taslağı kaybeder. Kalıcı diski dene."
          : n === 7
            ? "Ubuntu ve Arch farklı araçlar kullanır. İkisinin temelinde de Linux çekirdeği var."
            : n === 12
              ? "Son eklemeyi kaydetmedik. SSD’deki ilk sürüm duruyor."
              : parts[key]?.[1] || "Önce ekrandaki adımı dene.";
    return;
  }
  if (need === "compare" && !Object.keys(systems).every((k) => s.seen?.[k])) {
    s.feedback = "Üç sekmeyi de aç. Her sistem farklı programlar sunar.";
    return;
  }
  if (need === "exit") return;
  s.n = n + 1;
  return s.n === 13;
}
const btn = (id, text, extra = "") =>
  `<button type="button" data-bs="${id}" ${extra}>${text}</button>`;
function diagram(n) {
  const title =
    n === 0
      ? "Güç kapalı"
      : n === 1
        ? "Donanım denetleniyor"
        : n === 2
          ? "Boot Menu · Başlangıç aygıtı"
          : n === 3
            ? "Linux → RAM"
            : n === 4
              ? "Linux çalışıyor · Görüntü bekleniyor"
              : n === 5
                ? "✓ Ağ servisi çalışıyor"
                : n === 12
                  ? "Güç kapalı"
                  : "Arch Linux · Not.txt";
  const contents =
    n === 8
      ? "Boş not"
      : n === 9 || n === 10 || n === 13
        ? "Merhaba"
        : n === 11
          ? "Merhaba Arch"
          : "";
  const readout = {
    power: n === 0 || n === 12 ? "Kapalı" : "Açık",
    uefi: n < 2 ? "Hazır" : "64 bit",
    usb: n >= 8 ? "Çıkarıldı" : "Arch ISO",
    cpu:
      n >= 4 && n !== 12
        ? "Linux"
        : n === 0 || n === 12
          ? "Bekliyor"
          : "Başlatılıyor",
    ram: n === 12 ? "Boş" : contents || (n >= 3 ? "Çekirdek" : "Boş"),
    ssd: n < 8 ? "Boş disk" : n < 10 ? "Arch" : "Merhaba",
    gpu: n >= 5 && n !== 12 ? "Etkin" : "Bekliyor",
  };
  return `<div class="bsBoard"><div class="bsMonitor"><small>${title}</small>${contents ? `<strong>${contents}${[9, 11].includes(n) ? " •" : ""}</strong>` : ""}</div><div class="bsParts">${Object.entries(
    parts,
  )
    .map(([id, [name]]) =>
      btn(id, `<b>${name}</b><span>${readout[id]}</span>`, `class="bs-${id}"`),
    )
    .join("")}</div></div>`;
}
const names = ["Açılış", "İşletim sistemi", "Bellek ve disk"];
export function mountBasics(root, { state: s, save, exit, complete }) {
  s.n ??= 0;
  function render(focus) {
    const n = s.n,
      [title, info, action, label] = bootSteps[n],
      stage = n < 6 ? 0 : n < 8 ? 1 : 2;
    const compare = n === 6;
    const os = systems[s.system];
    const actions = compare
      ? `<div class="bsOS">${Object.entries(systems)
          .map(([id, [title]]) =>
            btn(
              id,
              (s.seen?.[id] ? "✓ " : "") + title,
              `aria-pressed="${s.system === id}"`,
            ),
          )
          .join(
            "",
          )}</div><div class="bsCompare" aria-live="polite">${os ? `<h2>${os[0]}</h2><p>${os[1]}</p><b>${{ win: "Dosya Gezgini · Microsoft Store", arch: "Dolphin (KDE) · pacman", ubuntu: "Dosyalar (GNOME) · APT" }[s.system]}</b>` : "Bir işletim sistemi seç."}</div>`
      : n === 7
        ? `<div class="bsChoices">${btn("only", "Yalnız Arch Linux")}${btn("both", label)}${btn("all", "Üçü de")}</div>`
        : diagram(n);
    root.innerHTML = `<section class="bsLab"><header>${btn("leave", "← Derse dön")}<b>Bilgisayarın içi</b><span>${n} / 13</span></header>
   <div class="bsGrid"><div><small>${stage + 1} / 3 · ${names[stage]}</small><h1 tabindex="-1">${title}</h1><p>${info}</p>
   ${n === 12 ? `<div class="bsChoices">${btn("changed", "Merhaba Arch")}${btn("saved", "Merhaba")}${btn("empty", "Boş dosya")}</div>` : !Object.hasOwn(parts, action) && n !== 7 ? btn(action, label, 'class="bsMain"') : "<b>Şemada ilgili parçayı seç.</b>"}
   <p role="status">${s.feedback || ""}</p></div><div>${actions}</div></div>
   <footer>${n ? btn("back", "← Geri") : ""}<span>${n >= 8 ? "• Kaydedilmemiş değişiklik" : "Her parçayı seçerek görevini öğrenebilirsin."}</span>${n === 13 ? btn("reset", "Tekrar dene") : ""}</footer></section>`;
    save();
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
  }
  root.onclick = (e) => {
    const key = e.target.closest("[data-bs]")?.dataset.bs;
    if (!key) return;
    if (key === "leave" || key === "exit") return exit();
    const old = s.n;
    if (key === "back" || key === "reset") {
      s.n = key === "reset" ? 0 : Math.max(0, s.n - 1);
      if (!s.n) {
        s.seen = {};
        delete s.system;
      }
      s.feedback = "";
    } else if (bootAction(s, key)) complete("basics");
    render(s.n === old ? `[data-bs="${key}"]` : "h1");
    if (old !== s.n) window.scrollTo(0, 0);
    else if (s.feedback)
      root
        .querySelector('[role="status"]')
        .scrollIntoView({ block: "nearest" });
  };
  render("h1");
}
