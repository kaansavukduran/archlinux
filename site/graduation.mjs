import { act, begin, external, finished, step } from "./maintenance.mjs";
import { promptPath } from "./model.mjs";

const escapeText = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (key, label, kind = "") =>
  `<button type="button" class="${kind}" data-gd="${key}">${escapeText(label)}</button>`;
const phases = ["Yedek", "Güncelleme", "Açılış", "Kurtarma"];
const steps = {
  read: [
    0,
    "Sunum notunu aç",
    "Tarih ve saati aklında tut. Birazdan ikinci diskteki kopyayla karşılaştıracaksın.",
    "cat bir metin dosyasını ekrana yazar. ~ işareti ada kullanıcısının ev klasörüdür.",
    "cat FILE",
  ],
  attach: [
    0,
    "Yedek diskini bağla",
    "Ayrı bir taşınabilir disk kullan. Bu provada bağlantıyı senin için hazırladık.",
    "Linux bir diski bir klasöre bağlayarak içeriğini gösterir. Bu denemede /mnt/yedek kullanılıyor. Gerçek konum değişebilir.",
  ],
  copy: [
    0,
    "Notu harici diske kopyala",
    "Özgün not bilgisayarında kalsın. Bir kopyasını yedek diske kaydet.",
    "cp önce kaynağı, sonra hedefi alır. Hedef bir klasörse dosyanın adı korunur. Başarılı kopyalama genellikle sessizdir.",
    "cp FILE /mnt/yedek/",
  ],
  verify: [
    0,
    "Kopyayı aç ve karşılaştır",
    "Harici diskteki notun tarih ve saatini kontrol et. Sadece dosya adını görmek yeterli olmaz.",
    "cat ile /mnt/yedek altındaki dosyayı aç. Bu alıştırmada içerik eşitliğini de kontrol ediyoruz.",
    "cat BACKUP",
  ],
  detach: [
    0,
    "Doğrulanmış yedeği ayır",
    "İki not da aynı. Yedeğini ayrı tutarsan yanlışlıkla bilgisayardaki asıl dosyayı değiştirdiğinde geri dönebilirsin.",
    "Güvenle ayırma, bekleyen yazma işlemlerinin bitmesini sağlar. Gerçek bir diski çıkarmadan önce dosyalarını kapat.",
  ],
  news: [
    1,
    "Güncelleme haberini incele",
    "Arch Linux sürekli güncellenir. Bazen yeni bir paket kurulmadan önce elle bir işlem gerekir.",
    "Bu dersin duyurusu örnektir. Gerçek bilgisayar için Arch Linux sitesinde News bölümüne bak.",
  ],
  update: [
    1,
    "Sistemin tamamını güncelle",
    "Bu örnek duyuruda ek işlem gerekmiyor. Paket listesini yenile ve tüm sistemi birlikte yükselt.",
    "sudo yönetici izni ister. pacman paketleri yönetir. -Syu depoların listesini yeniler ve tüm kurulu paketleri günceller. -Sy tek başına sistemi güncellemez.",
    "sudo pacman -Syu",
  ],
  confirm: [
    1,
    "İşlemi kontrol et",
    "Terminalde linux paketinin eski ve yeni sürümünü bul. Devam etmek için onay ver veya işlemi iptal et.",
    "[Y/n] sorusunda y evet, n hayır demektir. Burada büyük Y, boş Enter tuşuyla da onay verilebileceğini gösterir.",
    "y",
  ],
  installed: [
    1,
    "Kurulu çekirdeği sorgula",
    "Güncelleme tamamlandı. Diskteki linux paketinin sürümünü denetle.",
    "Çekirdek, uygulamalarla donanım arasındaki işleri yönetir. pacman -Q diske kurulu paket hakkında bilgi verir.",
    "pacman -Q linux",
  ],
  before: [
    2,
    "Şimdi hangisi çalışıyor?",
    "Diske yeni çekirdek yazıldı. Bellekte şu anda kullanılan çekirdeğin sürümünü öğren.",
    "uname -r çalışan çekirdeği gösterir. İki komut sürüm adını farklı noktalama ile yazar. İlk üç sayıyı karşılaştır.",
    "uname -r",
  ],
  reboot: [
    2,
    "Yeni çekirdekle aç",
    "Diskteki sürüm daha yeni. Çalışmalarını kaydettin ve yedek diskin ayrı. Sanal bilgisayarı yeniden başlat.",
    "Paket güncellense de açık oturum eski çekirdeği kullanıyor. Yeniden başlatınca yeni çekirdek belleğe yüklenir.",
    "systemctl reboot",
  ],
  running: [
    2,
    "Açılışı doğrula",
    "Çalışan çekirdeği tekrar sorgula. Kurulu paketle aynı sürüme geçtiğini denetle.",
    "Yeni oturumda uname -r çalıştır. İlk üç sayıyı kurulan paket ve önceki ölçümle karşılaştır.",
    "uname -r",
  ],
  incident: [
    3,
    "Bir gün sonraya geç",
    "Güncelleme bitti ve notun yerinde. Şimdi bir dosyayı yanlışlıkla eski taslakla değiştirdiğin durumu canlandır.",
    "Bu ayrı bir kullanıcı hatası. Yalnızca deneme notu değişecek. Yedeğe dokunulmayacak.",
  ],
  reconnect: [
    3,
    "Eski taslağı fark ettin",
    "Notun üzerine yanlışlıkla yazdın. Tarihi geri getirmek için sağlam kopyanın bulunduğu diski yeniden bağla.",
    "Yedek ayrı kaldığından yeni taslak onu değiştirmedi. Önce hangi kopyanın sağlam olduğunu kontrol et.",
  ],
  inspect: [
    3,
    "Yedeğin içeriğini kontrol et",
    "Harici diskteki notu aç. Sunum tarihi ve saati korunmuş mu?",
    "Kaynak bu kez /mnt/yedek altındaki sağlam dosya. Ters yönde kopyalama yedeğini bozabilir.",
    "cat BACKUP",
  ],
  restore: [
    3,
    "Sağlam notu geri getir",
    "Yedek diskteki sağlam dosyayı asıl konumuna kopyala. Bu görevde yalnız deneme notunun üzerine yazılabilir.",
    "cp komutunda ilk yol kaynak, son yol hedef. Gerçekte üzerine yazmadan önce mevcut sürümü de ayrı bir adla sakla.",
    "cp BACKUP FILE",
  ],
  readBack: [
    3,
    "Kurtardığın dosyayı aç",
    "Bilgisayarındaki notu aç. İçeriği ilk kayıttaki tarih ve saatle eşleştirelim.",
    "Bu kez ev klasöründe geri yüklediğin dosyayı oku.",
    "cat FILE",
  ],
  eject: [
    3,
    "Yedek diskini güvenle ayır",
    "Geri gelen notun içeriği ilk kayıtla aynı. Son olarak bağlantıyı güvenle kapat.",
    "Bu alıştırma tek bir dosyayı geri getirmeyi gösterir. Tüm sistemi kurtarmak için sistem yedeği de gerekir.",
  ],
};
const actions = {
  attach: ["attach", "Yedek diskini bağla"],
  reconnect: ["attach", "Yedek diskini yeniden bağla"],
  detach: ["detach", "Diski güvenle ayır"],
  eject: ["detach", "Diski güvenle ayır"],
  news: ["news", "Örnek Arch haberini oku"],
  incident: ["incident", "Yanlış kaydı canlandır"],
  reboot: ["reboot", "Sanal bilgisayarı yeniden başlat"],
};
const driveIcon = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M3 12 6 4h12l3 8M3 12h18v7H3z"/><path d="M6 15.5h2m2 0h2"/></svg>`;
function hardware(s, n) {
  const drive = (name, label, detail) =>
    `<div>${driveIcon}<div><b>${name}</b><code>${escapeText(label)}</code><span>${escapeText(detail)}</span></div></div>`;
  if (n === 1 || n === 2)
    return `<div class="gdUnits">
    ${drive("Diskteki paket", s.installed || "Henüz sorgulanmadı", "linux")}
    ${drive("Çalışan çekirdek", s.after || (!s.pc.kernelUpgraded && s.before) || "Henüz sorgulanmadı", s.after ? "Yeni açılış" : s.pc.kernelUpgraded ? "Yeniden başladı" : "İlk açılış")}</div>`;
  return `<div class="gdUnits">
   ${drive("Ev klasörü", "~/" + s.path, s.damaged ? (s.rescued ? "İçerik doğrulandı" : s.restored ? "Kopyalandı" : "Hatalı kayıt") : "Asıl not")}
   ${drive("Harici disk", external, s.mounted ? (s.verified ? "Doğrulandı · Bağlı" : s.backup ? "Kopyalandı" : "Bağlı") : s.isolated ? "Güvenle ayrıldı" : "Bağlı değil")}</div>`;
}
const title = "Mezuniyet · Bakım ve kurtarma";
const realRecords = [
  {
    id: "kernel",
    title: "Çalışan çekirdekle kurulu paket aynı sürümde mi?",
    text: "Gerçek Arch canlı ortamı, QEMU sanal makinesi. uname -r sonucu 7.3.6-arch1-2. pacman -Q linux sonucu linux 7.3.6.arch1-2.",
    options: [
      [
        "Hayır, aradaki işaretler farklı.",
        "İlk üç sayı ile arch1 ve 2 bölümlerine bak. İki araç aynı sürümü farklı biçimde yazabilir.",
      ],
      [
        "Evet, sürüm numaraları eşleşiyor.",
        "Doğru. Çekirdek adında kısa çizgi, paket sürümünde nokta var. İki çıktı da 7.3.6 sürümünün aynı derlemesini gösteriyor.",
      ],
    ],
    note: "Bu görüntüdeki core ve extra uyarıları, canlı ortamdaki eksik depo listelerinden geliyor. Yerel paketin sürümü yine okunabiliyor. Güncelleme için -Sy komutunu tek başına kullanma.",
    correct: 1,
  },
  {
    id: "compare",
    title: "Dosya hangi noktada farklıydı?",
    text: "cmp iki dosyanın içeriğini karşılaştırır. Hemen ardından echo $? yazınca son komutun çıkış kodu görünür. Bu örnekte üç karşılaştırmanın sonuçları sırasıyla 0, 1 ve 0.",
    options: [
      [
        "İkinci karşılaştırmada",
        "Doğru. cmp farklı içerik bulduğunda 1 döndürdü. Kopya geri yüklenince sonuç tekrar 0 oldu.",
      ],
      [
        "Geri yüklemeden sonra",
        "Son satırlara bak. cmp sessizce bitti, echo $? çıktısı 0. Bu iki dosya aynı.",
      ],
    ],
    note: "Ekrandaki /tmp/Kopya aynı canlı ortamda bulunan geçici bir klasör. Bu örnek komutların davranışını gösteriyor. Kalıcı yedeği ayrı bir diskte sakla.",
    correct: 0,
  },
];
function evidence() {
  return `<details class="gdEvidence"><summary>Gerçek Arch ekranlarında iki soru</summary>
 <p>Arch Linux 2026.12.01 kurulum ortamını sanal makinede açtık. Bu görüntülerdeki sürümler simülasyondakilerden farklı olabilir. Cevaplar ilerlemeyi değiştirmez.</p>
 ${realRecords
   .map(
     (r, i) => `<section>
 <h2>${r.title}</h2><p>${r.text}</p>
 <div class="gdCapture" tabindex="0" role="region" aria-label="Terminal kaydı, yatay kaydırılabilir">
 <img loading="lazy" src="./maintenance-${r.id}.png" alt="${r.text}" width="1280" height="800"></div>
 <a href="./maintenance-${r.id}.png" target="_blank" rel="noopener">Kaydın tamamını aç</a>
 <div class="gdButtons">${r.options.map(([label], j) => btn("quiz-" + i + "-" + j, label)).join("")}</div>
 <div role="status"></div><p class="gdHint">${r.note}</p></section>`,
   )
   .join("")}</details>`;
}
function summary(s, mastery, won) {
  const done = mastery && won;
  return `<div class="finalIntro"><strong class="finalMode">${s.guided ? "Rehberli prova" : "Yardımsız prova"}</strong>
   <h1 tabindex="-1">${done ? "Mezuniyet tamamlandı" : s.guided ? "Prova tamamlandı" : "Bakım sınavını geçtin"}</h1>
   <p>Yedeği ayrı bir diskte doğruladın. Güncellemeden sonra çalışan çekirdek <b>${escapeText(s.before)}</b> sürümünden <b>${escapeText(s.after)}</b> sürümüne geçti.</p>
   <div class="gdRestored">${driveIcon}<div><strong>${escapeText("~/" + s.path)}</strong><br>${escapeText(s.original)}</div></div>
   <p>${won ? "✓" : "○"} Yardımsız bakım ve kurtarma<br>${mastery ? "✓" : "○"} İki farklı bilgisayarda ustalık sınavı</p>
   <p>${done ? "İki çalışmayı da bu tarayıcıda tamamladın. Sonraki adımda boş bir sanal makinede gerçek Arch’ı deneyebilirsin." : !won ? "Bu turda ipucu kullandın. Yardımsız denemede komutları kendin yaz." : "Kurulum sınavında masaüstünü ve dizüstünü yardımsız kurarak mezuniyeti tamamla."}</p>
   <div class="gdButtons">${btn("independent", won ? "Yeniden dene" : "Yardımsız dene", won ? "" : "finalPrimary")}${btn("final", done ? "Kurulum sınavı ve VirtualBox rehberi" : "Ustalık sınavını aç", won ? "finalPrimary" : "")}${btn("summary", "İlerleme özetim")}</div></div>`;
}
function view(s, mastery, won) {
  const key = step(s);
  const head = `<div class="finalHead">${btn("exit", "← Derse dön")}<strong>${title}</strong><span>${s.guided ? "Rehber açık" : "Yardımsız"}</span></div>`;
  if (finished(s)) return head + summary(s, mastery, won);
  const [n, label, task, explain, example] = steps[key];
  const action = actions[key];
  const cmd = example
    ?.replace("FILE", "~/" + s.path)
    .replace("BACKUP", external);
  const panel = s.guided
    ? `<div class="gdWhy"><b>Nasıl yaparım?</b><p>${explain}</p>
 ${cmd ? `<button type="button" data-gd="fill" data-line="${escapeText(cmd)}"><code>${escapeText(cmd)}</code><span>Satıra aktar →</span></button>` : ""}</div>`
    : `<p class="gdHint">Hazır çözümü açarsan bu tur alıştırma sayılır.</p>${btn("hint", "İpucu al ve alıştırmaya geç")}`;
  const prompt = s.pc.pending
    ? "[Y/n]"
    : "[ada@archlinux " + promptPath(s.pc) + "]$";
  return (
    head +
    `<ol class="gdSteps" aria-label="Aşamalar">${phases.map((name, i) => `<li ${i === n ? 'aria-current="step"' : ""}><b>${i < n ? "✓" : i + 1}</b>${name}</li>`).join("")}</ol>
 <div class="finalSplit">
  <div>
   <strong class="finalMode">${s.fromExam ? "Ustalık sınavındaki bilgisayar" : "Örnek bilgisayar"} · ${escapeText(s.pc.desktop)}</strong>
   <div aria-live="polite"><h1 tabindex="-1">${label}</h1><p>${task}</p></div>
   ${panel}
   ${action ? btn(action[0], action[1], "finalPrimary") : ""}
   ${key === "news" ? '<p><a target="_blank" rel="noopener" href="https://archlinux.org/news/">Gerçek Arch haberleri</a></p>' : ""}
   <div role="status">${escapeText(s.message)}</div>
  </div>
  <div>${hardware(s, n)}
   <div class="finalScreen">
    <div class="finalTitle">ada@archlinux<span>● Sanal terminal</span></div>
    <pre role="log" tabindex="0" aria-label="Terminal çıktısı">${s.log.map(([c, o]) => `<b>${escapeText(c)}</b>${o ? "\n" + escapeText(o) : ""}`).join("\n") || "Arch Linux · " + escapeText(s.pc.desktop) + "\n" + (s.guided ? "Örneği satıra aktar veya komutu yaz. Enter ile çalıştır." : "Komut adları için help yaz.")}</pre>
    <form><label for="gdCmd">${escapeText(prompt)}</label><input id="gdCmd" maxlength="140" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Sanal terminal komutu"><button type="submit">Enter ↵</button></form>
   </div>
  </div>
 </div>
 <div class="finalFoot"><span>Yalnızca sanal bilgisayar · Gerçek diske yazılmaz.</span>${btn(s.guided ? "independent" : "guided", s.guided ? "Yardımsız dene" : "Rehberle başla")}</div>`
  );
}
export function mountGraduation(
  root,
  { state, save, exit, complete, visit, mastery, machineLabel },
) {
  let s = (state.attempt ??= begin(true, machineLabel));
  function draw(focus = "heading") {
    root.innerHTML = `<section class="finalLab gdLab">${view(s, mastery, state.won)}${finished(s) || s.guided ? evidence() : ""}</section>`;
    const q = (selector) => root.querySelector(selector);
    const input = q("#gdCmd");
    const log = q("pre");
    if (log) log.scrollTop = log.scrollHeight;
    const action = q(".finalSplit .finalPrimary");
    const dest = focus === "terminal" ? action || input : q("h1");
    (dest || q("h1")).focus({ preventScroll: true });
    if (!input) return;
    q("form").onsubmit = (e) => {
      e.preventDefault();
      send("command", input.value);
    };
    input.onkeydown = (e) => {
      if (e.key === "ArrowUp" && !s.pc.pending) {
        e.preventDefault();
        input.value =
          s.log.findLast(([line]) => line.startsWith("$ "))?.[0]?.slice(2) ||
          "";
      }
      if (e.ctrlKey && e.key === "c" && s.pc.pending) {
        e.preventDefault();
        send("command", "n");
      }
    };
  }
  function send(key, value) {
    const prev = step(s);
    if (["independent", "guided"].includes(key)) {
      if (
        s.log.length &&
        !finished(s) &&
        !window.confirm(
          "Bu bakım turunun başına dönülsün mü? Tamamladığın dersler ve kurulumlar korunacak.",
        )
      )
        return;
      s = state.attempt = begin(key === "guided", machineLabel);
    } else act(s, key, value);
    if (finished(s)) {
      if (!s.guided) {
        state.won = true;
        complete("maintenance");
      } else state.trained = true;
    }
    save();
    draw(key === "command" ? "terminal" : "heading");
    if (prev !== step(s) || finished(s) || key === "hint") {
      const h = root.querySelector("h1");
      if (h.getBoundingClientRect().top < 0 || finished(s))
        h.scrollIntoView({ block: "center" });
    }
  }
  root.onclick = (e) => {
    const b = e.target.closest("[data-gd]");
    if (!b) return;
    const key = b.dataset.gd;
    if (key.startsWith("quiz-")) {
      const [, i, j] = key.split("-");
      const record = realRecords[i];
      const output = b.closest("section").querySelector('[role="status"]');
      output.textContent = record.options[j][1];
      output.classList.toggle("gdCorrect", Number(j) === record.correct);
      return;
    }
    if (key === "exit") return exit();
    if (key === "summary" || key === "final")
      return visit(key === "final" ? "capstone" : "transfer");
    if (key === "fill") {
      const field = root.querySelector("#gdCmd");
      field.value = b.dataset.line;
      field.focus();
      field.scrollIntoView({ block: "nearest" });
      return;
    }
    send(key);
  };
  draw();
  save();
}
