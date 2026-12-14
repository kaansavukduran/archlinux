// Curated practice records. Never read the host device or request a machine identifier.
const fields = {
  cpu: [
    "İşlemci",
    "Komutları yerine getiren parçayı bul. CPU olarak da geçer.",
    "İşlemci, programların verdiği işleri yapar. Apple M serisinde bu işlev aynı çipin içinde.",
  ],
  ram: [
    "Bellek",
    "Açık uygulamaların geçici olarak kullandığı alanı bul.",
    "RAM bilgisayarı kapatınca boşalır. Diskteki fotoğrafların ise kalır. GB her ikisinin de büyüklüğünü ölçebilir.",
  ],
  gpu: [
    "Görüntü",
    "Görüntüyü hazırlayan parçayı bul. Adı GPU veya grafik kartı olabilir.",
    "Bir sürücü, sistemin bu parçayla konuşmasını sağlar. Ekranın piksel sayısı bize kartın modelini söylemez.",
  ],
  disk: [
    "Depolama",
    "Bilgisayar kapanınca da dosyaları saklayan diskin kapasitesini bul.",
    "Toplam kapasiteyi buldun. Boş alanı veya içeriğin silinebileceğini buradan anlayamazsın.",
  ],
  firmware: [
    "Başlangıç yazılımı",
    "Bilgisayar ilk açıldığında sistemi başlatan yazılımın bilgisini bul.",
    "UEFI, bilgisayar açılırken hangi aygıttan başlanacağını belirleyen yazılımdır. Güvenli Önyükleme, kısaca Secure Boot, onun ayrı bir denetimidir.",
  ],
  res: ["Çözünürlük", "", "Bu sayı ekrandaki yatay ve dikey piksel sayısıdır."],
  arch: [
    "Sistem türü",
    "",
    "Bu satır işlemcinin hangi komut biçimini desteklediğini gösterir. x64 ile x86-64 aynı mimarinin adlarıdır.",
  ],
  secure: [
    "Güvenli Önyükleme",
    "",
    "Bu ayrı bir güvenlik ayarı. Açılış biçimini Windows’ta BIOS Modu satırından öğrenirsin.",
  ],
  model: ["Model", "", "Bu, bilgisayar veya disk modelinin adı."],
  os: ["Sistem", "", "Bu yüklü işletim sisteminin adı."],
  free: [
    "Kullanılabilir alan",
    "",
    "Bu, dosyaların için kalan alanı gösterir.",
  ],
  api: [
    "Grafik desteği",
    "",
    "Uygulamaların grafik işlevlerini kullanmalarını sağlayan teknolojinin adı.",
  ],
};
const examples = {
  win: {
    label: "Windows",
    open: "Başlat menüsünün aramasına “Sistem Bilgisi” yaz ve uygulamayı aç. Aşağıdaki pencere bunun küçük bir örneği.",
    title: "Sistem Bilgisi",
    sections: [
      [
        "Sistem Özeti",
        ["os", "İşletim Sistemi Adı", "Windows 11"],
        ["arch", "Sistem Türü", "x64 tabanlı bilgisayar"],
        ["cpu", "İşlemci", "Intel Core i5-12400"],
        ["firmware", "BIOS Modu", "UEFI"],
        ["secure", "Güvenli Önyükleme Durumu", "Açık"],
        ["ram", "Yüklü Fiziksel Bellek (RAM)", "16 GB"],
      ],
      [
        "Bileşenler › Görüntü",
        ["gpu", "Ad", "Intel UHD Graphics 730"],
        ["res", "Çözünürlük", "1920 × 1080"],
      ],
      [
        "Bileşenler › Depolama › Diskler",
        ["model", "Model", "Örnek NVMe SSD"],
        ["disk", "Boyut", "476,94 GB"],
      ],
    ],
  },
  mac: {
    label: "macOS",
    open: "Sol üstteki elma menüsünden “Bu Mac Hakkında”yı aç. Ayrıntılar için Option tuşuyla elma menüsünü açıp Sistem Bilgileri’ni seç.",
    title: "Sistem Bilgileri",
    sections: [
      [
        "Bu Mac Hakkında",
        ["model", "MacBook Air", "13 inç"],
        ["cpu", "Çip", "Apple M2"],
        ["ram", "Bellek", "8 GB"],
        ["os", "macOS", "Sequoia"],
      ],
      [
        "Donanım",
        ["model", "Model Adı", "MacBook Air"],
        ["firmware", "Sistem Firmware Sürümü", "11881.101.1"],
      ],
      [
        "Grafikler/Ekranlar",
        ["gpu", "Yonga Seti Modeli", "Apple M2"],
        ["api", "Metal Desteği", "Metal 3"],
        ["res", "Çözünürlük", "2560 × 1664"],
      ],
      [
        "Depolama",
        ["disk", "Kapasite", "245 GB"],
        ["free", "Kullanılabilir", "78 GB"],
      ],
    ],
  },
  ubuntu: {
    label: "Ubuntu",
    open: "Ayarlar → Sistem → Hakkında yolunu aç. “Sistem Ayrıntıları”nda parçaları, bu örnekte Terminal’de de açılış biçimini görebilirsin.",
    title: "Ayarlar",
    sections: [
      [
        "Hakkında",
        ["model", "Donanım Modeli", "Örnek dizüstü"],
        ["disk", "Disk Kapasitesi", "512 GB"],
        ["os", "İşletim Sistemi", "Ubuntu 24.04 LTS"],
      ],
      [
        "Sistem Ayrıntıları",
        ["ram", "Bellek", "16 GiB"],
        ["cpu", "İşlemci", "AMD Ryzen 5 5500U"],
        ["gpu", "Grafikler", "AMD Radeon Graphics"],
        ["arch", "İşletim Sistemi Türü", "64 bit"],
      ],
      [
        "Terminal",
        ["os", "cat /etc/os-release", 'NAME="Ubuntu"'],
        ["arch", "uname -m", "x86_64"],
        ["firmware", "cat /sys/firmware/efi/fw_platform_size", "64"],
      ],
    ],
  },
};
const choices = {
  arch: [
    "İşlemci mimarisi",
    "İşlemcinin anladığı komut türü. Windows’ta Sistem Türü satırına bak.",
    { x64: "x64 / x86-64", arm: "ARM / Apple Silicon", 32: "32 bit x86" },
  ],
  cpu: [
    "İşlemci ailesi",
    "İşlemci veya Çip satırına bak.",
    { intel: "Intel", amd: "AMD", apple: "Apple M serisi" },
  ],
  ram: [
    "RAM",
    "Açık programların geçici alanı.",
    { low: "4 GB veya daha az", mid: "8 GB", high: "16 GB veya daha fazla" },
  ],
  gpu: [
    "Grafik kartı",
    "İki kart varsa ikisini birlikte seç.",
    {
      intel: "Intel",
      amd: "AMD Radeon",
      nvidia: "NVIDIA",
      hybrid: "Dahili kart ve NVIDIA",
      apple: "Apple",
      virtual: "Sanal grafik kartı",
    },
  ],
  firmware: [
    "Açılış biçimi",
    "BIOS Modu veya canlı sistemdeki UEFI denetimi.",
    {
      uefi: "64 bit UEFI",
      legacy: "Eski BIOS / Legacy",
      apple: "Apple Silicon açılışı",
    },
  ],
  secure: [
    "Secure Boot",
    "Açılışta imzaları denetleyen ayar. Burada ayar değiştirmiyorsun.",
    { on: "Açık", off: "Kapalı" },
  ],
  disk: [
    "Kurulum için ayırdığın disk",
    "Silme iznini veya boşluğu diskin adına bakarak varsayma.",
    {
      empty: "Doğrulanmış boş deneme diski",
      windows: "Windows ile aynı disk",
      locked: "Windows + BitLocker",
      data: "Dosyalarım var",
      multi: "Birden çok disk, hedef belirsiz",
    },
  ],
  network: [
    "İnternet bağlantısı",
    "Kurulumda gereken paketler internetten alınır.",
    { wifi: "Wi-Fi", wired: "Ethernet kablosu", none: "Bağlantım yok" },
  ],
};
const demo = {
  arch: "x64",
  cpu: "amd",
  ram: "mid",
  gpu: "amd",
  firmware: "uefi",
  secure: "off",
  disk: "empty",
  network: "wifi",
};
function clean(p = {}) {
  return Object.fromEntries(
    Object.entries(choices).map(([key, [, , items]]) => [
      key,
      typeof p[key] === "string" && Object.hasOwn(items, p[key])
        ? p[key]
        : "unknown",
    ]),
  );
}
export function assessHardware(profile, os) {
  const p = clean(profile),
    reasons = [];
  if (
    p.arch !== "x64" ||
    !["intel", "amd"].includes(p.cpu) ||
    p.gpu === "apple"
  ) {
    reasons.push(
      "Standart Arch kalıbı x86-64 içindir. ARM, Apple Silicon, 32 bit veya belirsiz işlemciyle bu fiziksel kurulum yolunda ilerleme.",
    );
  }
  if (p.firmware !== "uefi")
    reasons.push(
      "Bu ders 64 bit UEFI içindir. Eski BIOS farklı bir önyükleme düzeni gerektirir. Bilmediğin ayarı değiştirme.",
    );
  if (p.secure !== "off")
    reasons.push(
      "Secure Boot açık veya durumu bilinmiyor. Standart Arch belleği bu ayar açıkken başlamayabilir. Kurtarma hazırlığı olmadan ayar değiştirme.",
    );
  if (p.disk !== "empty")
    reasons.push(
      p.disk === "locked"
        ? "BitLocker diskin içeriğini kilitler. Açılış değişikliklerinde kurtarma anahtarı gerekebilir. Anahtarı burada paylaşma. Otomatik bölümleme yapma."
        : p.disk === "windows"
          ? "Tüm diski kullanan otomatik kurulum Windows’u silebilir. Aynı diskte iki sistem özel bir bölüm planı gerektirir."
          : "Hedefin tamamen boş ve silinebilir olduğuna dair doğrulama eksik. Önce yedekleri farklı bir yerde açıp dene.",
    );
  if (!["wifi", "wired"].includes(p.network))
    reasons.push("Çevrimiçi kurulumu başlatmadan önce bağlantını doğrula.");
  return { ...p, os, reasons, route: reasons.length ? "practice" : "eligible" };
}
export function hardwareAdvice(p) {
  const notes = {
    intel:
      "Intel için karta ve nesline uygun açık kaynak sürücüleri araştır. Intel grafik ile Intel işlemci ayrı parçalar olabilir.",
    amd: "AMD Radeon’un tam modelini bul. Modern kartlar çoğunlukla amdgpu ve Mesa kullanır, eski modelleri ayrıca kontrol et.",
    nvidia:
      "NVIDIA için tam model ve nesli bul. Desteklenen sürücüyü kart ile çekirdeğe göre doğrula. Tek bir sürüm bütün modellere uymaz.",
    hybrid:
      "Dahili kart ve NVIDIA’yı birlikte kaydet. Hangi çıkışın hangi karta bağlı olduğunu ve uygulamanın hangi kartı kullandığını kontrol et. İki kart pil tüketimini etkileyebilir.",
    virtual:
      "Sanal makineye sunulan grafik aygıtını temel al. Ana bilgisayarın fiziksel sürücüsü konukta gerekmeyebilir.",
    apple: "Apple grafik donanımı için bu x86-64 sürücü yolunu kullanma.",
  };
  return [
    [
      "Görüntü",
      notes[p.gpu] ||
        "Önce ekran kartının tam modelini bul. Rastgele sürücü seçme.",
    ],
    [
      "İşlemci",
      p.gpu === "virtual"
        ? "Sanal konukta işlemcinin mikro kodunu genellikle ana bilgisayar yönetir."
        : ["intel", "amd"].includes(p.cpu)
          ? "İşlemcinin küçük yazılım güncellemelerine mikro kod denir. Bu ailedeki x86-64 fiziksel bilgisayar için " +
            p.cpu +
            "-ucode paketini incele."
          : "Standart Arch’ın hedeflediği işlemci türünü doğrulamadan kurma.",
    ],
    [
      "Bellek",
      p.ram === "low"
        ? "Xfce ile başlayıp açık programların bellek kullanımını ölç. Belleği sıkıştıran zram, fiziksel belleği artırmaz."
        : p.ram === "unknown"
          ? "RAM bilgisini bulduktan sonra aynı uygulamaları iki masaüstünde deneyip kullanımı karşılaştır."
          : "İstediğin masaüstünde aynı uygulamalarla bellek kullanımını ölç. RAM tek başına masaüstünü belirlemez.",
    ],
    [
      "Ağ",
      p.network === "wifi"
        ? "Kurulum belleğinde iwctl ile kartın gerçek adını bul. Yeni sistem için NetworkManager seçtiysen ilk oturumda Wi-Fi bağlantısını yeniden kontrol et."
        : p.network === "wired"
          ? "Kablo takılı olsa da bilgisayarın ağ adresi alabildiğini ve indirme sunucusuna ulaşabildiğini denetle."
          : "Çevrimiçi kurulum için önce kablo ya da desteklenen bir Wi-Fi aygıtı gerek.",
    ],
  ];
}
const tasks = ["cpu", "ram", "gpu", "disk", "firmware"];
const advanced = ["Görüntü", "Ses", "Güç", "Çift açılış"];
const buttons = (v, label, cls = "", attrs = "") =>
  '<button type="button" data-hw="' +
  v +
  '" class="' +
  cls +
  '" ' +
  attrs +
  ">" +
  label +
  "</button>";
