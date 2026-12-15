// Choosing a backup starts an exercise. Only its last step earns "checked".
export const backupPlan = [
  "Kurulumdan önce yedek alacak mısın?",
  "Arch’ı 128 GB boş sanal diske kuracağız. Şimdi sadece yolunu seçiyorsun. Silme işlemini daha sonra onaylayacaksın. Gerçek kurulumda hedefteki dosyalar ve eski sistem silinir. Saklamak istediklerini ayrı bir diske kopyala.",
  [
    ["erase", "Yedek almadan hedef diskteki her şeyi sil ve kur"],
    ["backup", "Önce dosyalarımı yedekle ve kopyayı kontrol et"],
  ],
];
const photo = `<svg viewBox="0 0 240 85" role="img" aria-label="Gölde kırmızı bir yelkenli">
<rect width="240" height="85" fill="#b9e8ff"/><circle cx="196" cy="21" r="13" fill="#ffd477"/>
<path d="M0 54 55 9 105 53 154 25 240 63H0" fill="#608c9d"/><path d="M30 29 55 9 78 29 54 22" fill="white"/>
<path d="M0 54H240V85H0" fill="#297da5"/><path d="M115 18V60H83Z" fill="#ed4742"/><path d="M118 29V60H142Z" fill="#fff"/><path d="M77 63H145L136 70H85Z" fill="#473126"/></svg>`;
export function safeguard(id, f) {
  const p = f.check || "start";
  if (id === "backup") {
    const targets = [
      [
        "first",
        "Disk A · 256 GB",
        "Bu diskin içeriğini bilmiyoruz. Boyutu tek başına karar vermeye yetmez.",
      ],
      [
        "second",
        "Disk B · 256 GB",
        "B de aynı kapasitede. Silmek için izin verildiğini gösteren kayıt yok.",
      ],
      ["checked", "Dur ve disklerin kimliğini doğrula"],
    ];
    const offset = ["win", "mac", "ubuntu"].indexOf(f.answers.os);
    const prompts = {
      start: backupPlan,
      compare: [
        "Peki ya ikisi de aynı boyuttaysa?",
        "Kısa bir deneme. Arkadaşının bilgisayarında hangi diskin boş olduğunu gösteren kayıt kayboldu. Sadece bu iki boyutu biliyorsun. Ne yaparsın?",
        targets.slice(offset).concat(targets.slice(0, offset)),
      ],

      backup: [
        "Önce yedeğin yerini bul",
        "Fotoğraflar 512 GB iç diskte. Onları ayrı bir taşınabilir diske kopyaladık. Asıl disk bozulursa hangi kopyayı açabilirsin?",
        [
          [
            "original",
            "ARSIV · İç disk",
            "Bu asıl dosya. Bu disk bozulursa üzerindeki kopya da kaybolur.",
          ],
          ["external", "YEDEK · Harici disk"],
        ],
      ],
      external: [
        "Kopyayı açıp kontrol et",
        "Asıl diski sanal olarak ayırdık. Bir dosya adının görünmesi içeriğin sağlam olduğunu kanıtlamaz. Önce göl fotoğrafını aç.",
        [
          ["photo", "göl.svg · 2 KB"],
          [
            "broken",
            "göl-eski.svg · 0 bayt",
            "Bu kopya boş. Dosyayı açamıyoruz. Diğer kopyayı kontrol et.",
          ],
        ],
      ],
      photo: [
        "Fotoğraf okunuyor mu?",
        "Yelkenliye bak. Fotoğrafı hatırlayarak yanındaki notu aç.",
        [["note", "gezi.txt dosyasını aç"]],
        photo,
      ],
      note: [
        "Not ile fotoğrafı karşılaştır",
        "Sadece yedekten açtığın fotoğrafı düşün. Notta hangi rengin yazması gerekir?",
        [
          ["blue", "Mavi", "Göl mavi. Teknenin büyük yelkeni hangi renkti?"],
          ["red", "Kırmızı"],
        ],
        "<blockquote>gezi.txt · Göldeki … yelkenli</blockquote>",
      ],
      red: [
        "Yedekten geri yükle",
        "Fotoğraf ve not okunuyor. Bir kopyayı boş deneme klasörüne geri getir. Orijinal dosyaya dokunmayacağız.",
        [["restore", "İki dosyayı Kurtarılanlar’a kopyala"]],
      ],
      restore: [
        "İki dosya da geri geldi",
        "Kurtarılanlar klasöründeki kopyayı görüyorsun. Yedeği şimdi güvenle ayıralım. Bu örnekte kurulumu ayrı, boş 128 GB diske yapacağız.",
        [["compare", "Yedeği ayır ve bilgini dene"]],
        photo + "<blockquote>gezi.txt · Göldeki kırmızı yelkenli</blockquote>",
      ],
    };
    return Object.hasOwn(prompts, p) ? prompts[p] : prompts.start;
  }
  if (id !== "confirm") return;
  const json = (bad) =>
    '<pre class="configRead">' +
    JSON.stringify(
      [
        { device: "/dev/nvme0n1", wipe: true, partitions: ["/boot", "/"] },
        ...(bad ? [{ device: "/dev/sda", wipe: true }] : []),
      ],
      null,
      1,
    ) +
    "</pre>";
  const no = ["no", "No · Ayarlara dön"];
  const wrong =
    "Bu seçim fotoğrafları da silebilir. Sadece deneme diskine izin verdik. No ile geri dön.";
  const prompts = {
    start: [
      "Özette fazladan bir disk var",
      "Durma provası. device aygıtın adresi, wipe: true diskin silineceği anlamına gelir. Aşağıda gerçek önizlemenin kısaltılmış bir örneği var. /dev/sda bizim fotoğraf arşivimiz. Ne yapmalısın?",
      [
        ["no", "No · Ayarlara dön"],
        ["danger", "Yes · Devam et", wrong],
      ],
      json(true),
    ],
    no: [
      "İşareti kaldır",
      "Disk ayarlarına döndük. İmleci hareket ettirmek işareti kaldırmaz. Fotoğraf diskini seçili listesinden çıkarmak için o satıra dokun veya odaktayken Boşluk kullan.",
      [
        [
          "keep",
          "[×] nvme0n1 · 128 GB · BOS-SSD",
          "Bu bizim boş kurulum diskimiz. Fotoğraf arşivini listeden çıkar.",
        ],
        ["unmark", "[×] sda · 512 GB · ARSIV"],
      ],
    ],
    unmark: [
      "Şimdi yalnızca bir hedef var",
      "[×] seçili, [ ] seçili değil demek. İşaretli olan aygıtın adı ile boyutunu birlikte kontrol et.",
      [
        ["no", "[ ] sda · 512 GB · ARSIV"],
        ["inspect", "[×] nvme0n1 · 128 GB · BOS-SSD"],
      ],
    ],
    inspect: [
      "Hangi disk değişecek?",
      "Kurulum için başta boş olduğunu doğruladığımız NVMe diski ayırmıştık. Bu kısa özette silinecek diski bul. Gerçek ekranda daha fazla alan olabilir.",
      [
        [
          "archive",
          "sda · 512 GB",
          "sda bu kez listede yok. device alanına bak.",
        ],
        ["identified", "nvme0n1 · 128 GB"],
        no,
      ],
      json(false),
    ],
    identified: [
      "Son kararı sen ver",
      (f.answers.backup === "erase"
        ? "Yedek almadan ilerliyorsun. "
        : f.answers.backup === "checked"
          ? "Yedek kopyayı kontrol ettin. "
          : "") +
        "Yalnızca 128 GB BOS-SSD silinecek. 512 GB ARSIV korunacak. Gerçek kurucuda Yes ile yazma başlayabilir. Emin değilsen No ile geri dön.",
      [no, ["yes", "Yes · 128 GB sanal diski sil ve kur"]],
      json(false),
    ],
  };
  return Object.hasOwn(prompts, p) ? prompts[p] : prompts.start;
}
export function gate(id, f, value) {
  const task = safeguard(id, f);
  if (!task) return;
  const selection = task[2].find(([v]) => v === value);
  if (!selection || selection[2])
    return selection?.[2] || "Önce bu kontrolü tamamla.";
  if (value === "yes" || value === "checked" || value === "erase") {
    delete f.check;
    return;
  }
  f.check = value;
  return "";
}
