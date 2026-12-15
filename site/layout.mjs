// A disk plan is always a draft over cloned, simulated inventory.
// Sizes are rounded GiB. No commands, credentials or block-device APIs.
const contents = {
  files: "Kişisel dosyalar",
  windows: "Windows",
  linux: "Linux",
  empty: "Boş",
};
const sample = [
  { name: "sda", size: 512, content: "windows" },
  { name: "nvme0n1", size: 256, content: "empty" },
  { name: "sdb", size: 512, content: "files" },
];
function inventory(machine) {
  const disks = [];
  if (Array.isArray(machine?.disks))
    for (const d of machine.disks) {
      if (
        !d ||
        !/^(?:[sv]d[a-z]{1,2}|nvme\d{1,2}n\d{1,2}|mmcblk\d{1,2})$/.test(
          d.name,
        ) ||
        typeof d.name !== "string" ||
        disks.some((x) => x.name === d.name) ||
        !Number.isFinite(d.size) ||
        d.size < 1
      )
        continue;
      disks.push({
        name: d.name,
        size: Math.floor(d.size),
        content: Object.hasOwn(contents, d.content) ? d.content : "unknown",
      });
    }
  return disks;
}
const eligible = (d) => d?.content === "empty" && d.size >= 32;
const steps = [
  "disk",
  "table",
  "efi",
  "system",
  "home",
  "memory",
  "review",
  "boot",
  "verify",
  "done",
];
export function newLayout(machine, task = "single", passed = {}) {
  const custom = inventory(machine);
  return {
    task,
    passed,
    custom: custom.length > 0,
    caution: Boolean(machine?.errors?.length || machine?.caution),
    disks: custom.length ? custom : sample.map((d) => ({ ...d })),
    stage: "disk",
    target: null,
    table: "",
    efi: "",
    fs: "",
    encrypted: null,
    home: "",
    second: null,
    ratio: 40,
    memory: "",
  };
}
const page = (s) => steps.indexOf(s.stage);
const partition = (d, n) => d.name + (/\d$/.test(d.name) ? "p" : "") + n;
const homeHelp =
  "Bu bilgisayarda yalnızca boş disklerde plan yapabilirsin. Önce taşıyacağın verileri doğrula.";
