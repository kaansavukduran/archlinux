// The profile describes a practice target, never the computer running the browser.
const cpu = {
  ryzen: ["AMD Ryzen 5 5600", "amd"],
  zen: ["AMD Ryzen 7 7840U", "amd"],
  i5: ["Intel Core i5-12400", "intel"],
  i7: ["Intel Core i7-13620H", "intel"],
  intel: ["Başka Intel x86-64", "intel"],
  amd: ["Başka AMD x86-64", "amd"],
  apple: ["Apple M serisi", "arm"],
  snap: ["Snapdragon / ARM", "arm"],
  legacy: ["32 bit x86", "x86"],
  unknown: ["Henüz bilmiyorum", "unknown"],
};
const video = {
  rtx: ["NVIDIA GeForce RTX 4060", "nvidia", "demo"],
  gtx16: ["NVIDIA GeForce GTX 1660", "nvidia", "recent"],
  recent: ["Diğer GeForce RTX", "nvidia", "recent"],
  old: ["GTX 10 veya öncesi", "nvidia", "older"],
  dual: ["Dahili grafik + GeForce RTX", "hybrid", "recent"],
  dualOld: ["Dahili grafik + GTX 10 serisi", "hybrid", "older"],
  amd: ["AMD Radeon RX 6600", "amd"],
  apu: ["AMD Radeon (dahili)", "amd"],
  xe: ["Intel UHD / Iris Xe", "intel"],
  arc: ["Intel Arc", "intel"],
  apple: ["Apple GPU", "apple"],
  unknown: ["Modeli bilmiyorum", "unknown"],
};
const lists = {
  kind: { desktop: "Masaüstü", laptop: "Dizüstü" },
  processor: Object.fromEntries(Object.entries(cpu).map(([k, v]) => [k, v[0]])),
  card: Object.fromEntries(Object.entries(video).map(([k, v]) => [k, v[0]])),
  ram: Object.fromEntries(
    [2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((n) => [n, n + " GiB"]),
  ),
  brand: {
    asus: "ASUS",
    msi: "MSI",
    gigabyte: "Gigabyte",
    other: "Diğer / bilinmiyor",
  },
  wifi: {
    intel: "Intel Wi-Fi",
    realtek: "Realtek Wi-Fi",
    usb: "USB Wi-Fi",
    none: "Yalnız kablolu ağ",
  },
  firmware: {
    uefi: "UEFI 64 bit",
    legacy: "Eski BIOS",
    unknown: "Emin değilim",
  },
  secure: { off: "Kapalı", on: "Açık", unknown: "Emin değilim" },
  type: { nvme: "NVMe SSD", sata: "SATA SSD", hdd: "HDD" },
  content: {
    empty: "Silinebilir boş disk",
    windows: "Windows ve dosyalar",
    files: "Kişisel dosyalar",
    linux: "Linux ve dosyalar",
  },
};
export function sampleMachine(laptop = false) {
  return {
    kind: laptop ? "laptop" : "desktop",
    processor: laptop ? "i7" : "ryzen",
    card: laptop ? "dual" : "rtx",
    ram: laptop ? 16 : 8,
    brand: laptop ? "msi" : "asus",
    wifi: laptop ? "intel" : "none",
    firmware: "uefi",
    secure: laptop ? "on" : "off",
    disks: laptop
      ? [{ type: "nvme", size: 512, content: "windows" }]
      : [
          { type: "hdd", size: 512, content: "files" },
          { type: "nvme", size: 128, content: "empty" },
        ],
  };
}
const valid = (key, value) => Object.hasOwn(lists[key], value);
export function profile(d) {
  const errors = [];
  for (const key of [
    "kind",
    "processor",
    "card",
    "ram",
    "brand",
    "wifi",
    "firmware",
    "secure",
  ])
    if (!valid(key, d[key])) return null;
  if (!Array.isArray(d.disks) || !d.disks.length || d.disks.length > 6)
    return null;
  let nv = 0,
    sata = 0;
  const disks = [];
  for (const disk of d.disks) {
    if (
      !valid("type", disk.type) ||
      !valid("content", disk.content) ||
      !Number.isInteger(disk.size) ||
      disk.size < 1 ||
      disk.size > 32768
    )
      return null;
    disks.push({
      type: disk.type,
      content: disk.content,
      size: disk.size,
      name:
        disk.type === "nvme"
          ? "nvme" + nv++ + "n1"
          : "sd" + String.fromCharCode(97 + sata++),
    });
  }
  const [cpuName, hardware] = cpu[d.processor],
    [gpuName, graphics, family] = video[d.card];
  const supported =
    ["amd", "intel"].includes(hardware) &&
    ["amd", "intel", "nvidia", "hybrid"].includes(graphics);
  if (!["amd", "intel"].includes(hardware))
    errors.push(
      "Standart Arch kalıbı x86-64 ister. İşlemcin bu mimaride değilse ayrı bir uyumluluk araştırması gerekir. Emin değilsen işlemciyi doğrulamadan devam etme.",
    );
  if (graphics === "unknown" || graphics === "apple")
    errors.push(
      "Bu kart için sürücü seçimini doğrulayamadık. Modeli ve destek durumunu kontrol et.",
    );
  if (d.firmware !== "uefi")
    errors.push(
      "Bu yol 64 bit UEFI kullanır. Eski BIOS için açılış yöneticisi ve disk hazırlığı farklıdır. Önce açılış kipini doğrula.",
    );
  if (d.secure !== "off")
    errors.push(
      "Standart Arch USB’si için Secure Boot durumunu kontrol et. Windows şifreliyse kurtarma anahtarına erişmeden açılış ayarı değiştirme.",
    );
  if (!disks.some((d) => d.content === "empty" && d.size >= 32))
    errors.push(
      "Bu prova için en az 32 GiB boş deneme diski arıyoruz. Bu bir ders tercihi. Mevcut sistemi korumak için ayrı sanal diskte çalış.",
    );
  const hasWindows = disks.some((d) => d.content === "windows");
  return {
    hardware,
    graphics,
    family,
    cpuName,
    gpuName,
    brand: d.brand,
    kind: d.kind,
    firmware: d.firmware,
    secure: d.secure === "on",
    wifi: d.wifi,
    ram: Number(d.ram),
    disks,
    hasWindows,
    supported,
    errors,
  };
}
const btn = (k, label, cls = "") =>
  `<button data-mc="${k}" class="${cls}">${label}</button>`;
const select = (key, label, source, i = "") =>
  `<label>${label}<select data-spec="${key}" data-slot="${i}">${Object.entries(
    lists[key],
  )
    .map(
      ([k, title]) =>
        `<option value="${k}" ${String(source[key]) === k ? "selected" : ""}>${title}</option>`,
    )
    .join("")}</select></label>`;
const diskTitle = (d) => d.name + " · " + d.size + " GiB";
function advice(m) {
  if (!m)
    return '<p class="pcRisk">Her diske 1 ile 32768 arasında tam sayı olarak kapasite gir.</p>';
  return `<h2>Bu bilgisayarda ne değişir?</h2>
 <div class="pcDevice"><strong>${m.cpuName}</strong><span>${m.gpuName}</span><span>${m.ram} GiB RAM · ${lists.wifi[m.wifi]}</span>
 ${m.disks.map((d) => `<div><b>${diskTitle(d)}</b><span>${lists.content[d.content]}</span></div>`).join("")}</div>
 ${m.errors.length ? '<strong class="pcRisk">Gerçek kurulumdan önce dur</strong>' : "<strong>Örnek UEFI yolunu çalışabilirsin</strong>"}
 <ul>${m.errors.map((t) => "<li>" + t + "</li>").join("")}
 ${m.hasWindows ? "<li>Windows kalacaksa o diskte tüm diski sil seçeneğini kullanma. Çift açılış provasını dene.</li>" : ""}
 <li>${m.ram <= 4 ? "Bellek sınırlı. Hafif bir masaüstü için Xfce’yi dene." : "Plasma, GNOME ve Xfce’yi deneyip sana uygun düzeni seçebilirsin."}</li>
 ${m.supported ? `<li>${m.family === "older" ? "Bu eski NVIDIA örneğinde Nouveau’yu dene. Turing+ sürücüsü bu nesle uygun değil." : m.family ? "NVIDIA için Turing+ satırını incele." : "Açık kaynaklı sürücüyü dene."} ${m.graphics === "hybrid" ? "İki kartta etkin sürücüleri ayrı kontrol et." : ""}</li>` : ""}
 <li>${m.wifi === "none" ? "Kablolu bağlantıyı dene." : "Kablosuz kart için canlı sistemde önce aygıtın göründüğünü kontrol et."}</li></ul>`;
}
export function mountMachine(
  root,
  { state: s, save, exit, complete, machine, applyMachine, answers = {} },
) {
  if (!s.draft) {
    const d = sampleMachine(answers.graphics === "hybrid");
    if (answers.hardware) d.processor = answers.hardware;
    if (answers.graphics)
      d.card =
        {
          amd: "amd",
          intel: "xe",
          nvidia: answers.family === "older" ? "old" : "rtx",
          hybrid: answers.family === "older" ? "dualOld" : "dual",
        }[answers.graphics] || d.card;
    s.draft = d;
  }
  const q = (x) => root.querySelector(x);
  const render = () => {
    const d = s.draft,
      m = profile(d);
    root.innerHTML = `<section class="pcLab"><header>${btn("exit", "← Derse dön")}<b>Bilgisayarımı oluştur</b><span>${s.saved ? "✓ Kaydedildi" : "Sanal profil"}</span></header>
 <div class="pcGrid"><div><h1>Arch hangi bilgisayara kurulacak?</h1>
 <p>USB’yi hazırladığın cihaz farklı olabilir. Hedefi burada tarif et. Gerçek cihazın taranmaz. Parçalar örnektir.</p>
 <div class="pcPresets">${btn("desktop", "Örnek masaüstü")}${btn("laptop", "Örnek dizüstü")}</div>
 <div class="pcParts">${[
   ["kind", "Kasa"],
   ["brand", "Anakart veya marka"],
   ["processor", "İşlemci"],
   ["card", "Ekran kartı"],
   ["ram", "Bellek"],
   ["wifi", "Ağ kartı"],
   ["firmware", "Açılış biçimi"],
   ["secure", "Secure Boot"],
 ]
   .map(([k, l]) => select(k, l, d))
   .join("")}</div>
 <details><summary>Bunları nerede bulurum?</summary><p>Windows’ta Başlat’a Sistem Bilgisi yaz. İşlemci, RAM ve BIOS Modu özet ekranında. Kartlar için Aygıt Yöneticisi’ni, diskler için Disk Yönetimi’ni aç. Ubuntu’da Ayarlar → Hakkında ve Diskler’e bak. Mac’te Apple menüsü → Bu Mac Hakkında yolunu izle. Gerçek diskte hiçbir işlem yapma.</p></details>
 <h2>İç diskler</h2><p>Her satır bir fiziksel disk. USB’yi ekleme. GiB, kapasite birimidir. Örnek Linux adları kendi bilgisayarında değişebilir.</p>
 ${d.disks.map((disk, i) => `<div class="pcDisk">${select("type", "Disk " + (i + 1), disk, i)}<label>GiB<input type="number" min="1" max="32768" data-size="${i}" value="${Number(disk.size) || ""}"></label>${select("content", "İçerik", disk, i)}${d.disks.length > 1 ? btn("remove" + i, "Kaldır") : ""}</div>`).join("")}
 ${d.disks.length < 6 ? btn("add", "+ Disk ekle") : ""}</div>
 <div><div class="pcAdvice" aria-live="polite">${advice(m)}</div>
 <p>Seçimler bu tarayıcıda saklanır. Uygun işlemci ve ekran kartı hazırlık adımına aktarılır. Rehberli kurulumda hata yapmadan öğrenmen için her zaman ayrı, boş bir deneme diski kullanılır.</p>
 ${btn("save", "Profili kaydet ve dön", "pcApply")}</div></div></section>`;
    save();
  };
  root.onchange = (e) => {
    const t = e.target;
    if (!t.dataset.spec) return;
    const key = t.dataset.spec,
      slot = t.dataset.slot;
    const d = slot === "" ? s.draft : s.draft.disks[Number(slot)];
    d[key] = t.value;
    s.saved = false;
    render();
    q(`[data-spec="${key}"][data-slot="${slot}"]`).focus({
      preventScroll: true,
    });
  };
  root.oninput = (e) => {
    const i = e.target.dataset.size;
    if (i === undefined) return;
    s.draft.disks[Number(i)].size = Number(e.target.value);
    s.saved = false;
    q("header span").textContent = "Sanal profil";
    q(".pcAdvice").innerHTML = advice(profile(s.draft));
    save();
  };
  root.onclick = (e) => {
    const key = e.target.closest("[data-mc]")?.dataset.mc;
    if (!key) return;
    if (key === "exit") return exit();
    if (key === "save") {
      const m = profile(s.draft);
      if (!m) {
        q(".pcRisk").scrollIntoView({ block: "center" });
        return;
      }
      applyMachine(m);
      s.saved = true;
      complete("machine");
      save();
      exit();
      return;
    }
    if (key === "desktop" || key === "laptop")
      s.draft = sampleMachine(key === "laptop");
    if (key.startsWith("remove")) s.draft.disks.splice(Number(key.slice(6)), 1);
    if (key === "add")
      s.draft.disks.push({ type: "nvme", size: 256, content: "empty" });
    s.saved = false;
    render();
    if (key === "add")
      root.querySelectorAll("input")[s.draft.disks.length - 1].focus();
  };
  render();
}

// Keep only known profile choices, including profiles saved before version 4.0.
export function profileParts(m) {
  const cpuName = Object.values(cpu).find(
    ([name, vendor]) => m.cpuName === name && m.hardware === vendor,
  )?.[0];
  const gpuName = Object.values(video).find(
    ([name, card, family]) =>
      m.gpuName === name &&
      m.graphics === card &&
      (!family || m.family === family),
  )?.[0];
  return {
    ...(cpuName ? { cpuName } : {}),
    ...(gpuName ? { gpuName } : {}),
    ...(valid("ram", m.ram) ? { ram: Number(m.ram) } : {}),
  };
}
export function matchProfile(answers, m) {
  if (!m?.supported) return false;
  answers.hardware = m.hardware;
  answers.graphics = m.graphics;
  if (m.family) answers.family = m.family;
  else delete answers.family;
  delete answers.cpuName;
  delete answers.gpuName;
  Object.assign(answers, profileParts(m));
  return true;
}
export function hintsForMachine(m, id) {
  if (!m) return "";
  const diskCount = m.disks.length;
  const tip = {
    hardware: m.errors.length
      ? "Profilinde kontrol edilmesi gereken ayarlar var. Bu derste ayrı bir sanal bilgisayarla çalışabilirsin."
      : "Kayıtlı profilini yandaki seçimlere aktarabilirsin.",
    backup: m.hasWindows
      ? "Profilinde Windows var. Windows’u koruyacaksan çift açılış provasını aç. Aşağıdaki silme tercihi sadece ayrı deneme diski içindir."
      : diskCount +
        " iç disk tanımladın. Ana derste silme hedefi olarak ayrı bir boş disk kullanılır.",
    power: m.secure
      ? "Profilinde Secure Boot açık. UEFI provasını aç ve USB’nin neden başlamayabileceğini incele. Buradaki deneme cihazı hazır."
      : "",
    network:
      m.wifi === "none"
        ? "Profilinde Wi-Fi yok. Kablo ile bağlanmayı deneyebilirsin."
        : "Profilinde Wi-Fi var. Canlı sistemde kart adını kontrol ederek bağlanmayı dene.",
    desktop:
      m.ram <= 4
        ? "Az bellekli bir bilgisayarda Xfce’yi dene."
        : "Masaüstünü seçmeden oturumlar arasında geçiş yapmayı deneyebilirsin.",
    lsblk:
      diskCount +
      " diskli profilinin düzenini ayrı alıştırmada incele. Buradaki isimleri kendi bilgisayarında arama.",
  }[id];
  return tip ? '<aside class="pcContext">' + tip + "</aside>" : "";
}
