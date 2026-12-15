import { icon } from "./art.mjs";

// These four practice desktops share the wallpaper, not the student's files.
// Every action changes a small in-memory workspace. No real process is started.
const sessions = {
  Plasma: [
    "KDE Plasma",
    "Dolphin",
    "Konsole",
    "Kate",
    "Alt panelden uygulamaları açar, küçültür ve geri getirirsin.",
  ],
  GNOME: [
    "GNOME",
    "Dosyalar",
    "Konsol",
    "Metin Düzenleyici",
    "Üst köşedeki Etkinlikler açık pencereler arasında seçim yapmanı sağlar.",
  ],
  Xfce: [
    "Xfce",
    "Thunar",
    "Xfce Terminal",
    "Mousepad",
    "Çalışma alanları aynı oturumda farklı pencere grupları tutar.",
  ],
  Hyprland: [
    "Hyprland",
    "Dolphin",
    "kitty",
    "Kate",
    "Hyprland bir Wayland birleştiricisidir. Pencereleri yan yana veya üst üste yerleştirir.",
  ],
};
const ids = Object.keys(sessions);
const appIds = ["files", "term", "note"];
const label = (id, k) => sessions[id][1 + appIds.indexOf(k)];
const clamp = (n) => Math.min(1, Math.max(0, n));
const visible = (d) =>
  Object.keys(d.apps).filter((k) => d.apps[k].ws === d.ws && !d.apps[k].min);
