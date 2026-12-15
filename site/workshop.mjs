import { matchProfile, hintsForMachine } from "./machine.mjs";
import { practiceLinks } from "./practices.mjs";
import { cpus, cards, families, hasNvidia, cardError } from "./graphics.mjs";
import { version } from "./version.mjs";
import { safeguard } from "./safety.mjs";
import { lessonNotes, readings } from "./teaching.mjs";
import { route, phases, choose, back, applySetup, osNames } from "./setup.mjs";
import { icon } from "./art.mjs";
const $ = (q) => document.querySelector(q);
const art = {
  win: '<path fill="#1688e9" d="M4 11l25-4v23H4zm28-5 28-4v28H32zM4 33h25v23L4 52zm28 0h28v29l-28-5z"/>',
  mac: '<rect x="3" y="3" width="58" height="58" rx="13" fill="#68bcff"/><path d="M37 3h11q13 0 13 13v32q0 13-13 13H35q-5-8-4-24H21Q25 16 37 3" fill="#e3f0ff"/><path d="M16 16v7m31-7v7M14 42q15 12 36-1" fill="none" stroke="#183965" stroke-width="3" stroke-linecap="round"/>',
  ubuntu:
    '<circle cx="32" cy="32" r="30" fill="#e95722"/><g fill="white">' +
    [0, 120, 240]
      .map(
        (t) =>
          '<g transform="rotate(' +
          t +
          ' 32 32)"><circle cx="11" cy="32" r="4.7"/><path fill="none" stroke="white" stroke-width="6" d="M18 25Q24 13 38 17"/></g>',
      )
      .join("") +
    "</g>",
};
const osIcon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 64 64">' + art[k] + "</svg>";
function illustration(id) {
  if (["insert", "eject", "power", "remove"].includes(id))
    return `<svg class="usbArt" aria-hidden="true" viewBox="0 0 300 104">
 <g stroke="#263f5c" stroke-width="3" stroke-linejoin="round">
 <rect x="14" y="18" width="104" height="70" rx="9" fill="#99afc8"/><rect x="14" y="12" width="104" height="68" rx="9" fill="#e7f2ff"/>
 <rect x="59" y="35" width="47" height="24" rx="3" fill="#122943"/><path d="M66 43h33" stroke="#71b6fe" stroke-width="6"/>
 <path d="M130 48h34m-26-9-9 9 9 9" stroke="#1670c7" fill="none" transform="${["remove", "eject"].includes(id) ? "rotate(180 147 48)" : ""}"/>
 <rect x="177" y="31" width="46" height="34" rx="3" fill="#d2dfed"/><path d="M187 41h10m-10 13h10" stroke-width="5"/>
 <rect x="210" y="24" width="78" height="53" rx="8" fill="#145eaf"/><rect x="210" y="20" width="78" height="50" rx="8" fill="#2d91f7"/>
 <path stroke="#e9f5ff" d="M226 45h30m-22 0 7-8h8m-9 8 7 8h8"/><circle fill="#cafaea" cx="273" cy="45" r="4"/>
 </g></svg>`;
  return "";
}
const bootScreens = [
  "power",
  "key",
  "boot",
  "medium",
  "remove",
  "linux",
  "services",
];
const globalItems = [
  ["language", "Archinstall language"],
  ["locale", "Locales"],
  ["mirror", "Mirrors and repositories"],
  ["partition", "Disk configuration"],
  ["swap", "Swap"],
  ["loader", "Bootloader"],
  ["kernel", "Kernels"],
  [null, "Additional firmware"],
  ["hostname", "Hostname"],
  ["user", "Authentication"],
  ["profile", "Profile"],
  ["audio", "Applications"],
  ["manager", "Network configuration"],
  ["pacman", "Pacman"],
  ["extras", "Additional packages"],
  ["zone", "Timezone"],
  ["ntp", "Automatic time sync (NTP)"],
  [null, "Save configuration"],
  ["summary", "Install"],
  [null, "Abort"],
];

