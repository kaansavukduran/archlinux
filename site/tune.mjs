// Standalone training instrument. All readings are simulated values.
const chapters = {
  screen: [
    "Ekran",
    "İki ekranda bir pencere",
    "Harici ekranda daha büyük yazılar istiyorsun. Önce düzeni dene. Ekranı okuyamazsan eski ayara nasıl dönebilirsin?",
  ],
  sound: [
    "Ses",
    "Kulaklıktan konuş",
    "Bluetooth, kısa mesafedeki cihazları kablosuz bağlar. Kulaklığı eşleştir, ardından hem mikrofonu hem de ses çıkışını kulaklığa yönlendir.",
  ],
  power: [
    "Pil",
    "Kapağı kapatınca ne olur?",
    "Aynı videoyu aynı parlaklıkta iki güç profiliyle dene. Sonra bilgisayarı kapağından uyutup oturumun devam ettiğini kontrol et.",
  ],
  memory: [
    "Bellek ve SSD",
    "Bellek nerede doldu?",
    "RAM açık uygulamaların geçici çalışma alanı. SSD ise bilgisayar kapalıyken bile dosyaları saklar. İkisini ayrı ayrı incele.",
  ],
};
const initialScreen = { layout: "mirror", scale: "100", rate: "60" };
export const newTune = () => ({
  active: "screen",
  passed: {},
  screen: { ...initialScreen },
  audio: { profile: "music", mic: "laptop", output: "laptop" },
  battery: { mode: "balanced", lid: "nothing" },
  ram: {},
});
const keys = Object.keys(chapters);
const button = (id, t, primary = false, attrs = "") =>
  '<button type="button" data-tune="' +
  id +
  '" class="' +
  (primary ? "tnprimary" : "") +
  '" ' +
  attrs +
  ">" +
  t +
  "</button>";
const pick = (id, label, options, val) =>
  "<label>" +
  label +
  '<select data-tune-setting="' +
  id +
  '">' +
  Object.entries(options)
    .map(
      ([k, v]) =>
        '<option value="' +
        k +
        '" ' +
        (val === k ? "selected" : "") +
        ">" +
        v +
        "</option>",
    )
    .join("") +
  "</select></label>";
const tip = (t) => '<p class="tntip">' + t + "</p>";
const info = (t, b) =>
  "<details><summary>" + t + "</summary>" + b + "</details>";
const meter = (label, n, total, unit) =>
  "<label>" +
  label +
  '<span class="tnmeter"><meter min="0" max="' +
  total +
  '" value="' +
  n +
  '"></meter><span>' +
  String(n).replace(".", ",") +
  " " +
  unit +
  "</span></span></label>";
const screenOptions = {
  layout: ["Görüntü düzeni", { mirror: "Aynala", extend: "Sağa genişlet" }],
  scale: ["Harici ekranın ölçeği", { 100: "%100", 125: "%125", 150: "%150" }],
  rate: ["Yenileme hızı", { 60: "60 Hz", 120: "120 Hz" }],
};
const audioOptions = {
  profile: [
    "Bluetooth profili",
    { music: "A2DP • Müzik", call: "HFP • Görüşme" },
  ],
  output: ["Çıkış • Duyduğun ses", { laptop: "Hoparlör", headset: "Kulaklık" }],
  mic: [
    "Giriş • Konuştuğun mikrofon",
    { laptop: "Dahili mikrofon", headset: "Kulaklık mikrofonu" },
  ],
};
const powerOptions = {
  mode: ["Güç profili", { balanced: "Dengeli", save: "Güç tasarrufu" }],
  lid: ["Kapağı kapatınca", { nothing: "Bir şey yapma", sleep: "Uykuya al" }],
};
const options = {
  screen: screenOptions,
  sound: audioOptions,
  power: powerOptions,
};
const records = {
  screen: "screen",
  sound: "audio",
  power: "battery",
  memory: "ram",
};
const inputs = (schema, data) =>
  '<div class="tnsettings">' +
  Object.entries(schema)
    .map(([id, [name, values]]) => pick(id, name, values, data[id]))
    .join("") +
  "</div>";