export function newSession(id) {
  return {
    id,
    desk: { apps: {}, active: "", ws: 1, menu: false, historyFlags: {} },
    history: [],
  };
}
export function hyprKey(key) {
  const k = key.toLowerCase();
  return Object.hasOwn(shortcuts, k) ? shortcuts[k][0] : undefined;
}
// Chosen for this exercise. Real bindings depend on the user's configuration.
const shortcuts = {
  arrowup: ["left", "↑", "Yukarı"],
  arrowdown: ["right", "↓", "Aşağı"],
  q: ["term", "Q", "Terminal"],
  e: ["files", "E", "Dolphin"],
  arrowleft: ["left", "←", "Sola"],
  arrowright: ["right", "→", "Sağa"],
  c: ["close", "C", "Kapat"],
  1: ["ws1", "1", "Alan 1"],
  2: ["ws2", "2", "Alan 2"],
};
export function sessionAction(s, action, point) {
  const d = s.desk,
    f = d.historyFlags;
  if (action === "undo") {
    if (s.history.length) s.desk = s.history.pop();
    return;
  }
  const before = structuredClone(d);
  const [key, k] = action.split("-");
  const app = d.apps[k];
  const focus = (id) => {
    d.active = id;
    if (
      id === "term" &&
      d.apps.files &&
      visible(d).length === 2 &&
      s.id === "Hyprland"
    )
      f.tiled = true;
  };
  const refresh = () => focus(visible(d).at(-1) || "");
  const open = (id) => {
    const w = (d.apps[id] ??= {
      pos: { files: [0.22, 0.32], term: [0.75, 0.55], note: [0.82, 0.72] }[id],
      min: false,
      max: false,
      ws: d.ws,
    });
    d.ws = w.ws;
    w.min = false;
    d.menu = false;
    focus(id);
  };
  const close = (id) => {
    if (!visible(d).includes(id)) return;
    if (
      id === "term" &&
      f.tiled &&
      d.active === "term" &&
      d.apps.files?.ws === 1 &&
      d.ws === 1
    )
      f.expanded = true;
    if (id === "files" && f.switched && d.apps.note) f.filesClosed = true;
    delete d.apps[id];
    if (d.active === id) refresh();
  };
  if (action === "menu") d.menu = !d.menu;
  else if (appIds.includes(action)) {
    if (action === "note" && d.apps.files?.folder) f.read = true;
    open(action);
  } else if (action === "documents" && d.apps.files) {
    d.apps.files.folder = true;
    focus("files");
  } else if (action === "home" && d.apps.files) {
    d.apps.files.folder = false;
    focus("files");
  } else if (["pwd", "ls", "clear"].includes(action) && d.apps.term) {
    d.apps.term.line = action;
    if (action === "pwd" && d.apps.term.ws === 2 && d.apps.files?.ws === 1)
      f.path = true;
    focus("term");
  } else if (action === "ws1" || action === "ws2") {
    d.menu = false;
    d.ws = action === "ws1" ? 1 : 2;
    if (d.ws === 2 && f.expanded && d.apps.files?.ws === 1) f.second = true;
    refresh();
  } else if (action === "close") close(d.active);
  else if (action === "left" || action === "right") {
    const order = visible(d);
    if (order.length === 2) focus(order[action === "left" ? 0 : 1]);
  } else if (app) {
    if (key === "close") close(k);
    else if (key === "max") {
      focus(k);
      app.max = !app.max;
      if (k === "files" && app.max) f.large = true;
    } else if (key === "min" || (key === "task" && d.active === k)) {
      app.min = true;
      d.menu = false;
      if (k === "files" && f.moved) f.minimized = true;
      if (d.active === k) refresh();
    } else if (key === "move" && !app.max) {
      focus(k);
      app.pos = point
        ? point.map(clamp)
        : [app.pos[0] > 0.5 ? 0.14 : 0.86, app.pos[1] > 0.5 ? 0.14 : 0.86];
      if (
        k === "files" &&
        f.large &&
        app.pos.some((n, i) => n !== before.apps.files.pos[i])
      )
        f.moved = true;
    } else if (["task", "focus", "preview"].includes(key)) {
      if (key === "preview" && k === "files" && d.menu && f.read && d.apps.note)
        f.switched = true;
      if (key === "task" && k === "files" && f.minimized && app.min)
        f.restored = true;
      open(k);
    }
  }
  if (JSON.stringify(before) !== JSON.stringify(d)) {
    s.history.push(before);
    if (s.history.length > 10) s.history.shift();
  }
}
function step(title, help, done = false) {
  return { title, help, done };
}
export function sessionGoal({ id, desk: d }) {
  const f = d.historyFlags,
    { files, term, note } = d.apps;
  const launch = (text, app) =>
    d.menu
      ? step(
          "Uygulamayı seç",
          text + " için " + label(id, app) + " simgesine dokun.",
        )
      : id === "GNOME"
        ? step(
            "Etkinlikleri aç",
            "Sol üstteki Etkinlikler düğmesine bas. Gerçek GNOME’da iki küçük işaret gibi görünebilir.",
          )
        : step(
            "Uygulamaları aç",
            (id === "Xfce"
              ? "Sol üstteki Uygulamalar"
              : "Sol alttaki Başlatıcı") +
              " düğmesine bas. " +
              text +
              " için menüden bir program seçeceğiz.",
          );
  const done = () => step("Oturumu tamamladın", sessions[id][4], true);
  if (id === "Hyprland") {
    if (f.second && d.ws === 1 && files?.ws === 1) return done();
    if (f.expanded && files?.ws === 1)
      return d.ws === 2
        ? step(
            "Dolphin’e dön",
            "Super + 1 ile ilk alana dön. Diğer alana geçmek pencereyi kapatmadı.",
          )
        : step(
            "Boş bir alana geç",
            "Diğer pencere boşalan yeri doldurdu. Super + 2 ile ikinci çalışma alanını aç.",
          );
    if (d.ws !== 1)
      return step(
        "İlk alana dön",
        "Super + 1 düğmesine bas. Bir alanda açtığın uygulama o alanda kalır.",
      );
    if (term?.ws === 2 || files?.ws === 2)
      return step(
        "İkinci alanı boşalt",
        "İkinci alanda program açık kaldı. Geri al ile düzelt veya Tekrar dene ile baştan başla.",
      );
    if (!term)
      return step(
        "Terminali aç",
        "Super klavyedeki Windows tuşudur. Bu örnekte Super + Q terminali açar. Aşağıdaki sanal tuşu kullan.",
      );
    if (!files)
      return step(
        "İkinci pencereyi aç",
        "Super + E ile Dolphin’i aç. İki pencerenin ekrana nasıl yerleştiğine bak.",
      );
    if (d.active !== "term")
      return step(
        "Odağı değiştir",
        "Odak, tuşları hangi pencerenin aldığını gösterir. Terminal başlığına dokun veya ok tuşlarıyla odağı taşı. Etkin pencerenin kenarı belirginleşir.",
      );
    return step(
      "Terminali kapat",
      "Super + C yalnızca odaktaki pencereyi kapatır. Şimdi terminali kapatıp kalan pencereyi izle.",
    );
  }
  if (id === "GNOME") {
    if (f.filesClosed && !files && !note) return done();
    if (f.filesClosed && note && !files)
      return step(
        "Belgeyi kapat",
        d.menu
          ? "Etkinlikler’de belgeye dokun."
          : "Kalan notun sağ üst köşesindeki × düğmesini kullan.",
      );
    if (!files) return launch("Klasörlere ulaşmak", "files");
    if (f.switched && note)
      return step(
        "Dosyalar’ı kapat",
        d.menu || d.active !== "files"
          ? "Etkinlikler’den Dosyalar penceresine geri dön."
          : "Dosyalar penceresinin sağ üstündeki × düğmesine bas. Açtığın belgeye ne olacak?",
      );
    if (note && f.read)
      return d.menu
        ? step(
            "Dosyalar’a dön",
            "Açık iki pencerenin küçük görüntülerini görüyorsun. Dosyalar önizlemesine dokun.",
          )
        : step(
            "Pencereleri bul",
            "Metin düzenleyici öne geldi. İki pencereyi de görebilmek için sol üstte Etkinlikler’e bas.",
          );
    if (d.menu || d.active !== "files")
      return step(
        "Dosyalar’a dön",
        d.menu
          ? "Dosyalar önizlemesine dokun."
          : "Etkinlikler’e bas. Dosyalar önizlemesine dokun.",
      );
    if (!files.folder)
      return step(
        "Belgeler’e gir",
        "Ev klasörü, hesabındaki dosyalara ayrılan yerdir. Belgeler klasörünü aç.",
      );
    return step(
      "Metin belgesini aç",
      "rota.txt dosyasını aç. .txt uzantısı düz metin dosyasını belirtir.",
    );
  }
  if (id === "Xfce") {
    if (f.path && !files && d.ws === 1) return done();
    if (f.path && d.ws !== 1)
      return step(
        "İlk alana geri dön",
        "İki alan aynı ev klasörünü kullanır. Sağ üstte 1’i seç. Thunar hâlâ orada.",
      );
    if (f.path && files)
      return step(
        "Thunar’ı kapat",
        d.active === "files" && !d.menu
          ? "Sağ üstte × ile Thunar’ı kapat. Alan değiştirmek bir uygulamayı kapatmaktan farklıdır."
          : d.menu
            ? "Uygulamalar’a yeniden basarak menüyü kapat."
            : "Üst paneldeki klasör simgesiyle Thunar’ı öne getir.",
      );
    if (files?.ws === 2 || term?.ws === 1)
      return step(
        "Alanı kontrol et",
        "Thunar ilk alanda, terminal ikinci alanda olmalı. Geri al ile son işlemi düzelt veya Tekrar dene ile baştan başla.",
      );
    if (!files)
      return d.ws === 1
        ? launch("Dosyalarını görmek", "files")
        : step("Birinci alanı seç", "Sağ üstte 1’e dokun.");
    if (d.ws === 1)
      return step(
        "İkinci alana geç",
        "Thunar’ı kapatma. Çalışma alanı pencerelerini grupladığın bir ekrandır. Sağ üstte 2’ye dokun.",
      );
    if (!term) return launch("Komut yazmak", "term");
    if (term.min || d.active !== "term" || d.menu)
      return step("Terminale dön", "Üst paneldeki terminal simgesini seç.");
    return step(
      "Ev klasörünü bul",
      "Terminalde pwd düğmesine bas. Bu komut bulunduğun klasörün yolunu gösterir.",
    );
  }
  if (!files)
    return f.restored ? done() : launch("Dosyalarına ulaşmak", "files");
  if (d.menu)
    return step("Pencereye dön", "Başlatıcıya yeniden basarak menüyü kapat.");
  if (files.min || d.active !== "files")
    return step(
      "Dolphin’i geri getir",
      "Alt paneldeki sarı klasöre dokun. Küçültülen program çalışmaya devam eder.",
    );
  if (!f.large)
    return step(
      "Pencereyi büyüt",
      "Dolphin dosya yöneticisidir. Üst köşesindeki □ düğmesiyle tüm masaüstünü kaplamasını sağla.",
    );
  if (files.max)
    return step(
      "Eski boyuta dön",
      "Aynı yerdeki ❐ düğmesine dokun. Pencereyi şimdi taşıyabilirsin.",
    );
  if (!f.moved)
    return step(
      "Pencereyi taşı",
      "Dolphin başlığını tutup sürükle. Tek dokunuşla veya başlık odaktayken yön tuşlarıyla da taşıyabilirsin.",
    );
  if (!f.minimized)
    return step(
      "Dolphin’i küçült",
      "Sağ üstteki − düğmesini seç. Pencere panelde kalacak.",
    );
  if (!f.restored)
    return step(
      "Panelden geri getir",
      "− ile küçült ve alt paneldeki klasörü seç.",
    );
  return step(
    "Pencereyi kapat",
    "× düğmesine dokun. Küçültmenin aksine pencere panelden de kalkacak.",
  );
}