const tab = (v, label, active) =>
  buttons(v, label, "", 'aria-pressed="' + active + '"');
const title = (name, explain) =>
  '<h1 tabindex="-1">' + name + "</h1><p>" + explain + "</p>";
const ok = (str) => '<div class="hwgood" tabindex="-1">' + str + "</div>";
const arrow = '<span aria-hidden="true">→</span>';
const next = (v, label) => buttons(v, label + " " + arrow, "hwgo");
function select(id, name, opts, value) {
  return (
    "<label>" +
    name +
    '<select data-hwfield="' +
    id +
    '">' +
    Object.entries(opts)
      .map(
        ([k, v]) =>
          '<option value="' +
          k +
          '" ' +
          (value === k ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function hostView(s) {
  const os = s.os,
    ex = examples[os],
    step = s.found[os] || 0;
  const [name, ...rows] = ex.sections[s.panel] || ex.sections[0];
  const target = tasks[step],
    idx = ex.sections.findIndex((q) =>
      q.slice(1).some(([id]) => id === target),
    );
  const done = !target;
  const explained = s.hit === target;
  const description =
    target === "firmware" && os === "mac"
      ? "Bu Mac’teki açılış yazılımının sürümünü bul."
      : fields[target]?.[1];
  const result =
    target === "firmware" && os === "mac"
      ? "Firmware bu bilgisayarın içindeki yazılımdır. Bu sürümden bir PC’nin UEFI ayarlarını çıkaramazsın. Apple M serisi standart x86-64 Arch kalıbını çalıştırmaz."
      : target === "firmware" && os === "ubuntu"
        ? "Bu komut Linux’un açılış bilgisini okur. Dosyadaki 64, bu örnekte 64 bit UEFI ile açıldığını gösterir."
        : fields[target]?.[2];
  return (
    title(
      "Bilgisayarın içinde ne var?",
      "Donanım, bilgisayarın içindeki fiziksel parçalar demek. Aşağıdaki örneklerden birini incele. Kendi cihazından bilgi okumuyoruz.",
    ) +
    '<div class="hwgroup">' +
    Object.entries(examples)
      .map(([key, item]) => tab("os:" + key, item.label, key === os))
      .join("") +
    "</div>" +
    '<p class="hwpath">' +
    ex.open +
    "</p>" +
    (done
      ? ok(
          "<b>Beş bilgiyi de buldun.</b> USB’yi burada hazırlayabilirsin. Arch’ı kuracağın bilgisayar farklıysa şimdi o bilgisayarın bilgilerini seç.",
        ) +
        '<div class="hwgroup">' +
        next("page:profile", "Hedefi incele") +
        buttons("again", "Tekrar dene") +
        "</div>"
      : '<div class="hwquestion" tabindex="-1"><b>' +
        (step + 1) +
        " / 5 · " +
        fields[target][0] +
        "</b><p>" +
        description +
        " İlgili bölümü açıp doğru satıra dokun.</p></div>") +
    '<div class="hwmock hw' +
    os +
    '"><div class="hwcap">' +
    ex.title +
    ' <small>Örnek ekran</small></div><div class="hwsplit"><div class="hwside">' +
    ex.sections
      .map(([name], i) => tab("panel:" + i, name, s.panel === i))
      .join("") +
    '</div><div class="hwdata"><strong>' +
    name +
    "</strong>" +
    rows
      .map(([id, k, v]) =>
        buttons(
          "row:" + id,
          "<span>" + k + "</span><b>" + v + "</b>",
          explained && id === s.hit ? "hwcorrect" : "",
        ),
      )
      .join("") +
    "</div></div></div>" +
    '<div id="hwmsg" tabindex="-1" role="status"></div>' +
    (done
      ? ""
      : explained
        ? ok("<b>Doğru satır.</b> " + result) +
          '<div class="hwgroup">' +
          next("advance", step === 4 ? "Sonucu gör" : "Sıradaki parça") +
          "</div>"
        : "<details><summary>Nerede aramalıyım?</summary>" +
          ex.sections[idx][0] +
          " bölümünde “" +
          ex.sections[idx].slice(1).find(([id]) => id === target)[1] +
          "” satırına bak.</details>")
  );
}
function profileView(s) {
  const fields = Object.entries(choices)
    .map(
      ([id, [name, about, options]]) =>
        "<div>" +
        select(id, name, { unknown: "Bilmiyorum", ...options }, s.draft[id]) +
        "<small>" +
        about +
        "</small></div>",
    )
    .join("");
  return (
    title(
      "Arch hangi bilgisayara kurulacak?",
      "USB’yi hazırlayan " +
        examples[s.os].label +
        " bilgisayarından başka bir hedef de seçebilirsin. Bilmediğin alanı olduğu gibi bırak. Parola ve seri numarası gerekmez.",
    ) +
    '<div class="hwgroup">' +
    buttons("demo", "Örnek AMD bilgisayar") +
    buttons("clean", "Seçimleri temizle") +
    '</div><div class="hwform">' +
    fields +
    "</div>" +
    next("analyze", "Seçimlerimi değerlendir")
  );
}
function planView(s) {
  const p = assessHardware(s.draft, s.os);
  return (
    title(
      p.reasons.length
        ? "Burada durup prova yapalım"
        : "Örnek UEFI yolu uygun görünüyor",
      "Bu, seçtiğin bilgilere göre bir eğitim önerisi. Gerçek cihaz için uyumluluk veya silme onayı vermez.",
    ) +
    (p.reasons.length
      ? '<ul class="hwwarn">' +
        p.reasons.map((t) => "<li>" + t + "</li>").join("") +
        "</ul>"
      : ok(
          "Önce gerçek dosyalarının ayrı yedeğini açıp kontrol et. Bu derste yalnızca tarayıcıdaki örnek diski kullanacağız.",
        )) +
    '<h2>Nasıl devam edersin?</h2><div class="hwgroup">' +
    buttons("unsafe", "Mevcut diskin tamamını kullan") +
    buttons(
      "safe",
      p.reasons.length ? "Örnek makinede dene" : "Yalnız sanal diski kullan",
    ) +
    '</div><div id="hwmsg" tabindex="-1" role="status"></div>' +
    (s.decided
      ? ok(
          "Güvenli seçim. Donanım önerin kaydedildi. Kurulum dersi kendi örnek bilgisayarıyla devam eder.",
        ) +
        '<div class="hwgroup">' +
        next("exit", "Derse dön") +
        buttons("page:labs", "İleri alıştırmalar") +
        "</div>"
      : "") +
    "<h2>Seçimlerin neyi değiştirir?</h2><dl>" +
    hardwareAdvice(p)
      .map(([a, b]) => "<dt>" + a + "</dt><dd>" + b + "</dd>")
      .join("") +
    "</dl>" +
    buttons("page:profile", "Hedefi değiştir")
  );
}
const startLab = () => ({
  scale: "100",
  enlarged: false,
  output: "hdmi",
  input: "laptop",
  mode: "balanced",
  base: false,
  measured: false,
  protected: [],
  stop: false,
});
export function hardwareLabAction(lab, k) {
  switch (k) {
    case "display":
      if (lab.scale === "125") {
        lab.enlarged = true;
        return "Yazı ve simgeler büyüdü. Şimdi ölçeği eski değerine getirip uygula.";
      }
      if (!lab.enlarged) return "Önce %125’i seçip uygula.";
      return true;
    case "test":
      if (lab.output !== "headset")
        return "Ses hâlâ harici ekrana gidiyor. Çıkışı değiştir.";
      if (lab.input !== "headset")
        return "Kulaklıkta ses var ama konuşmanı dizüstü kaydediyor. Girişi değiştir.";
      return true;
    case "measure":
      if (lab.mode === "balanced") {
        lab.base = true;
        return "Dengeli modda 12 W. Şimdi aynı işi güç tasarrufuyla ölç.";
      }
      if (!lab.base) return "Önce dengeli modda başlangıç değerini ölç.";
      lab.measured = true;
      return "Güç tasarrufunda 9 W. İlk ölçümle karşılaştır ve soruyu cevapla.";
    case "less":
      return lab.measured ? true : "Önce iki ölçümü de tamamla.";
    case "longer":
      return "Tek bir örnekten pilin ne kadar dayanacağını çıkaramayız. Karşılaştırdığın büyüklük o anki güç.";
    case "keep":
      if (!lab.protected.includes("efi"))
        return "EFI bölümü küçük ama açılış dosyalarını taşıyor. Onu da koru.";
      if (!lab.protected.includes("win"))
        return "Kilitli Windows bölümünü de korumalısın.";
      if (lab.protected.includes("free"))
        return "Ayrılmamış alan bir bölüm değil. Mevcut iki bölümü işaretle.";
      lab.stop = true;
      return "İki bölüm de korunuyor. Ancak geri yükleme anahtarına ulaşamıyorsun. Kurulum için devam mı, durmak mı?";
    case "modify":
      return "Diski otomatik bölümlemek Windows’u silebilir. Yedek ve kurtarma bilgisi eksik. Önce dur.";
    case "stop":
      return lab.stop ? true : "Önce bölümleri incele.";
  }
}
function labsView(s) {
  const l = s.lab,
    n = s.exercise;
  const start =
    title(
      "Bir ayarı değiştir, sonucu gözle",
      "Dört kısa deney. Hepsi örnek bilgisayarda çalışır. Gerçek ekranın, ses ayarların ve diskin etkilenmez.",
    ) +
    '<div class="hwgroup">' +
    advanced
      .map((t, i) =>
        tab("exercise:" + i, (s.passed[i] ? "✓ " : "") + t, i === n),
      )
      .join("") +
    "</div>";
  const headset = "USB kulaklık";
  let item = "";
  if (n === 0)
    item =
      '<h2>Yazılar çok küçük</h2><p>Ekran ayarlarında ölçek, aynı ekrandaki yazı ve simgelerin büyüklüğünü değiştirir. %100’den %125’e geç, sonra ilk ayara dön.</p><div class="hwpreview" style="font-size:' +
      (l.scale === "125" ? 125 : 100) +
      '%"><b>▣ Belgeler</b><span>Ders notlarım</span></div>' +
      select(
        "scale",
        "Ölçek önizlemesi",
        { 100: "%100", 125: "%125" },
        l.scale,
      ) +
      buttons("display", "Uygula");
  if (n === 1)
    item =
      "<h2>Görüşmede sesim gitmiyor</h2><p>Çıkış duyduğun sesi, giriş konuştuğun mikrofonu belirler. İkisini de USB kulaklığa yönlendir ve dene. Bu ölçerler sadece örnek gösterir.</p>" +
      select("output", "Çıkış", { hdmi: "HDMI ekran", headset }, l.output) +
      select(
        "input",
        "Giriş",
        { laptop: "Dahili mikrofon", headset },
        l.input,
      ) +
      '<div class="hwmeters">Kulaklık sesi <meter min="0" max="10" value="' +
      (l.output === "headset" ? 7 : 0) +
      '" aria-label="Kulaklık sesi"></meter> Kulaklık mikrofonu <meter min="0" max="10" value="' +
      (l.input === "headset" ? 4 : 0) +
      '" aria-label="Kulaklık mikrofonu"></meter></div>' +
      buttons("test", "Sanal görüşmeyi dene");
  if (n === 2)
    item =
      "<h2>Hangi ayar daha az güç çekti?</h2><p>Parlaklık sabitken aynı videoyu iki güç profilinde oynat. Önce dengeli modu ölç, sonra yalnızca profili değiştir. W (watt) anlık gücü ölçer.</p>" +
      select(
        "mode",
        "Güç profili",
        { balanced: "Dengeli", save: "Güç tasarrufu" },
        l.mode,
      ) +
      "<p>Dengeli • " +
      (l.base ? "12 W" : "Ölçülmedi") +
      "<br>Güç tasarrufu • " +
      (l.measured ? "9 W" : "Ölçülmedi") +
      "</p>" +
      buttons("measure", "Sanal ölçüm yap") +
      (l.measured
        ? '<p>Bu denemeden ne çıkarabilirsin?</p><div class="hwgroup">' +
          buttons("less", "Tasarruf modunda 3 W daha az") +
          buttons("longer", "Her zaman 3 saat daha uzun pil") +
          "</div>"
        : "");
  if (n === 3)
    item =
      '<h2>Windows’u korumak istiyorum</h2><p>Çift açılışta aynı bilgisayarda iki sistem bulunur. Bir diskin içindeki ayrı alanlara bölüm denir. Açılış ve kişisel dosyaları taşıyan iki bölümü korumak için işaretle.</p><div class="hwdisk" aria-label="Örnek disk şeması"><span>EFI</span><span>Windows</span><span>Boş</span></div><div class="hwgroup">' +
      [
        ["efi", "EFI • Açılış dosyaları"],
        ["win", "Windows • BitLocker kilidi"],
        ["free", "Ayrılmamış alan"],
      ]
        .map(([id, label]) =>
          tab(
            "protect:" + id,
            (l.protected.includes(id) ? "✓ " : "") + label,
            l.protected.includes(id),
          ),
        )
        .join("") +
      "</div>" +
      buttons("keep", "Korunacakları denetle") +
      (l.stop
        ? '<div class="hwwarn">Disk kurtarma anahtarına erişilemiyor. Açılış değişince Windows bu anahtarı isteyebilir.</div><div class="hwgroup">' +
          buttons("modify", "Otomatik bölümle") +
          buttons("stop", "Dur ve kurtarma planı hazırla") +
          "</div>"
        : "");
  const passed = [
    "Ölçeği geri aldın. Gerçek ekranda bozulma olursa önceki ayarı koru.",
    "Giriş ve çıkış USB kulaklığa bağlandı. Gerçek sistemde mikrofon iznini ve sessiz düğmesini de kontrol et.",
    "Bu denemede çekilen güç 3 W daha düşük. Fiziksel bilgisayarda farklı görevlerde ölçümü tekrarla.",
    "Disk değişmedi. Önce yedeğin açıldığını ve kurtarma bilgilerine erişebildiğini doğrula. Aynı diskte Windows’u koruyacaksan tüm diski kullanan yöntemi seçme.",
  ];
  return (
    start +
    '<div class="hwlabbox">' +
    item +
    '<div id="hwmsg" tabindex="-1" role="status"></div></div>' +
    (s.solved
      ? ok("Tamamladın. " + passed[n]) +
        '<div class="hwgroup">' +
        (s.passed.every(Boolean)
          ? next("exit", "Derse dön")
          : next(
              "exercise:" + s.passed.findIndex((v) => !v),
              "Sıradaki deney",
            )) +
        "</div>"
      : "") +
    buttons("retry", "Bu deneyi sıfırla")
  );
}
export function mountHardware(
  container,
  { state: s, save, exit, complete, answers = {} },
) {
  const root = document.createElement("div");
  root.className = "hwlab";
  container.replaceChildren(root);
  if (!Object.hasOwn(examples, s.os))
    s.os = ["mac", "ubuntu"].includes(answers.os) ? answers.os : "win";
  s.panel ??= 0;
  s.found ||= { win: 0, mac: 0, ubuntu: 0 };
  s.page ||= "host";
  s.draft = clean(s.draft);
  s.passed ||= advanced.map(() => false);
  s.lab ||= startLab();
  s.exercise ??= 0;
  const views = {
    host: hostView,
    profile: profileView,
    plan: planView,
    labs: labsView,
  };
  function render(focusHeading = false, focusSelector = "") {
    root.innerHTML =
      '<div class="hwtop"><b>Donanım atölyesi</b>' +
      buttons("exit", "← Derse dön") +
      '</div><div class="hwtabs">' +
      [
        ["host", "Parçaları bul"],
        ["profile", "Hedefim"],
        ["labs", "Deneyler · " + s.passed.filter(Boolean).length + "/4"],
      ]
        .map(([id, name]) =>
          tab(
            "page:" + id,
            name,
            id === s.page || (s.page === "plan" && id === "profile"),
          ),
        )
        .join("") +
      '</div><div class="hwinner">' +
      views[s.page](s) +
      "</div>";
    if (focusHeading) root.querySelector("h1").focus();
    else if (focusSelector)
      root.querySelector(focusSelector)?.focus({ preventScroll: true });
  }
  function feedback(t) {
    let message = root.querySelector("#hwmsg");
    message.textContent = t;
    message.focus({ preventScroll: true });
    message.scrollIntoView({ block: "nearest" });
  }
  root.addEventListener("change", (e) => {
    const id = e.target.dataset.hwfield;
    if (!id) return;
    if (s.page === "labs") {
      s.lab[id] = e.target.value;
      s.solved = false;
      render(false, '[data-hwfield="' + id + '"]');
    } else {
      s.draft[id] = e.target.value;
      s.decided = false;
    }
    save();
  });
  root.addEventListener("click", (e) => {
    const el = e.target.closest("[data-hw]");
    if (!el) return;
    const [k, arg] = el.dataset.hw.split(":");
    let move = false,
      msg = "";
    switch (k) {
      case "exit":
        save();
        exit();
        return;
      case "page":
        s.page = arg;
        move = true;
        break;
      case "os":
        s.os = arg;
        s.panel = 0;
        s.hit = null;
        s.decided = false;
        break;
      case "panel":
        s.panel = +arg;
        s.hit = null;
        break;
      case "again":
        s.found[s.os] = 0;
        s.hit = null;
        s.panel = 0;
        break;
      case "row": {
        const target = tasks[s.found[s.os]];
        if (!target) return feedback(fields[arg][2]);
        if (arg !== target)
          return feedback(
            fields[arg][2] +
              " Şimdi “" +
              fields[target][0] +
              "” bilgisini arıyoruz.",
          );
        s.hit = arg;
        break;
      }
      case "advance":
        if (s.hit !== tasks[s.found[s.os]]) return;
        s.found[s.os]++;
        s.hit = null;
        move = true;
        break;
      case "demo":
        s.draft = { ...demo };
        s.decided = false;
        break;
      case "clean":
        s.draft = clean();
        s.decided = false;
        break;
      case "analyze":
        s.page = "plan";
        move = true;
        break;
      case "unsafe":
        return feedback(
          "Otomatik kurulum kişisel dosyaları silebilir. Bu uygulamada sadece sanal hedef kullan.",
        );
      case "safe":
        s.profile = assessHardware(s.draft, s.os);
        if (!s.decided) {
          s.decided = true;
          save();
          complete({ ...s.profile });
        }
        break;
      case "exercise":
        s.exercise = +arg;
        s.solved = false;
        break;
      case "retry": {
        const initial = startLab();
        for (const key of [
          ["scale", "enlarged"],
          ["input", "output"],
          ["mode", "base", "measured"],
          ["protected", "stop"],
        ][s.exercise])
          s.lab[key] = initial[key];
        s.solved = false;
        move = true;
        break;
      }
      case "protect":
        if (s.lab.protected.includes(arg))
          s.lab.protected = s.lab.protected.filter((id) => id !== arg);
        else s.lab.protected.push(arg);
        s.lab.stop = false;
        s.solved = false;
        break;
      default: {
        const r = hardwareLabAction(s.lab, k);
        s.solved = r === true;
        if (s.solved) s.passed[s.exercise] = true;
        else msg = r;
      }
    }
    save();
    render(move, '[data-hw="' + el.dataset.hw + '"]');
    if (msg) feedback(msg);
    else if (k === "advance" || k === "again") {
      const summary = root.querySelector(".hwquestion, .hwgood");
      summary.focus({ preventScroll: true });
      summary.scrollIntoView({ block: "start" });
    } else if (k === "row" || k === "safe" || (s.page === "labs" && s.solved)) {
      const good = root.querySelector(".hwgood");
      good.focus({ preventScroll: true });
      (good.nextElementSibling || good).scrollIntoView({ block: "nearest" });
    } else if (k === "exercise") {
      root.querySelector(".hwlabbox").scrollIntoView({ block: "nearest" });
    }
  });
  render();
}
