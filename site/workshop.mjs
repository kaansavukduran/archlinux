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
  ["extras", "Pacman"],
  [null, "Additional packages"],
  ["zone", "Timezone"],
  [null, "Automatic time sync (NTP)"],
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
    extras: a.extras === "nano" ? "nano" : "default",
    zone: "Istanbul",
  };
  return `<div class="globalMenu"><div class="instructionLine">Şimdi <strong>${globalItems[i][1]}</strong> satırını aç. Ok tuşlarını ve Enter’ı da kullanabilirsin.</div>${globalItems.map(([k, name], j) => `<button data-section="${j}" ${j === i ? 'aria-current="step"' : ""}><span>${name}</span><span>${j === i ? "↵" : j < i && k ? "✓ " + values[k] : ""}</span></button>`).join("")}</div>`;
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
      '<div class="fields"><span>Image to Restore</span><b>archlinux-…-x86_64.iso</b><span>Destination</span><b>' +
      (a.usb ? "ATOLYE (16 GB)" : "USB seç ↓") +
      "</b></div>"
    );
  return (
    '<div class="fields"><span>Aygıt</span><b>' +
    (a.usb ? "ATOLYE (16 GB)" : "USB seç ↓") +
    "</b><span>Önyükleme seçimi</span><b>" +
    (a.source ? "archlinux-…-x86_64.iso" : "Disk ya da ISO yansıması") +
    "</b><span>Bölüm düzeni</span><b>" +
    (a.layout ? "GPT" : "Seçilmedi") +
    "</b><span>Hedef sistem</span><b>" +
    (a.layout ? "UEFI (CSM yok)" : "Otomatik") +
    "</b></div>"
  );
}
function controls(item, f, prev) {
  const menu = mainMenu(item, f);
  if (menu) return menu;
  let part = illustration(item.id) + toolPanel(item, f);
  const prompt =
    prev?.command && prev.output
      ? "$ " + prev.command + "\n" + prev.output
      : "";
  if (prompt) part += '<pre class="logline">' + prompt + "</pre>";
  if (item.sample && item.id !== "layout")
    part += "<pre>" + item.sample + "</pre>";
  if (item.command)
    return (
      part +
      `<form id="inputLine"><label for="practice">${item.prompt}</label><input id="practice" aria-label="Komut" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="100"><button>Enter ↵</button></form><div class="example">Örneği satıra aktar<button id="copy">${item.command}</button></div>`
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
          `<button class="option" data-pick="${value}">${item.id === "desktop" ? '<span class="mini ' + value + '"><i></i></span>' : ""}<span>${label}</span><b aria-hidden="true">›</b></button>`,
      )
      .join("")
  );
}
function content(item, f, rows) {
  const { index, answers } = f;
  const links = [
    "https://wiki.archlinux.org/title/Installation_guide",
    "https://wiki.archlinux.org/title/USB_flash_installation_medium",
    "https://wiki.archlinux.org/title/Installation_guide#Boot_the_live_environment",
    "https://wiki.archlinux.org/title/Installation_guide#Connect_to_the_internet",
    "https://archinstall.archlinux.page/installing/guided.html",
    "https://wiki.archlinux.org/title/General_recommendations",
  ];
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
 <div class="brand">${icon("menu")} Arch Atölyesi <small>Kurulum simülasyonu</small></div>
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
 <div class="safe">${icon("install")} Bu bir prova. Gerçek dosyalarına ve disklerine dokunulmaz.</div></div>`
     : `<div class="work">
 <div class="instruction"><div class="counter">${osNames[answers.os]} &nbsp; / &nbsp; Adım ${index + 1} / ${rows.length}</div>
 <h1 tabindex="-1">${item.title}</h1><p>${item.help}</p>
 <a target="_blank" rel="noopener" href="${item.url || links[item.group]}">${item.url ? "Resmî siteyi aç" : "Kaynak belge"}</a></div>
 <div class="display ${klass}"><div class="caption">${mainMenu(item, f) ? "Archinstall • Main menu" : item.screen}</div><div class="screen">${controls(item, f, rows[index - 1])}<div role="alert" id="oops"></div></div></div></div>
 <div class="under">${!answers.confirm ? '<button id="prev">← Geri</button>' : "<span>Kurulum onaylandı</span>"}<span>Yalnızca sanal bilgisayar</span><button id="restart">Baştan başla</button></div>`
 }
 </div>`;
}
export function presentSetup(f, s, advance, restart, complete) {
  const desk = $("#desk");
  document.body.className = "setup";
  $("#bar").innerHTML = "";
  desk.setAttribute("aria-label", "Arch Linux kurulum provası");
  const rows = route(f),
    item = rows[f.index];
  desk.innerHTML = content(item, f, rows);
  window.scrollTo(0, 0);
  const buttons = Array.from(
    desk.querySelectorAll("[data-pick], [data-section]"),
  );
  const pick = (value) => {
    const error = choose(f, value);
    if (error) {
      $("#oops").textContent = error;
      $("#oops").scrollIntoView({ block: "nearest" });
      return;
    }
    delete f.inside;
    if (f.index === route(f).length && applySetup(f, s)) return complete();
    advance();
  };
  for (const button of buttons) {
    button.onclick = () => {
      if (button.dataset.pick) return pick(button.dataset.pick);
      if (button.hasAttribute("aria-current")) {
        f.inside = item.id;
        advance();
      } else {
        const name = globalItems.find(([id]) => id === item.id)[1];
        $("#oops").textContent =
          "Bu provada menüyü sırayla dolduruyoruz. Şimdi " +
          name +
          " seçeneğini aç.";
        $("#oops").scrollIntoView({ block: "nearest" });
      }
    };
    button.onkeydown = (e) => {
      const dir = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -1, ArrowRight: 1 }[
        e.key
      ];
      if (!dir) return;
      e.preventDefault();
      buttons[
        (buttons.indexOf(button) + dir + buttons.length) % buttons.length
      ].focus();
    };
  }
  if ($("#prev"))
    $("#prev").onclick = () => {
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
  if (item.command) {
    $("#copy").onclick = () => {
      $("#practice").value = item.command;
      $("#practice").focus();
    };
    $("#inputLine").onsubmit = (e) => {
      e.preventDefault();
      pick($("#practice").value);
    };
  }
  if (f.index) $(".instruction h1").focus({ preventScroll: true });
  if (innerWidth >= 800 && buttons.length && item.group >= 2)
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