function mainMenu(item, f) {
  const i = globalItems.findIndex(([id]) => id === item.id);
  if (i < 0 || f.inside === item.id) return "";
  const a = f.answers;
  const values = {
    language: "English",
    locale: a.locale === "tr" ? "tr_TR" : "en_US",
    mirror: a.mirror === "local" ? "Türkiye" : "Default",
    partition: "ext4",
    swap: a.swap === "yes" ? "zram" : "off",
    loader: "systemd-boot",
    kernel: "linux",
    hostname: "arch",
    user: "ada",
    profile: a.desktop,
    audio: "PipeWire",
    manager: "NetworkManager",
    pacman: "Default",
    extras: a.extras === "zip" ? "zip" : "—",
    ntp: "Yes",
    zone: "Istanbul",
  };
  return `<div class="globalMenu"><div class="instructionLine">“${menuNames[i]}” için <strong>${globalItems[i][1]}</strong> satırına dokun. Bilgisayarda oklar ve Enter da çalışır.<label class="translate"><input type="checkbox" id="translate" ${f.translate !== false ? "checked" : ""}> Türkçe anlamları göster</label></div><div class="menuRows">${globalItems.map(([k, name], j) => `<button data-section="${j}" ${j === i ? 'aria-current="step"' : ""}><span><span lang="en">${name}</span><small>${menuNames[j]}</small></span><span>${j === i ? "↵" : j < i && k ? "✓ " + values[k] : ""}</span></button>`).join("")}</div></div>`;
}
function toolPanel(item, f) {
  const a = f.answers;
  if (
    item.group !== 1 ||
    !["source", "usb", "layout", "mode", "write"].includes(item.id)
  )
    return "";
  if (a.os === "mac")
    return (
      '<div class="etch">' +
      ["Flash from file", "Select target", "Flash!"]
        .map(
          (v, i) =>
            '<span class="' +
            (i === ["source", "usb", "write"].indexOf(item.id)
              ? "current"
              : "") +
            '">' +
            v +
            "</span>",
        )
        .join("") +
      "</div>"
    );
  if (a.os === "ubuntu")
    return (
      '<div class="fields"><span>Image to Restore</span><b>archlinux-2026.12.01-x86_64.iso</b><span>Destination</span><b>' +
      (a.usb ? "ATOLYE (16 GB)" : "USB seç ↓") +
      "</b></div>"
    );
  return (
    '<div class="fields"><span>Aygıt</span><b>' +
    (a.usb ? "ATOLYE (16 GB)" : "USB seç ↓") +
    "</b><span>Önyükleme seçimi</span><b>" +
    (a.source
      ? "archlinux-2026.12.01-x86_64.iso"
      : "Disk ya da ISO yansıması") +
    "</b><span>Bölüm düzeni</span><b>" +
    (a.layout ? "GPT" : "Seçilmedi") +
    "</b><span>Hedef sistem</span><b>" +
    (a.layout ? "UEFI (CSM yok)" : "Otomatik") +
    "</b></div>"
  );
}
function dictionary(item, answers, source) {
  const notes = lessonNotes(item, answers);
  const heading =
    {
      hardware: "İşlemci, ekran kartı ve RAM nedir?",
      gpu: "Kartımın modelini nereden öğrenirim?",
      verify: "Kontrol kodunu nerede bulurum?",
      power: "UEFI ve Secure Boot nedir?",
      layout: "UEFI, GPT ve CSM nedir?",
      boot: "UEFI nerede? Diğer iki satır ne?",
      uefi: "Komut ve root@archiso ne demek?",
      lsblk: "Komutu parça parça açıkla",
      archinstall: "Program nerede? # ne demek?",
      fs: "ext4 ve /home nedir?",
      user: "Kullanıcı hesabı nedir?",
      kernel: "Çekirdek ne yapar?",
      encrypt: "EFI ve şifreleme nedir?",
    }[item.id] || "Bu ekrandaki kelimeleri açıkla";
  const hashHelp = item.hash
    ? "<p>Gerçek indirmede <b>archlinux.org/download/</b> sayfasında “Checksums and signatures” başlığının altında SHA256 satırını bulursun. İndirdiğin dosyanın olduğu klasörde " +
      (answers.os === "win" ? "PowerShell" : "Terminal") +
      " açılır. Aşağıdaki komutta dosya adını kendi indirdiğin sürüme göre yazarsın. Resmî değer de aynı sürümden olmalı. Küçük ve büyük harfler aynı değeri gösterir. Ayrıca imzayı doğrulamak gerekir.</p><code>" +
      item.hash +
      "</code>"
    : "";
  return `<details class="gloss"><summary>${heading}</summary><dl>${notes.map(([word, meaning]) => `<dt>${word}</dt><dd>${meaning}</dd>`).join("")}</dl>${hashHelp}<small>İstersen yeni sekmede <a target="_blank" rel="noopener" href="${source}">${item.url ? "resmî siteyi" : "teknik belgeyi"}</a> inceleyebilirsin. Bu ders için gerekmez.</small></details>`;
}
function resultBoard(item, f) {
  const order = f.order || [0, 1, 2];
  const r = readings[item.id];
  const isDisk = item.id === "lsblk";
  const output = isDisk
    ? ""
    : `<pre class="logline">${item.output || item.prompt}</pre>`;
  const options = r.options || [["continue", r.next]];
  const pick = options
    .map(
      ([key, label]) =>
        `<button class="option ${isDisk ? "diskLine" : ""}" data-pick="${key}">${
          isDisk
            ? label
                .split("|")
                .map((_, ix, group) => group[order[ix]])
                .map((v) => "<span>" + v + "</span>")
                .join("")
            : "<span>" + label + '</span><b aria-hidden="true">›</b>'
        }</button>`,
    )
    .join("");
  const columns = isDisk
    ? '<div class="diskLine headings">' +
      order
        .map(
          (i) =>
            "<span>" +
            ["NAME<br>Ad", "SIZE<br>Boyut", "MODEL<br>Model"][i] +
            "</span>",
        )
        .join("") +
      "</div>"
    : "";
  return `<div class="resultBoard">${output}${r.question ? "<strong>" + r.question + "</strong>" : ""}${columns}${pick}</div>`;
}
const menuNames = [
  "Kurucunun dili",
  "Klavye ve bölge",
  "İndirme sunucuları",
  "Disk ayarları",
  "Takas alanı",
  "Açılış programı",
  "Çekirdekler",
  "Ek aygıt yazılımı",
  "Bilgisayar adı",
  "Kullanıcı ve parola",
  "Kurulacak sistem türü",
  "Uygulamalar",
  "Ağ ayarları",
  "Paket yöneticisi",
  "Ek programlar",
  "Saat dilimi",
  "Otomatik saat ayarı",
  "Ayarları kaydet",
  "Kur",
  "Vazgeç",
];
function visual(item, f) {
  if (f.reading) return "";
  let keyboard = "";
  if (item.id === "uefi") {
    if (f.keymap === "trq" || f.keymap === "trf")
      keyboard = `<div class="remember" role="status">Türkçe ${f.keymap === "trq" ? "Q" : "F"} bu USB oturumu için seçildi. Şimdi cat komutunu dene.</div>`;
    else
      keyboard =
        '<details class="gloss keyHelp"><summary>Türkçe klavyede / ve _ yazamıyorum</summary><p>USB önce ABD tuş düzeniyle açılır. Türkçe Q için loadkeys trq, Türkçe F için loadkeys trf yazıp Enter’a bas. Bu seçim geçicidir. Tarayıcının klavyesi değişmez.</p><button class="labLink" data-pick="loadkeys trq">Türkçe Q dene · loadkeys trq</button><button class="labLink" data-pick="loadkeys trf">Türkçe F dene · loadkeys trf</button></details>';
  }
  if (
    ["boot", "power", "layout", "uefi", "loader", "remove"].includes(item.id)
  ) {
    const internal = ["loader", "remove"].includes(item.id);
    return (
      `<div class="pathway" aria-label="Açılış sırası"><span>${icon("power")}Güç</span><b>→</b><span>${icon("pc")}UEFI</span><b>→</b><span>${icon(internal ? "files" : "install")}${internal ? "İç disk" : "USB"}</span></div>` +
      keyboard
    );
  }
  if (item.id === "archinstall" || item.id === "disk")
    return (
      '<div class="remember">' +
      icon("pc") +
      "<span><b>Bulduğumuz disk</b>nvme0n1 · 128 GB · BOS-SSD</span></div>"
    );
  return "";
}
function hardwareFields(a, initial) {
  const field = (key, title, list, unknown) =>
    `<label>${title}<select id="setup-${key}" data-part="${key}">
    <option value="">${unknown}</option>
    ${Object.entries(list)
      .map(
        ([id, label]) =>
          `<option value="${id}" ${a[key] === id ? "selected" : ""}>${label}</option>`,
      )
      .join("")}
    </select></label>`;
  const example = !a.hardware || cardError(a);
  const hint =
    !a.hardware && !a.graphics
      ? "Örnek kullan · AMD + RTX 4060"
      : !a.hardware
        ? "Örnek işlemci seç · AMD"
        : "Örnek RTX 4060 ile dene";
  return `<div class="targetParts">
    ${initial ? field("hardware", "İşlemci (CPU)", cpus, "İşlemci seç") : ""}
    ${field("graphics", "Ekran kartı (GPU)", cards, "Ekran kartı seç")}
    ${hasNvidia(a) ? field("family", "NVIDIA serisi", families, "Modeli bilmiyorum") : ""}
    ${initial && hasNvidia(a) && !a.family && a.os === "win" ? "<small>Modeli görmek için Başlat’a sağ tıkla. Aygıt Yöneticisi → Görüntü bağdaştırıcıları bölümünü aç.</small>" : ""}
    ${a.graphics === "hybrid" ? "<small>Bu örnekte dahili kart ve NVIDIA aynı bilgisayarda.</small>" : ""}
    ${example ? `<button id="samplePC">${hint}</button>` : ""}
    ${initial ? '<button id="partsReady">Devam et →</button>' : ""}
  </div>`;
}
function hardwareGuide(s) {
  const profile = s.suggested;
  const usable =
    profile?.route === "eligible" &&
    Object.hasOwn(cpus, profile.cpu) &&
    Object.hasOwn(cards, profile.gpu);
  return (
    `<button class="labLink" data-act="lab:hardware">Bilgisayarımın özelliklerini nasıl bulurum? →</button>` +
    '<button class="labLink" data-act="lab:machine">Kendi bilgisayarımı oluştur →</button>' +
    (s.machine?.supported?'<button class="labLink" id="applyPC">Kayıtlı bilgisayarımı kullan</button>':"") +
    (usable
      ? `<button class="labLink" id="useProfile">Seçimlerimi getir · ${cpus[profile.cpu]} + ${cards[profile.gpu]}</button>`
      : profile
        ? "<p>Donanım dersindeki hedef için burada örnek bir bilgisayarla çalışabilirsin.</p>"
        : "")
  );
}
function controls(item, f) {
  if (f.reading) return resultBoard(item, f);
  if (item.id === "key")
    return '<div class="postShow"><div class="fwMark" aria-hidden="true"><span></span>ATÖLYE</div><small>UEFI x64 · Secure Boot Disabled<br>' + (Number(f.answers.ram)||8) * 1024 + ' MiB RAM · USB ATOLYE</small><button class="option" data-pick="f12">F12 &nbsp; Boot Menu <b>›</b></button><button class="option" data-act="lab:firmware">Del &nbsp; Setup · Ayarlar provası <b>›</b></button></div>';
  if (item.id === "hardware") return hardwareFields(f.answers, true);
  if (item.id === "gpu" && cardError(f.answers))
    return "<span>Önce kartını ve varsa NVIDIA serisini seç. Sürücü listesi burada açılacak.</span>";
  const drill = safeguard(item.id, f);
  if (drill)
    return (
      (drill[3] || "") +
      drill[2]
        .map(
          ([key, label]) =>
            `<button class="option" data-pick="${key}">${label}</button>`,
        )
        .join("")
    );
  const menu = mainMenu(item, f);
  if (menu) return menu;
  let part = illustration(item.id) + toolPanel(item, f);
  if (item.id === "verify")
    return `<div class="hashList"><pre>${item.sample}</pre>${item.options.map(([k, label], index) => '<button class="option" data-pick="' + k + '"><span><b>Sonuç ' + (index + 1) + "</b><br>" + label + "</span></button>").join("")}</div>`;
  if (item.sample && item.id !== "layout")
    part += "<pre>" + item.sample + "</pre>";
  if (item.command)
    return (
      part +
      `<div class="example"><span>1. Aşağıdaki komuta dokun. Satıra yerleşecek. İstersen kendin de yazabilirsin.</span><button id="copy" aria-label="Komutu satıra yerleştir: ${item.command}">${item.command}</button></div><form id="inputLine"><label for="practice"><span>${item.prompt}</span><input id="practice" aria-label="Komut" placeholder="Komut satırı" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="100"></label><button>2. Çalıştır <span>Enter ↵</span></button></form>`
    );
  if (item.id === "login")
    part +=
      '<div class="avatar">' +
      icon("pc") +
      "<strong>ada</strong><span>••••••••</span></div>";
  return (
    part +
    item.options
      .map(
        ([value, label]) =>
          `<button class="option" data-pick="${value}">${item.id === "desktop" && !f.pickPlasma ? '<span class="mini ' + value + '"><i></i></span>' : ""}<span>${label}</span><b aria-hidden="true">›</b></button>`,
      )
      .join("")
  );
}
function signaturePractice(s) {
  return `<details class="gloss signature"><summary>İmzayı da kontrol edelim ${s.learned?.signature ? "✓" : ""}</summary>
 <p>SHA256 dosyanın içeriğini karşılaştırır. Dosyayı kimin yayımladığını kontrol etmek için ayrıca dijital imza kullanılır.</p>
 <p>1. Aynı tarihli <b>.iso</b> ve <b>.iso.sig</b> dosyalarını eşleştir. Biri kalıp, diğeri onun imzası.</p>
 <p>2. <b>archlinux.org/download/</b> sayfasında imzalayan kişinin anahtarını bul. Anahtarın uzun kimlik numarasına parmak izi denir. Güvenilir bir kaynaktan tam değeri doğrula. Aşağıdaki örnek 1 Aralık 2026 kalıbından.</p>
 <code>3E80 CA1A 8B89 F69C BA57 D98A 76A5 EF90 5444 9A5C</code>
 <p>3. İmza denetim aracı GnuPG ve doğruladığın açık anahtar hazırsa dosyaların olduğu klasörde örnek komut şöyle görünür.</p>
 <code>gpg --verify archlinux-2026.12.01-x86_64.iso.sig archlinux-2026.12.01-x86_64.iso</code>
 <p>Bu provada komut çalıştırman gerekmiyor. Hangi örnekte imzayı ve imzalayan anahtarı birlikte doğruladık?</p>
 <button data-check="bad">BAD signature · İmza geçersiz</button>
 <button data-check="unknown">Good signature · Anahtarı tanımıyorum</button>
 <button data-check="ok">Good signature · Doğruladığım tam parmak izi eşleşiyor</button>
 <p role="status" class="signResult"></p></details>`;
}
function content(item, f, rows, s) {
  const { index, answers } = f;
  const links = [
    "https://wiki.archlinux.org/title/Installation_guide",
    "https://wiki.archlinux.org/title/USB_flash_installation_medium",
    "https://wiki.archlinux.org/title/Installation_guide#Boot_the_live_environment",
    "https://wiki.archlinux.org/title/Installation_guide#Connect_to_the_internet",
    "https://archinstall.archlinux.page/installing/guided.html",
    "https://wiki.archlinux.org/title/General_recommendations",
  ];
  const example = {
    uefi: "welcome",
    lsblk: "lsblk",
    archinstall: "menu",
    language: "menu",
    summary: "missing",
    confirm: "missing",
  }[item.id];
  const drill = safeguard(item.id, f);
  const result = f.reading ? readings[item.id] : null;
  const klass =
    item.id === "login"
      ? "login"
      : item.command ||
          (bootScreens.includes(item.id) && item.id !== "power") ||
          item.group === 4 ||
          item.id === "reboot"
        ? "black"
        : answers.os;
  return `<div class="build">
 <div class="brand">${icon("menu")} Arch Atölyesi <small>Prova · ${version}</small><button class="mapOpen" data-act="lab:map">Ders haritası</button></div>
 <ol aria-label="Kurulum aşamaları">${phases.map((t, i) => `<li class="${i < item.group ? "passed" : i === item.group ? "now" : ""}" ${i === item.group ? 'aria-current="step"' : ""}><b>${i < item.group ? "✓" : i + 1}</b> ${t}</li>`).join("")}</ol>
 ${
   !index
     ? `<div class="welcome"><h1>${item.title}</h1><p>${item.help}</p><div class="os">${Object.entries(
         osNames,
       )
         .map(
           ([k, name]) =>
             `<button data-pick="${k}">${osIcon(k)}<strong>${name}</strong><span>${{ win: "Rufus", mac: "balenaEtcher", ubuntu: "Disk Kalıbı Yazıcısı" }[k]} <b>→</b></span></button>`,
         )
         .join("")}</div>
 <button class="bsStart" data-act="lab:basics">${s.learned?.basics?"✓ Bilgisayarın içini tekrar incele":"İlk kez başlıyorum · Bilgisayar nasıl çalışır?"} →</button>
 <details class="firstHelp"><summary>Hangisini seçeyim? USB bellek nedir?</summary><p>${lessonNotes(item, answers)[2][1]}</p><p>${lessonNotes(item, answers)[1][1]} Hangi sistemi seçersen altındaki programı kullanarak USB belleği hazırlayacaksın.</p></details>
 <div class="safe">${icon("install")} Bu bir prova. Gerçek dosyalarına ve disklerine dokunulmaz.</div></div>`
     : `<div class="work">
 <div class="instruction"><div class="counter">${osNames[answers.os]} &nbsp; / &nbsp; Adım ${index + 1} / ${rows.length}</div>
 <h1 tabindex="-1">${drill?.[0] || result?.title || item.title}</h1><p>${drill?.[1] || result?.explain || item.help}</p>
 ${visual(item, f)}
 ${hintsForMachine(s.machine,item.id)}
 ${practiceLinks(item.id, s.learned)}
 ${item.id === "hardware" ? hardwareGuide(s) : ""}
 ${item.id === "gpu" ? hardwareFields(answers, false) : ""}
 ${["archinstall", "language"].includes(item.id) ? '<button class="labLink" data-act="lab:installer">Serbest prova · 20 menüyü kendin dene →</button>' : ""}
 ${["key", "network"].includes(item.id) ? '<button class="labLink" data-act="lab:bootlab">Benim ekranım farklıysa ne yaparım? →</button>' : ""}
 ${example ? '<button class="labLink" data-act="real:' + example + '">Gerçek Arch ekranında nasıl görünüyor? →</button>' : ""}
 ${dictionary(item, answers, item.url || links[item.group])}
 ${item.id === "verify" ? signaturePractice(s) : ""}</div>
 <div class="display ${klass}"><div class="caption">${result ? "Komutun cevabı" : item.command ? "Terminal · USB’den çalışan Linux" : mainMenu(item, f) ? "Archinstall • Ana menü" : item.screen}</div><div class="screen">${controls(item, f)}<div role="alert" id="oops"></div></div></div></div>
 <div class="under">${!answers.confirm ? '<button id="prev">← Geri</button>' : "<span>Kurulum onaylandı</span>"}<span>Yalnızca sanal bilgisayar</span><button id="restart">Baştan başla</button></div>`
 }
 </div>`;
}
export function presentSetup(f, s, advance, restart, complete, persist) {
  const desk = $("#desk");
  document.body.className = "setup";
  $("#bar").innerHTML = "";
  desk.setAttribute("aria-label", "Arch Linux kurulum provası");
  const rows = route(f),
    item = rows[f.index];
  desk.innerHTML = content(item, f, rows, s);
  for (const b of desk.querySelectorAll("[data-check]"))
    b.onclick = () => {
      const choice = b.dataset.check;
      const status = desk.querySelector(".signResult");
      status.textContent = {
        bad: "Dur. Dosya veya imza uyuşmuyor. Doğru tarihli çifti resmî kaynaktan tekrar edin. USB’ye yazma.",
        unknown:
          "Dur. İmza bu anahtarla eşleşiyor ama anahtarın kime ait olduğunu bilmiyorsun. Yalnızca ada güvenme. Anahtarın parmak izini doğrula.",
        ok: "✓ İmza ve doğruladığın anahtar eşleşiyor. Anahtar halkası kişiye güven belirtmese de ayrı olarak doğruladığın parmak izini kontrol edebilirsin. Şimdi üstteki SHA256 değerlerini de karşılaştır.",
      }[choice];
      if (choice === "ok") {
        s.learned ??= {};
        s.learned.signature = true;
        persist();
      }
      status.scrollIntoView({ block: "nearest" });
    };
  window.scrollTo(0, 0);
  if ($("#translate"))
    $("#translate").onchange = (e) => {
      f.translate = e.currentTarget.checked;
      persist();
    };
  const buttons = Array.from(
    desk.querySelectorAll("[data-pick], [data-section]"),
  );
  const rowsBox = $(".menuRows");
  const target = rowsBox?.querySelector("[aria-current]");
  const center = (el) => {
    if (rowsBox)
      rowsBox.scrollTop =
        el.offsetTop - (rowsBox.clientHeight - el.offsetHeight) / 2;
  };
  if (target) center(target);
  if ($("#translate"))
    $("#translate").addEventListener("change", () => center(target));
  const pick = (value) => {
    const error = choose(f, value);
    if (error) {
      $("#oops").textContent = error;
      $("#oops").scrollIntoView({ block: "nearest" });
      return;
    }
    delete f.inside;
    delete f.typed;
    if (f.index === route(f).length && applySetup(f, s)) return complete();
    advance();
  };
  // Preserve focus and scroll while editing a part, including on a phone.
  if (item.id === "hardware" || item.id === "gpu") {
    const a = f.answers;
    const redraw = (id) => {
      const y = window.scrollY,
        open = $(".gloss").open;
      advance();
      $(".gloss").open = open;
      window.scrollTo(0, y);
      $("#" + id).focus();
    };
    for (const select of desk.querySelectorAll("[data-part]"))
      select.onchange = () => {
        const part = select.dataset.part;
        if (
          part === "graphics" &&
          hasNvidia(a) !== hasNvidia({ graphics: select.value })
        )
          delete a.family;
        a[part] = select.value;
        redraw(select.id);
      };
    if ($("#samplePC"))
      $("#samplePC").onclick = () => {
        const cpuOnly = !a.hardware && a.graphics;
        if (!a.hardware) a.hardware = "amd";
        if (!a.graphics) a.graphics = "nvidia";
        if (!cpuOnly && hasNvidia(a) && cardError(a)) a.family = "demo";
        redraw(
          cardError(a)
            ? "setup-family"
            : item.id === "hardware"
              ? "partsReady"
              : "setup-graphics",
        );
      };
    if ($("#applyPC"))
      $("#applyPC").onclick = () => {
        matchProfile(a, s.machine);
        redraw("partsReady");
      };
    if ($("#useProfile"))
      $("#useProfile").onclick = () => {
        a.hardware = s.suggested.cpu;
        a.graphics = s.suggested.gpu;
        delete a.family;
        redraw(hasNvidia(a) ? "setup-family" : "partsReady");
      };
    if ($("#partsReady")) $("#partsReady").onclick = () => pick(a.hardware);
  }
  for (const button of buttons) {
    button.onclick = () => {
      if (button.dataset.pick) return pick(button.dataset.pick);
      if (button.hasAttribute("aria-current")) {
        f.inside = item.id;
        advance();
      } else {
        const name = globalItems.find(([id]) => id === item.id)[1];
        $("#oops").textContent =
          "Bu satırın anlamı “" +
          menuNames[Number(button.dataset.section)] +
          "”. Şimdi " +
          menuNames[
            globalItems.findIndex(([id]) => id === item.id)
          ].toLocaleLowerCase("tr") +
          " için " +
          name +
          " seçeneğini aç.";
        center(target);
        $("#oops").scrollIntoView({ block: "nearest" });
      }
    };
    button.onkeydown = (e) => {
      const jump = rowsBox && innerWidth > 640 ? 10 : 1;
      const dir = {
        ArrowDown: 1,
        ArrowUp: -1,
        ArrowLeft: -jump,
        ArrowRight: jump,
      }[e.key];
      if (!dir) return;
      e.preventDefault();
      buttons[
        (buttons.indexOf(button) + dir + buttons.length) % buttons.length
      ].focus();
    };
  }
  if ($("#prev"))
    $("#prev").onclick = () => {
      delete f.typed;
      if (f.inside) delete f.inside;
      else back(f);
      advance();
    };
  if ($("#restart"))
    $("#restart").onclick = () => {
      if (
        confirm(
          "Kurulum provasını baştan başlatmak istiyor musun? Masaüstü notların korunur.",
        )
      )
        restart();
    };
  $(".build").onkeydown = (e) => {
    if (item.id === "key" && e.key === "Delete") {
      e.preventDefault();
      desk.querySelector('[data-act="lab:firmware"]').click();
      return;
    }
    if (e.repeat && e.key === "Enter") {
      e.preventDefault();
      return;
    }
    if (
      e.key === "Escape" &&
      $("#prev") &&
      (f.inside || f.check || f.reading || f.pickPlasma)
    ) {
      e.preventDefault();
      $("#prev").click();
    }
  };
  if (item.command && !f.reading) {
    $("#practice").value = f.typed || "";
    $("#practice").oninput = (e) => {
      f.typed = e.target.value;
      persist();
    };

    $("#copy").onclick = () => {
      $("#practice").value = item.command;
      f.typed = item.command;
      persist();
      $("#oops").textContent = "";
      $("#inputLine button").focus({ preventScroll: true });
      $("#inputLine").scrollIntoView({ block: "nearest" });
    };
    $("#inputLine").onsubmit = (e) => {
      e.preventDefault();
      pick($("#practice").value);
    };
  }
  if (f.index) $(".instruction h1").focus({ preventScroll: true });
  if (
    innerWidth >= 800 &&
    buttons.length &&
    item.group >= 2 &&
    !item.command &&
    !f.reading &&
    item.id !== "confirm"
  )
    (
      desk.querySelector('[aria-current="step"][data-section]') || buttons[0]
    ).focus({ preventScroll: true });
  if (item.id === "key")
    buttons.forEach((b) =>
      b.addEventListener("keydown", (e) => {
        if (e.key === "F12") {
          e.preventDefault();
          pick("f12");
        }
      }),
    );
}