const total = (s) => Object.values(s.passed).filter(Boolean).length;
export function sections(s, index) {
  const d = s.disks[index];
  if (!d) return [];
  const parts = [];
  function part(id, size, label, type) {
    const device = id === "free" ? "" : partition(d, parts.length + 1);
    parts.push({ id, size, label, type, device });
  }
  if (!eligible(d))
    return [
      {
        id: d.content === "empty" ? "free" : "keep",
        size: d.size,
        label: contents[d.content] || "İçerik belirsiz",
        type: d.content === "empty" ? "Küçük disk" : "Korunacak",
        device: "",
      },
    ];
  const lock = s.encrypted ? "LUKS → " : "";
  if (index === s.target) {
    if (s.efi)
      part(
        "efi",
        1,
        s.efi === "fat" ? "/boot" : "/boot ?",
        s.efi === "ext" ? "ext4" : "FAT32",
      );
    if (s.fs) {
      const room = d.size - (s.efi ? 1 : 0) - (s.memory === "swap" ? 4 : 0);
      const home = s.home === "local" ? Math.floor((room * s.ratio) / 100) : 0;
      part("system", room - home, "/", lock + s.fs);
      if (home) part("home", home, "/home", lock + s.fs);
      if (s.memory === "swap") part("swap", 4, "Swap", "Takas");
    }
  } else if (s.home === "other" && s.second === index && s.fs)
    part("home", d.size, "/home", lock + s.fs);
  const spare = d.size - parts.reduce((a, b) => a + b.size, 0);
  if (spare > 0) part("free", spare, "Ayrılmamış", "Boş");
  return parts;
}
function issues(s) {
  const d = s.disks[s.target];
  const errors = {};
  if (!eligible(d))
    errors.disk =
      "Boş olduğu doğrulanmış, en az 32 GiB kapasiteli bir deneme diski seç. Bu sınır bu alıştırma içindir.";
  if (s.table !== "gpt")
    errors.table =
      "MBR eski bir bölüm tablosudur. UEFI ve systemd-boot kullanan bu bilgisayarın kurulum planında GPT isteniyor.";
  if (s.efi !== "fat")
    errors.efi =
      "UEFI başlangıç dosyalarını okuyabilmeli. Bu örnekte EFI sistem bölümü FAT32 olacak ve /boot yoluna bağlanacak.";
  if (!s.fs || s.encrypted === null)
    errors.system =
      "Önce kök için bir dosya sistemi seç, sonra şifreleme kararını ver.";
  else if (s.fs !== (s.task === "single" ? "ext4" : "btrfs"))
    errors.system =
      s.task === "single"
        ? "İlk provada sade bir düzen için ext4 isteniyor. Btrfs’yi ikinci bilgisayarda deneyeceksin."
        : "Bu provada anlık görüntü almayı destekleyen Btrfs isteniyor.";
  if (!s.home) errors.home = "Kişisel dosyaların nerede duracağını seç.";
  else if (
    s.home === "other" &&
    (s.second === s.target || !eligible(s.disks[s.second]))
  )
    errors.home =
      "Ev klasörleri için ikinci bir boş disk seç veya yeni bir sanal disk ekle.";
  else if (s.task === "split" && s.home !== "other")
    errors.home =
      "İkinci görevde /home başka bir fiziksel diskte olmalı. Kök için seçtiğin diskin dışında bir boş disk kullan.";
  else if (s.task === "single" && s.home === "other")
    errors.home =
      "İlk görev tek diskte. /home için kökle aynı bölümü ya da aynı diskte ayrı bir bölümü seç.";
  else if (
    eligible(d) &&
    s.fs &&
    sections(s, s.target).find((p) => p.id === "system").size < 24
  )
    errors.home =
      "Kök için bu derste en az 24 GiB kalsın. /home payını küçült. Gerekirse geri dönüp daha büyük bir disk seç.";
  if (!s.memory) errors.memory = "Bellek dolduğunda kullanılacak yöntemi seç.";
  else if (s.encrypted && s.memory === "swap")
    errors.memory =
      "Bu taslakta diskteki takas alanı şifresiz kalır. Hassas veriler oraya yazılabilir. Bu örnek için zram seç.";
  return errors;
}
const expected = (s) => (s.task === "single" ? "system" : "home");
function proof(s) {
  return s.disks
    .flatMap((_, i) => sections(s, i))
    .filter((p) => p.device && p.id !== "swap");
}
export function layoutAction(s, key) {
  if (key === "nextTask" && s.stage === "done") {
    const machine = s.custom
      ? { caution: s.caution, disks: s.disks.filter((d) => !d.added) }
      : null;
    Object.assign(
      s,
      newLayout(machine, s.task === "single" ? "split" : "single", s.passed),
    );
    return;
  }
  if (key === "back" && page(s) > 0 && page(s) <= 6) {
    s.stage = steps[page(s) - 1];
    return;
  }
  if (key === "edit" && s.stage === "review") {
    s.stage = "disk";
    return;
  }
  if (key === "add" && (s.stage === "disk" || s.stage === "home")) {
    if (s.disks.filter(eligible).length >= 2) return "İki boş disk zaten var.";
    let n = 1;
    while (s.disks.some((d) => d.name === "nvme" + n + "n1")) n++;
    s.disks.push({
      name: "nvme" + n + "n1",
      content: "empty",
      size: 128,
      added: true,
    });
    return;
  }
  if (key === "next" && page(s) >= 0 && page(s) < 6) {
    const error = issues(s)[s.stage];
    if (error) return error;
    s.stage = steps[page(s) + 1];
    return;
  }
  if (key === "apply" && s.stage === "review") {
    const problem = Object.entries(issues(s))[0];
    if (problem) {
      s.stage = problem[0];
      return problem[1];
    }
    s.stage = "boot";
    return;
  }
  if (s.stage === "boot") {
    if (key === "usb")
      return "USB canlı ortamı yeniden başlattı. Provanın çalıştığını görmek için iç diskten aç.";
    if (key === "start") {
      s.stage = s.encrypted ? "unlock" : "verify";
      return;
    }
  }
  if (s.stage === "unlock" && key === "unlock") {
    s.stage = "verify";
    return;
  }
  if (s.stage === "verify") {
    const p = proof(s).find((p) => p.device === key);
    if (!p || p.id !== expected(s))
      return "MOUNTPOINTS sütununda istenen yolu bul. Aynı satırın solundaki bölüm adını seç.";
    s.stage = "done";
    s.passed[s.task] = true;
    return;
  }
  if (
    (s.stage === "disk" || (s.stage === "home" && s.home === "other")) &&
    /^drive-\d+$/.test(key)
  ) {
    const index = Number(key.slice(6)),
      d = s.disks[index];
    if (!eligible(d))
      return d?.content === "empty"
        ? "Bu alıştırma için en az 32 GiB gerekiyor."
        : (contents[d?.content] || "İçerik belirsiz") +
            " · Bu diske dokunma. " +
            homeHelp;
    if (s.stage === "disk") {
      s.target = index;
      if (index === s.second) s.second = null;
    } else if (s.target === index)
      return "Bu disk köke ayrıldı. /home için başka bir boş disk seç.";
    else s.second = index;
    return;
  }
  const allowed = {
    table: ["mbr", "gpt"],
    efi: ["fat", "ext"],
    home: ["shared", "local", "other"],
    memory: ["swap", "zram"],
  };
  if (allowed[s.stage]?.includes(key)) {
    s[s.stage] = key;
    if (s.stage === "home" && key !== "other") s.second = null;
    return;
  }
  if (s.stage === "home" && s.home === "local" && /^ratio-\d+$/.test(key)) {
    const ratio = Number(key.slice(6));
    if (ratio >= 10 && ratio <= 80) s.ratio = ratio;
    return;
  }
  if (s.stage === "system") {
    if (["ext4", "btrfs"].includes(key)) {
      s.fs = key;
      return;
    }
    if (["lock", "plain"].includes(key)) {
      s.encrypted = key === "lock";
      return;
    }
  }
  return "Önce bu ekrandaki adımı tamamla.";
}