const button = (action, body, cls = "", name = "", attrs = "") =>
  `<button type="button" data-session="${action}" class="${cls}" ${name ? `aria-label="${name}" title="${name}"` : ""} ${attrs}>${body}</button>`;
function appButton(id, k, action = k, active = false) {
  return button(
    action,
    icon(k) + "<span>" + label(id, k) + "</span>",
    active ? "ss-current" : "",
    label(id, k),
  );
}
function bar(s) {
  const { id, desk: d } = s;
  const tasklist = Object.keys(d.apps)
    .filter((k) => d.apps[k].ws === d.ws)
    .map((k) => appButton(id, k, "task-" + k, d.active === k))
    .join("");
  const clock = new Date().toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const tray = '<span class="ss-tray">' + icon("wifi") + clock + "</span>";
  if (id === "Hyprland") return "";
  if (id === "GNOME")
    return (
      '<div class="ss-bar">' +
      button(
        "menu",
        "<i></i> Etkinlikler",
        "ss-show",
        "Etkinlikler",
        `aria-expanded="${d.menu}"`,
      ) +
      "<span>" +
      clock +
      "</span>" +
      icon("wifi") +
      "</div>"
    );
  const xfce = id === "Xfce";
  return (
    '<div class="ss-bar">' +
    button(
      "menu",
      icon(xfce ? "list" : "menu") + (xfce ? "Uygulamalar" : "Başlatıcı"),
      "ss-show",
      "",
      `aria-expanded="${d.menu}"`,
    ) +
    '<div class="ss-tasks">' +
    tasklist +
    "</div>" +
    (xfce
      ? [1, 2]
          .map((i) =>
            button(
              "ws" + i,
              i,
              "ss-ws",
              "Çalışma alanı " + i,
              `aria-pressed="${d.ws === i}"`,
            ),
          )
          .join("")
      : "") +
    tray +
    "</div>"
  );
}
function launcher(s) {
  const { id, desk: d } = s;
  const items = ["files", "term"].map((k) => appButton(id, k)).join("");
  if (id === "GNOME") {
    if (!d.menu) return "";
    const views = visible(d)
      .map((k) =>
        button(
          "preview-" + k,
          icon(k) + label(id, k),
          "ss-preview",
          label(id, k) + " penceresine dön",
        ),
      )
      .join("");
    return `<div class="ss-overview">
   <div class="ss-views">${views || "<span>Henüz açık pencere yok.</span>"}</div>
   <div class="ss-dock">${items}</div></div>`;
  }
  if (id === "Hyprland") return "";
  return (
    (id === "Xfce" ? '<div class="ss-dock">' + items + "</div>" : "") +
    (d.menu
      ? '<div class="ss-menu"><b>' +
        (id === "Plasma" ? "Favoriler" : "Uygulamalar") +
        "</b>" +
        items +
        "</div>"
      : "")
  );
}
function filesBody(s, app) {
  const folder = app.folder;
  const nav = folder
    ? button("home", "← Ev", "ss-home", "Ev klasörüne dön") +
      "<span>/ Belgeler</span>"
    : "<span>Ev klasörü</span>";
  const entry = folder
    ? s.id === "Hyprland"
      ? "<span>Bu klasör boş.</span>"
      : button("note", icon("note") + "rota.txt", "ss-entry")
    : button("documents", icon("files") + "Belgeler", "ss-entry");
  return (
    '<div class="ss-files"><div class="ss-address">' +
    nav +
    '</div><div class="ss-list">' +
    entry +
    "</div></div>"
  );
}
function content(s, k, w) {
  if (k === "files") return filesBody(s, w);
  if (k === "note")
    return '<div class="ss-note"><strong>rota.txt</strong><p>Gün batımında iskelede buluşalım.</p></div>';
  const command =
    { pwd: "$ pwd\n/home/ada\n", ls: "$ ls\nBelgeler\n", clear: "" }[w.line] ||
    "";
  return `<div class="ss-terminal">
  <pre><strong>ada@arch</strong> ~\n${command}$ <i></i></pre>
  <div>${["pwd", "ls", "clear"].map((a) => button(a, a)).join("")}</div></div>`;
}
function win(s, k) {
  const { id, desk: d } = s,
    w = d.apps[k],
    name = label(id, k);
  const tiled = id === "Hyprland";
  const active = k === d.active;
  const style =
    tiled || w.max
      ? ""
      : `left:${w.pos[0] * 100}%;top:${w.pos[1] * 100}%;transform:translate(-${w.pos[0] * 100}%,-${w.pos[1] * 100}%)`;
  const control = (cmd, char, title) =>
    button(cmd + "-" + k, char, "ss-" + cmd, name + " · " + title);
  const title =
    tiled || w.max
      ? button(
          "focus-" + k,
          icon(k) + name,
          "ss-title",
          name + " penceresine odaklan",
        )
      : button(
          "move-" + k,
          icon(k) + name,
          "ss-title",
          name + " penceresini taşı",
          'data-drag="' + k + '"',
        );
  const controls = tiled
    ? ""
    : (id === "GNOME"
        ? ""
        : control("min", "−", "Küçült") +
          control("max", w.max ? "❐" : "□", w.max ? "Eski boyut" : "Büyüt")) +
      control("close", "×", "Kapat");
  return `<div class="ss-window ${active ? "ss-front" : ""} ${w.max ? "ss-full" : ""}" data-pane="${k}" style="${style}">
   <div class="ss-frame">${title}${controls}</div>
   ${content(s, k, w)}</div>`;
}
function shortcutsPanel() {
  return `<div class="ss-binds"><b>Sanal Super tuşu basılı</b><div>
 ${["q", "e", "arrowleft", "arrowright", "c", "1", "2"]
   .map((k) => {
     const [cmd, key, desc] = shortcuts[k];
     if (k.startsWith("arrow")) {
       const [, alt, heading] =
         shortcuts[k === "arrowleft" ? "arrowup" : "arrowdown"];
       return button(
         cmd,
         `<span class="ss-wide"><kbd>${key}</kbd> ${desc}</span><span class="ss-narrow"><kbd>${alt}</kbd> ${heading}</span>`,
       );
     }
     return button(
       cmd,
       `<kbd>${key}</kbd> ${desc}`,
       "",
       "Super + " + key + " · " + desc,
     );
   })
   .join("")}</div>
 <small>Sadece harfe, oka veya sayıya bas. Gerçek Super tuşu başka bir programı açabilir. Bu örnekteki kısayollar yapılandırmaya göre değişebilir.</small></div>`;
}
function monitor(s) {
  const { id, desk: d } = s;
  const list = visible(d);
  return `<div class="ss-stage ss-${id}">${bar(s)}
 <div class="ss-surface" aria-label="Sanal masaüstü">
 ${id === "Hyprland" && !list.length ? `<div class="ss-empty">Çalışma alanı ${d.ws}<small>Henüz açık pencere yok.</small></div>` : ""}
 <div class="ss-stack" ${d.menu ? "inert" : ""}>${list.map((k) => win(s, k)).join("")}</div>
 ${launcher(s)}</div></div>`;
}
export function mountSessions(
  root,
  { state, save, exit, complete, answers = {} },
) {
  state.runs ??= {};
  state.passed ??= [];
  if (!ids.includes(state.active))
    state.active = ids.includes(answers.desktop) ? answers.desktop : "Plasma";
  const current = () => (state.runs[state.active] ??= newSession(state.active));
  const shell = document.createElement("section");
  shell.className = "ss-lab";
  shell.setAttribute("aria-label", "Masaüstü oturumları");
  root.replaceChildren(shell);
  const wall = document.querySelector("#wall");
  const image = document.createElement("canvas");
  image.setAttribute("aria-hidden", "true");
  image.width = wall.width;
  image.height = wall.height;
  image.getContext("2d").drawImage(wall, 0, 0);
  function draw(focus) {
    const s = current(),
      id = state.active;
    const expanded = !!shell.querySelector("details[open]");
    const goal = sessionGoal(s);
    if (goal.done && !state.passed.includes(id)) {
      state.passed.push(id);
      if (state.passed.length === ids.length) complete("sessions");
    }
    const count = state.passed.length;
    const next = ids.find((k) => !state.passed.includes(k));
    const note = goal.done
      ? next
        ? button(
            "session-" + next,
            sessions[next][0] + " ile devam et →",
            "ss-go",
          )
        : button("exit", "Dört oturum tamamlandı · Dön", "ss-go")
      : "";
    shell.innerHTML = `<div class="ss-head">${button("exit", "← Derse dön")}<h1>Masaüstü oturumları</h1><span>${count} / 4 oturum</span></div>
   <nav class="ss-tabs" aria-label="Oturum seç">
   ${ids.map((k) => button("session-" + k, (state.passed.includes(k) ? "✓ " : "") + sessions[k][0], "", "", `aria-pressed="${id === k}"`)).join("")}
   </nav>
   <div class="ss-body"><div class="ss-info">
   <div class="ss-guide" role="status" aria-live="polite" aria-atomic="true">
    <h2 tabindex="-1">${goal.title}</h2><p>${goal.help}</p>${note}
   </div>
   <div class="ss-actions">${button("undo", "↶ Geri al", "", "", s.history.length ? "" : "disabled")}${button("reset", "Tekrar dene", "", "Bu oturumu baştan dene")}</div>
   ${id === "Hyprland" ? shortcutsPanel() : ""}
   <details ${expanded ? "open" : ""}><summary>Oturum ne demek?</summary>
    <p>Giriş yaptığında açılan çalışma ortamıdır. Gerçekte oturumu kapatıp giriş ekranında kurulu seçeneklerden birini seçersin. Burada üstten seçebilirsin. Her örnek ayrı kaydedilir.</p>
    <p>${sessions[id][4]} Program adları ve panel yerleşimi değişebilir. Bu provada her uygulamadan bir pencere açabilirsin. Bir adım karışırsa Geri al’ı kullan.</p>
   </details>
   </div>${monitor(s)}</div>
   <div class="ss-end"><span>${sessions[id][0]} · ${["Xfce", "Hyprland"].includes(id) ? "Çalışma alanı " + s.desk.ws + " · " : ""}${Object.keys(s.desk.apps).length} açık pencere</span><span>Sanal oturum · Kendi dosyaların korunur</span></div>`;
    shell.querySelector(".ss-stage").prepend(image);
    save();
    const target =
      focus &&
      [...shell.querySelectorAll("[data-session]")].find(
        (el) => el.dataset.session === focus && !el.closest("[inert]"),
      );
    (target || shell.querySelector("h2")).focus({ preventScroll: true });
  }
  function act(a, point) {
    if (a === "exit") return exit();
    if (a.startsWith("session-")) {
      state.active = a.slice(8);
      draw(a);
      return;
    }
    const s = current();
    if (a === "reset") {
      const old = s.desk;
      s.desk = newSession(s.id).desk;
      s.history = [old];
    } else sessionAction(s, a, point);
    draw(a);
  }
  shell.onclick = (e) => {
    const b = e.target.closest("[data-session]");
    if (b) return act(b.dataset.session);
    if (e.target.closest(".ss-surface") && current().desk.menu)
      return act("menu");
    const pane = e.target.closest("[data-pane]");
    if (pane && pane.dataset.pane !== current().desk.active)
      act("focus-" + pane.dataset.pane);
  };
  shell.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const s = current();
    if (e.key === "Escape" && s.desk.menu) {
      e.preventDefault();
      act("menu");
      return;
    }
    if (s.id === "Hyprland") {
      const action = hyprKey(e.key);
      if (action) {
        e.preventDefault();
        act(action);
      }
      return;
    }
    const drag = e.target.closest("[data-drag]");
    if (!drag) return;
    const delta = {
      ArrowLeft: [-0.2, 0],
      ArrowRight: [0.2, 0],
      ArrowUp: [0, -0.2],
      ArrowDown: [0, 0.2],
    }[e.key];
    if (delta) {
      e.preventDefault();
      const k = drag.dataset.drag;
      act(
        "move-" + k,
        s.desk.apps[k].pos.map((n, i) => n + delta[i]),
      );
    }
  };
  shell.onpointerdown = (e) => {
    const title = e.target.closest("[data-drag]");
    if (!title || e.button !== 0 || !e.isPrimary) return;
    const pane = title.closest("[data-pane]");
    const stage = pane.parentElement.getBoundingClientRect(),
      bounds = pane.getBoundingClientRect();
    const offset = [e.clientX - bounds.x, e.clientY - bounds.y];
    let moved = false,
      point;
    title.setPointerCapture(e.pointerId);
    title.onpointermove = (ev) => {
      if (
        !moved &&
        Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 4
      )
        return;
      moved = true;
      point = [
        clamp(
          (ev.clientX - offset[0] - stage.x) /
            Math.max(1, stage.width - bounds.width),
        ),
        clamp(
          (ev.clientY - offset[1] - stage.y) /
            Math.max(1, stage.height - bounds.height),
        ),
      ];
      pane.style.transform = "none";
      pane.style.left = (stage.width - bounds.width) * point[0] + "px";
      pane.style.top = (stage.height - bounds.height) * point[1] + "px";
      pane.style.zIndex = 4;
    };
    title.onpointercancel = () => draw();
    title.onpointerup = () => {
      title.onpointermove = null;
      if (moved) act("move-" + title.dataset.drag, point);
    };
  };
  draw();
}