function screenView(s) {
  const d = s.screen;
  const scale = Object.hasOwn(screenOptions.scale[1], d.scale)
    ? Number(d.scale)
    : 100;
  const mirror = d.layout === "mirror";
  return (
    '<div class="tndisplays"><div><span>Dizüstü</span><b>Dosyalar</b><small>%100</small></div><div><span>Harici • ' +
    (d.rate === "60" ? 60 : 120) +
    ' Hz</span><b style="font-size:' +
    scale +
    '%">' +
    (mirror ? "Dosyalar" : "Notlar") +
    "</b><small>%" +
    scale +
    "</small></div></div>" +
    (d.preview
      ? tip(
          "Bu geçici bir önizleme. “Koru” seçilmezse bazı masaüstleri eski ayara döner. Burada bekleme süresini sen ilerletebilirsin.",
        ) +
        button("expire", "Sürenin dolmasını dene") +
        button("keep", "Koru", true)
      : tip(
          d.reverted
            ? "İlk ayarı geri aldın. Şimdi sağa genişlet, %125 ölçek ve 60 Hz seç. Uygula ve koru."
            : "İki farklı pencere için sağa genişlet. İkinci ekranda %125 ölçeği dene. Uyguladıktan sonra önce sürenin dolmasını dene.",
        ) +
        inputs(screenOptions, d) +
        button("apply", "Uygula", true)) +
    info(
      "Aynalama ve Hz ne demek?",
      "Aynalama aynı resmi iki ekrana verir. Genişletince ikinci ekrana başka pencere taşıyabilirsin. Hz, ekranın saniyede kaç kez yenilendiğini anlatır. Kullanılabilen değerler ekran, kablo ve oturuma bağlıdır. Wayland ve X11’de ölçek seçenekleri farklı olabilir.",
    )
  );
}
function activeMic(a) {
  return a.paired && a.profile === "call" && a.mic === "headset";
}
function soundView(s) {
  const a = s.audio;
  if (!a.on)
    return (
      tip(
        "Sanal kulaklık eşleştirme modunda. Önce hızlı ayarlardan Bluetooth’u aç.",
      ) + button("radio", "Bluetooth’u aç", true)
    );
  if (!a.paired)
    return (
      '<div class="tnpanel"><b>Yakındaki örnek cihazlar</b>' +
      button("other", "Oturma odası • TV") +
      button("pair", "Mavi • Kulaklık") +
      "</div>"
    );
  return (
    '<div class="tnpanel"><b>✓ Mavi bağlı</b>' +
    meter("Kulaklık • örnek ses", a.output === "headset" ? 7 : 0, 10, "/ 10") +
    meter("Mikrofon • örnek sinyal", activeMic(a) ? 5 : 0, 10, "/ 10") +
    "</div>" +
    tip(
      "Bu kulaklıkta müzik profili sadece ses çalar. HFP ile konuşabilirsin. Görüşme sırasında sesin kalitesi değişebilir.",
    ) +
    inputs(audioOptions, a) +
    button("call", "Görüşmeyi dene", true) +
    info(
      "Duyuyorum ama konuşamıyorum",
      "Çıkış ve giriş iki ayrı seçimdir. Sistemde doğru mikrofonu seçtikten sonra görüşme uygulamasının mikrofon iznini ve sessiz düğmesini de denetle.",
    )
  );
}
function powerView(s) {
  const b = s.battery;
  if (b.asleep)
    return (
      '<div class="tnsleep">Uyku modu • Not açık</div>' +
      button("wake", "Kapağı aç ve devam et", true)
    );
  return (
    '<div class="tnpanel"><b>Video açık • Parlaklık %50</b>' +
    meter("Dengeli", b.base ? 12 : 0, 16, b.base ? "W • 51 °C" : "ölçüm") +
    meter(
      "Güç tasarrufu",
      b.measured ? 9 : 0,
      16,
      b.measured ? "W • 47 °C" : "ölçüm",
    ) +
    "</div>" +
    tip(
      !b.base
        ? "Önce dengeli profilde ölçüm yap."
        : !b.measured
          ? "Sadece güç profilini değiştirip tekrar ölç."
          : "Bu örnekte 3 W daha az güç çekildi. Bu bir pil süresi tahmini değildir. Şimdi kapağın bilgisayarı uyutmasını ayarla.",
    ) +
    inputs(powerOptions, b) +
    button("measure", "Videoyu ölç") +
    button("close", "Kapağı kapat", true) +
    info(
      "Uyku ile kapatma aynı şey mi?",
      "Uykuda açık işlerin RAM’de kalabilir. Pil bitince kaybolabileceği için önce kaydet. Kapağın davranışı şarj adaptörüne, harici ekrana ve masaüstü ayarlarına da bağlı olabilir.",
    )
  );
}
function memoryView(s) {
  const m = s.ram;
  return (
    '<div class="tnpanel"><b>8 GiB RAM • Aynı uygulamalar</b>' +
    meter("Örnek fiziksel kullanım", m.compressed ? 6.5 : 7.5, 8, "GiB") +
    (m.compressed
      ? "<p>2 GiB veri bu örnekte 1 GiB olarak RAM’de tutuluyor. Sıkıştırma oranı veriye göre değişir.</p>"
      : "<p>7,5 GiB kullanımda yeni programlar için az yer kaldı.</p>") +
    "</div>" +
    button(
      "compress",
      m.compressed ? "Önceki ölçüme dön" : "zram ile sıkıştırmayı dene",
    ) +
    (m.compressed
      ? tip(
          "zram bazı verileri RAM içinde sıkıştırır. Fiziksel RAM şimdi kaç GiB?",
        ) +
        button("wrong", "9 GiB") +
        button("same", "8 GiB")
      : "") +
    (m.compared
      ? "<h2>SSD bakımı</h2><p>TRIM, dosya sisteminin artık kullanmadığı alanları destekleyen SSD’ye bildirir. Diskteki belgelerini silmez ve RAM’i büyütmez. Bu örnek diskte destek doğrulandı.</p>" +
        button("status", "systemctl status fstrim.timer") +
        (m.inspected
          ? "<pre>fstrim.timer\n" +
            (m.running
              ? "Loaded: enabled\nActive: active (waiting)"
              : "Loaded: disabled\nActive: inactive (dead)") +
            "</pre>" +
            (m.running
              ? tip(
                  "Zamanlayıcı bekliyor. Bu bilgi son bakımın başarılı olduğunu tek başına göstermez.",
                ) + button("tick", "Örnek bakım zamanına geç")
              : button("enable", "Haftalık zamanlayıcıyı etkinleştir", true))
          : "") +
        (m.ticked ? button("log", "journalctl -u fstrim.service") : "") +
        (m.logged
          ? "<pre>fstrim.service\nFinished • başarıyla tamamlandı</pre>"
          : "")
      : "")
  );
}
export function tuneAction(s, key, val) {
  const d = s.screen,
    a = s.audio,
    b = s.battery,
    m = s.ram;
  const schema = options[s.active];
  if (
    schema &&
    Object.hasOwn(schema, key) &&
    Object.hasOwn(schema[key][1], val)
  ) {
    s[records[s.active]][key] = val;
    return;
  }
  switch (key) {
    case "apply":
      d.preview = true;
      return;
    case "expire":
      if (d.preview) {
        s.screen = { ...initialScreen, reverted: true };
        return "Görüntü önceki güvenli ayara döndü.";
      }
      return;
    case "keep":
      if (!d.preview) return;
      if (!d.reverted) return "Önce süre dolduğunda ne olduğunu dene.";
      d.preview = false;
      if (d.layout !== "extend" || d.scale !== "125" || d.rate !== "60")
        return "İkinci ekranda Notlar, %125 ve 60 Hz görünmeli. Ayarları kontrol et.";
      return true;
    case "radio":
      a.on = true;
      return;
    case "other":
      return "TV başka bir aygıt. Listede kendi kulaklığını seç.";
    case "pair":
      if (a.on) a.paired = true;
      return;
    case "call":
      if (!a.paired || a.output !== "headset")
        return "Kulaklık bağlı olsa da sesin oraya gitmesi için çıkışı seçmelisin.";
      if (!activeMic(a))
        return "Mikrofon sinyali yok. Görüşme profilini ve giriş aygıtını birlikte denetle.";
      return true;
    case "measure":
      if (b.mode === "balanced") {
        b.base = true;
        b.measured = false;
        return "Başlangıç ölçümün hazır.";
      }
      if (!b.base) return "Önce dengeli modda ölçüm yap.";
      b.measured = true;
      return;
    case "close":
      if (!b.measured) return "Önce iki profilde aynı işi ölç.";
      if (b.lid !== "sleep")
        return "Kapağı tekrar açtın. Video hâlâ çalışıyordu. Kapak ayarını incele.";
      b.asleep = true;
      return;
    case "wake":
      if (b.asleep) {
        b.asleep = false;
        return true;
      }
      return;
    case "compress":
      m.compressed = !m.compressed;
      return;
    case "wrong":
      return "Sıkıştırma fiziksel bir parça eklemez. Toplam aynı kalır.";
    case "same":
      if (m.compressed) m.compared = true;
      return;
    case "status":
      if (m.compared) m.inspected = true;
      return;
    case "enable":
      if (m.inspected) m.running = true;
      return;
    case "tick":
      if (m.running) m.ticked = true;
      return "Sanal bakım saati geçti. Hizmetin günlüğünü aç.";
    case "log":
      if (m.ticked) {
        m.logged = true;
        return true;
      }
      return;
  }
}
const views = {
  screen: screenView,
  sound: soundView,
  power: powerView,
  memory: memoryView,
};
const lessons = {
  screen: "Önizlemeyi geri alıp iki farklı pencereyle çalıştın.",
  sound: "Görüşme hem mikrofonundan hem kulaklığından geçti.",
  power: "Farkı ölçtün. Uyandıktan sonra açık notun yerinde.",
  memory:
    "RAM kapasitesini ve SSD bakımını birbirinden ayırdın. Zamanlayıcıyı ve çalışan hizmetin kaydını kontrol ettin.",
};
export function mountTune(container, { state: s, save, exit, complete }) {
  const root = document.createElement("div");
  root.className = "tunelab";
  container.replaceChildren(root);
  if (!keys.includes(s.active)) Object.assign(s, newTune());
  function render() {
    const key = s.active,
      [, name, about] = chapters[key],
      count = keys.filter((k) => s.passed[k]).length;
    root.innerHTML =
      '<div class="tnhead"><b>İnce ayarlar · ' +
      count +
      "/4</b>" +
      button("exit", "← Derse dön") +
      '</div><div class="tninner"><div class="tnrow">' +
      keys
        .map((k) =>
          button(
            "tab-" + k,
            (s.passed[k] ? "✓ " : "") + chapters[k][0],
            false,
            'aria-pressed="' + (k === key) + '"',
          ),
        )
        .join("") +
      '</div><small>Sanal cihaz • Değerler örnektir.</small><h1 tabindex="-1">' +
      name +
      "</h1><p>" +
      about +
      "</p>" +
      views[key](s) +
      '<div role="status" tabindex="-1" id="tnmsg"></div>' +
      (s.finished
        ? '<div class="tnpass" tabindex="-1"><b>✓ ' +
          lessons[key] +
          "</b><br>" +
          (count === 4
            ? button("exit", "Dört deney de bitti • Derse dön", true)
            : button(
                "tab-" + keys.find((k) => !s.passed[k]),
                "Sıradaki deney",
                true,
              )) +
          "</div>"
        : "") +
      button("reset", "Bu ayarı başa al") +
      "</div>";
  }
  function update(k, v) {
    let msg;
    const tab = k.startsWith("tab-");
    s.finished = false;
    if (k === "exit") {
      save();
      exit();
      return;
    }
    if (tab) s.active = k.slice(4);
    else if (k === "reset") {
      const name = records[s.active];
      s[name] = newTune()[name];
    } else {
      msg = tuneAction(s, k, v);
      if (msg === true) {
        s.passed[s.active] = true;
        s.finished = true;
        if (keys.every((t) => s.passed[t]) && !s.awarded) {
          s.awarded = true;
          save();
          complete("tune");
        }
      }
    }
    render();
    save();
    const field = root.querySelector("#tnmsg");
    if (typeof msg === "string") field.textContent = msg;
    const focus =
      msg === true
        ? root.querySelector(".tnpass")
        : msg
          ? field
          : tab
            ? root.querySelector("h1")
            : root.querySelector('[data-tune-setting="' + k + '"]') ||
              root.querySelector('[data-tune="' + k + '"]') ||
              root.querySelector("h1");
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: "nearest" });
  }
  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tune]");
    if (btn) update(btn.dataset.tune);
  });
  root.addEventListener("change", (e) => {
    if (e.target.dataset.tuneSetting)
      update(e.target.dataset.tuneSetting, e.target.value);
  });
  render();
}