const button = (id, text, cls = "", on) =>
  `<button type="button" data-ly="${id}" class="${cls}"${on === undefined ? "" : ' aria-pressed="' + on + '"'}>${on && cls !== "ly-drive" ? "✓ " : ""}${text}</button>`;
const guides = {
  disk: [
    "Hangi diske kurulabilir?",
    "Disk kalıcı depolama alanıdır. Kapasitesini GiB birimiyle gösteriyoruz. Örneğin 1 GiB, 1024 MiB eder. Bu örnekte en az 32 GiB büyüklüğünde, boşluğu doğrulanmış bir disk seç.",
    "Disk adları değişebilir. Gerçekte boyutu, modeli, üzerindeki bölümleri ve dosyaları karşılaştır. Emin değilsen dur.",
  ],
  table: [
    "Diskin haritasını seç",
    "Bir fiziksel diski bölümlere ayırabilirsin. Bölüm tablosu her birinin nerede başladığını ve bittiğini kaydeder. Bu derste modern UEFI açılışıyla GPT kullanıyoruz.",
    "MBR eski bir düzendir. Klasik düzende dört birincil bölümle sınırlıdır. Gerçek bir diskin tablosunu yeniden yazmak eski bölümlere erişimi kaybettirebilir.",
  ],
  efi: [
    "Açılış dosyalarını yerleştir",
    "UEFI bilgisayarın açılış yazılımıdır. İlk dosyaları EFI sistem bölümünden okur. Bu provada 1 GiB ayır. UEFI’nin okuyabildiği FAT32 biçimini seç.",
    "Bağlamak, bir bölümdeki dosyaları belirli bir klasör altında erişilebilir kılar. Burada EFI bölümü /boot klasörüne bağlanır. Diğer kurulumlarda yol farklı olabilir.",
  ],
  system: [
    "Sistemi yerleştir",
    "Kök, tüm klasörlerin başladığı / yoludur. Dosya sistemi, verinin diskte nasıl tutulduğunu belirler. Kök için bir biçim seç. Sonra disk kilidine karar ver.",
    "ext4, geleneksel ve sade bir yapıdır. Btrfs ile belirli bir andaki dosya durumunu koruyabilirsin. Anlık görüntü de aynı diskte durur. LUKS, disk kapalıyken veriyi parola ile korur. Bu örnekte kökü ve varsa ayrı /home bölümünü şifreleriz. UEFI’nin okuyacağı /boot açık kalır. Disk şifreleme yedek yerine geçmez.",
  ],
  home: [
    "Dosyaların nerede olacak?",
    "Kişisel klasörlerin /home altında bulunur. Örneğin /home/ada/Resimler. Bölüm seçimini değiştirip çubuklardaki boyutları karşılaştır. Örnek dosyanın nereye yazılacağını gör. Taslak diskte değişiklik yapmaz.",
    "Ayrı bölüm seçersen /home altında ikinci bir dosya sistemi açılır. Kök bölümü dolsa bile ev için yer kalabilir. Yeniden kurulumda /home’u biçimlendirmek yine dosyaları siler.",
  ],
  memory: [
    "RAM dolunca ne olsun?",
    "RAM çalışan uygulamaların hızlı ve geçici belleğidir. Az kullanılan verileri bellekte sıkıştırabilir ya da diskteki bir takas bölümüne taşıyabilirsin. Seçimlerini değiştir ve boyutları karşılaştır.",
    "zram fiziksel RAM’i artırmaz. Diskteki takas daha yavaştır. Buradaki 4 GiB yalnızca örnek. Hazırda bekletme için ayrıca yeterli disk alanı ve açılış ayarı gerekir.",
  ],
  review: [
    "Değişiklikleri denetle",
    "Bir bölüm biçimlendirildiğinde önceki dosyalarına erişimi kaybedebilirsin. Yalnızca seçtiğin boş disklerin değişeceğini kontrol et. Koru yazan disklere dokunulmayacak.",
    "Gerçekte bölüm tablosu ve şifreleme de alan kullanır. Bu çizimde boyutlar GiB cinsinden yuvarlandı. 1 GiB, 1024 MiB’dir.",
  ],
  boot: [
    "Kurulu sistemi başlat",
    "Sanal bölümleri oluşturduk. Bu provada temel sistemin ve açılış yöneticisinin kurulumunu tamamladık. Kendi planını denemek için USB’yi çıkar ve iç diskten başlat.",
    "Başlangıçta UEFI, EFI bölümündeki systemd-boot programını açar. Bu yönetici Linux çekirdeğini ve başlangıç ortamını yükler.",
  ],
  unlock: [
    "Şifreli bölümü aç",
    "Başlangıç ortamı, LUKS ile korunan bölümlerin kilidini açar. Gerçekte kurulumda seçtiğin parolayı girersin. Burada örnek anahtarlar kullanılır. Hiçbir parola yazma.",
    "Şifreli biçimdeki bölümü açınca /dev/mapper altında yeni bir ad belirir. Dosya sistemi bu açık aygıta bağlanır.",
  ],
  verify: [
    "Bağlantı yolunu bul",
    "lsblk diskleri ve bölümleri listeler. NAME adını, FSTYPE içindeki veri biçimini, MOUNTPOINTS hangi yolda açıldığını gösterir. İstenen satırı seç.",
    "nvme0n1p2 adında nvme0n1 diski, p2 ikinci bölümü gösterir. sda2 de sda diskinin ikinci bölümüdür. Gerçekte bu isimler değişir.",
  ],
  done: [
    "Bağlantıları doğruladın",
    "Açılış dosyaları /boot altında, işletim sistemi / altında. Dosyalarına her iki düzende de aynı /home yolundan erişirsin. Bu provadaki değişiklikler gerçek disklerine yazılmadı.",
    "Bir bağlantı eksikse /home boş görünebilir. Dosyaların silindiğini varsaymadan önce hangi bölümün oraya bağlı olduğunu kontrol et.",
  ],
};
function taskLine(s) {
  return s.task === "single"
    ? "Tek diskte ext4 · /home aynı diskte"
    : "İki diskte Btrfs · /home ikinci diskte";
}
function drive(s, d, i, select) {
  const parts = sections(s, i);
  const target = s.target === i;
  const home = s.home === "other" && s.second === i;
  const used = target || home;
  const chosen = select === "root" ? target : home;
  const table = target && s.table ? s.table.toUpperCase() : home ? "GPT" : "";
  const mode = used
    ? [table, target ? "Kök" : "Ev klasörleri"].filter(Boolean).join(" · ")
    : d.content === "empty"
      ? "Boş"
      : "Koru";
  const title = `<span class="ly-disk-top"><b>${select && chosen ? "✓ " : ""}${d.name} · ${d.size} GiB</b><small>${d.added ? "Örnek · " : ""}${mode}</small></span>`;
  const chart = `<span class="ly-chart" aria-hidden="true">${parts.map((p) => `<span class="ly-${p.id}" style="flex-grow:${p.size}"></span>`).join("")}</span>`;
  const legend = `<span class="ly-legend">${parts.map((p) => `<span><i class="ly-${p.id}"></i><b>${p.label}</b> ${p.size} GiB${p.device ? " · " + p.type : ""}</span>`).join("")}</span>`;
  if (select)
    return button("drive-" + i, title + chart + legend, "ly-drive", chosen);
  return `<div class="ly-drive${used ? " ly-assigned" : ""}">${title + chart + legend}</div>`;
}
function disks(s) {
  const select =
    s.stage === "disk"
      ? "root"
      : s.stage === "home" && s.home === "other"
        ? "home"
        : "";
  const many = select || s.stage === "review";
  const items = s.disks
    .map((d, i) =>
      many || i === s.target || (s.home === "other" && i === s.second)
        ? drive(s, d, i, select)
        : "",
    )
    .join("");
  const add =
    select && s.disks.filter(eligible).length < (select === "root" ? 1 : 2);
  const destination =
    s.stage === "home" &&
    s.home &&
    s.disks
      .flatMap((_, i) => sections(s, i))
      .find((p) => p.id === (s.home === "shared" ? "system" : "home"));
  const path = destination
    ? `<span class="ly-path">/home/ada/resim.jpg → <b>${destination.device}</b></span>`
    : "";
  return `<div class="ly-diagram" aria-label="Disk planı">${select === "home" ? "<strong>/home için ikinci diski seç</strong>" : ""}${items}${path}${add ? button("add", "+ Boş deneme diski ekle · 128 GiB") : ""}</div>`;
}
function controls(s) {
  const group = (id, opts) =>
    `<div class="ly-choices">${opts.map(([key, text]) => button(key, text, "", s[id] === key)).join("")}</div>`;
  switch (s.stage) {
    case "disk":
      return `<small>${s.custom ? "Kayıtlı donanım profilinin sanal kopyası" : "Örnek bilgisayar"} · Boyutlar yaklaşık</small>`;
    case "table":
      return group("table", [
        ["gpt", "GPT · Güncel düzen"],
        ["mbr", "MBR · Eski düzen"],
      ]);
    case "efi":
      return group("efi", [
        ["ext", "1 GiB · ext4"],
        ["fat", "1 GiB · FAT32"],
      ]);
    case "system":
      return (
        group("fs", [
          ["ext4", "ext4 · Sade düzen"],
          ["btrfs", "Btrfs · Anlık görüntü"],
        ]) +
        `<strong>Disk kilidi</strong><div class="ly-choices">${button("lock", "LUKS ile şifrele", "", s.encrypted === true)}${button("plain", "Şifresiz", "", s.encrypted === false)}</div>`
      );
    case "home":
      return (
        group("home", [
          ["shared", "Kökün içinde"],
          ["local", "Ayrı bölüm"],
          ["other", "Başka disk"],
        ]) +
        (s.home === "local"
          ? `<label class="ly-range">Kullanılabilir alanın ne kadarı /home olsun?<span><input id="lyRatio" type="range" min="10" max="80" step="1" value="${s.ratio}"><output for="lyRatio">%${s.ratio}</output></span></label>`
          : "")
      );
    case "memory":
      return group("memory", [
        ["zram", "zram · RAM’de sıkıştır"],
        ["swap", "Swap · Diskte 4 GiB"],
      ]);
    case "review":
      return `<div class="ly-review"><b>Yazılacak diskler · ${s.disks
        .filter(
          (_, i) => s.target === i || (s.home === "other" && s.second === i),
        )
        .map((d) => d.name)
        .join(", ")}</b>
 <span>${s.home === "shared" ? "/home kökte" : "Ayrı /home"} · ${s.memory === "swap" ? "4 GiB takas" : "zram"} · ${s.encrypted ? "LUKS açık" : "Şifresiz"}</span>
 ${button("edit", "Disk seçimini düzelt")}${button("apply", "Sanal düzeni uygula", "ly-cta")}</div>`;
    case "boot":
      return `<div class="ly-terminal"><b>Boot Menu</b>${button("usb", "UEFI · ATOLYE USB")}${button("start", "USB’yi çıkar · Linux Boot Manager")}</div>`;
    case "unlock":
      return `<div class="ly-terminal"><b>Enter passphrase for encrypted volume</b>${button("unlock", "Örnek anahtarla aç")}</div>`;
    case "verify":
      return tableView(s);
    case "done":
      return `<div class="ly-ok">✓ ${s.home === "shared" ? "Dosyaların kök bölümünde." : "Ev klasörlerinin ayrı bölümü var."} ${s.task === "single" ? "Şimdi /home’u ikinci bir diske yerleştirmeyi dene." : "Ev klasörlerine erişmek için ikinci disk de bağlı kalmalı."}</div>${button("nextTask", s.task === "single" ? "İki diskle devam et →" : "Tek diskle tekrar dene", "ly-cta")}${button("reload", "Güncel profilimle yeniden başla")}`;
  }
}
function tableView(s) {
  const path = s.task === "single" ? "/" : "/home";
  return `<strong>${path} yolunun bağlı olduğu satırı bul</strong><div class="ly-terminal"><code>$ lsblk -o NAME,FSTYPE,MOUNTPOINTS</code>
 <div class="ly-row"><span>NAME</span><span>FSTYPE</span><span>YOL</span></div>
 ${s.disks
   .map((d, i) =>
     sections(s, i)
       .filter((p) => p.device)
       .map((p) => {
         const crypt = p.type.includes("LUKS");
         const name = p.id === "home" ? "home" : "root";
         const row = (device, type, mount) =>
           `<span class="ly-row"><span>${device}</span><span>${type}</span><span>${mount}</span></span>`;
         if (p.id === "swap") return row(p.device, "swap", "[SWAP]");
         return (
           (crypt ? row(p.device, "crypto_LUKS", "") : "") +
           button(
             p.device,
             row(
               crypt ? "└ " + name : p.device,
               crypt ? s.fs : p.type === "FAT32" ? "vfat" : p.type,
               p.label,
             ),
           )
         );
       })
       .join(""),
   )
   .join("")}<small>Seçilen diskler · Kısaltılmış çıktı</small></div>`;
}

function render(s) {
  const [title, text, more] = guides[s.stage];
  const i = page(s);
  const step = i < 0 ? 8 : Math.min(i + 1, 9);
  const final = s.stage === "done";
  const learn = `<div class="ly-lesson"><small>${s.task === "single" ? "1" : "2"} · ${taskLine(s)}</small><h1 tabindex="-1">${title}</h1>${s.stage === "disk" && s.caution ? '<p class="ly-caution">Profilinde bir uyarı var. Burada disklerinin kopyasını ayrı bir UEFI bilgisayarda deneyeceksin. Gerçek kurulumdan önce profilindeki uyarıları çöz.</p>' : ""}<p>${text}</p>
 <details><summary>Biraz daha açıkla</summary><p>${more}</p>
 <a href="https://wiki.archlinux.org/title/Partitioning" target="_blank" rel="noopener">ArchWiki · Disk bölümleri ↗</a></details></div>`;
  const work = `<div class="ly-panel"><div class="ly-head"><strong>${i >= 0 && i < 7 ? "Disk planı" : "Sanal bilgisayar"}</strong><span>${final ? "Tamamlandı" : "Adım " + step + " / 9"}</span></div>
 <div class="ly-body">${s.stage === "home" ? controls(s) : ""}${s.stage !== "verify" ? disks(s) : ""}${s.stage !== "home" ? controls(s) : ""}
 <div class="ly-alert" role="alert" tabindex="-1"></div>${i >= 0 && i < 6 ? button("next", "Devam et →", "ly-cta") : ""}</div></div>`;
  return `<section class="ly-lab ly-at-${s.stage}"><div class="ly-top">${button("exit", "← Derse dön")}<strong>Disk atölyesi</strong><span>${total(s)} / 2 düzen</span></div>
 <progress value="${final ? 9 : step - 1}" max="9" aria-label="Tamamlanan adımlar"></progress>
 <div class="ly-main">${learn}${work}</div>
 <div class="ly-foot">${i > 0 && i <= 6 ? button("back", "← Geri") : ""}${s.stage === "disk" ? button("reload", "Güncel profili yükle") : ""}<span>Yalnızca sanal diskler</span></div></section>`;
}
export function mountLayout(root, { state: s, save, exit, complete, machine }) {
  if (!s.stage) Object.assign(s, newLayout(machine));
  const find = (q) => root.querySelector(q);
  function paint(refocus = "") {
    const open = refocus && find("details")?.open;
    root.innerHTML = render(s);
    if (open) find("details").open = true;
    const b = refocus && find('[data-ly="' + refocus + '"]');
    if (b) {
      b.focus({ preventScroll: true });
      b.scrollIntoView({ block: "nearest" });
    } else {
      find("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  root.onclick = (e) => {
    const key = e.target.closest("[data-ly]")?.dataset.ly;
    if (!key) return;
    if (key === "exit") return exit();
    if (key === "reload") {
      if (
        !window.confirm(
          "Sanal taslak silinecek. Kazanımların korunacak. Devam edilsin mi?",
        )
      )
        return;
      Object.assign(s, newLayout(machine, s.task, s.passed));
      save();
      paint();
      return;
    }
    const stage = s.stage;
    const count = total(s);
    const error = layoutAction(s, key);
    if (!error || s.stage !== stage) paint(stage === s.stage ? key : "");
    if (error) {
      const alert = find(".ly-alert");
      alert.textContent = error;
      alert.focus({ preventScroll: true });
      alert.scrollIntoView({ block: "nearest" });
    }
    save();
    if (total(s) === 2 && count !== 2) complete("layout");
  };
  root.oninput = (e) => {
    if (e.target.id !== "lyRatio") return;
    layoutAction(s, "ratio-" + e.target.value);
    find(".ly-diagram").outerHTML = disks(s);
    find("output").textContent = "%" + s.ratio;
    find(".ly-alert").textContent = "";
    save();
  };
  paint();
}
