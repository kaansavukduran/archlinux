import { practices } from "./practices.mjs";
// This format deliberately carries no raw application state, credentials,
// file names, scores, user-entered strings, timestamps or device identifiers.
const format = "arch-atolyesi/1";
const titles = {
  ...Object.fromEntries(Object.entries(practices).map(([id,p])=>[id,p.title])),
  mastery: "Ustalık sınavı · Değişken donanım",
  maintenance: "Yardımsız güncelleme ve yedekten dönüş",
  signature: "ISO imzasını okuma",
  permission: "Dosya izinlerini doğrulama",
  tune: "İnce ayarlar",
  storage: "Şifreleme ve çift açılış",
  hardware: "Donanımı tanıma",
  installer: "Serbest kurulum provası",
  real: "Gerçek Arch ekranları",
  bootlab: "Açılış ve Wi-Fi sorunları",
  "daily-plasma": "Plasma günlük kullanımı",
  "daily-gnome": "GNOME günlük kullanımı",
  "daily-xfce": "Xfce günlük kullanımı",
  "daily-sources": "Yazılım kaynakları",
  "daily-pipe": "Komutları birleştirme",
  "daily-settings": "Kişisel ayarlar",
  "daily-session": "Oturum değiştirme",
  "clinic-wifi": "Kablosuz ağ",
  "clinic-route": "Ağ geçidi",
  "clinic-dns": "Alan adı çözümleme",
  "clinic-service": "Hizmetler",
  "clinic-disk": "Disk kullanımı",
  "clinic-backup": "Yedekten dönüş",
  "clinic-maintenance": "Güncelleme ve ayar dosyaları",
  "clinic-session": "Oturum onarımı",
  manual: "Elle kurulum",
  rescue: "Sistem kurtarma",
  "exam-laptop": "Dizüstü sınavı",
  "exam-desktop": "Masaüstü sınavı",
  "exam-master": "İki profilde bağımsız prova",
};
const labs = Object.keys(titles);
const desktop = Array.from({ length: 9 }, (_, i) => i + 1);
const currentLabels = [
  ...Array.from(
    { length: 128 },
    (_, i) => "Rehberli kurulum · Adım " + (i + 1),
  ),
  ...desktop.map((i) => "Masaüstü · Ders " + i),
  "Henüz başlamadı",
];
const limit = 8192;
export function progressSummary(s, lessons) {
  const setup = s.setup?.index;
  const current = s.setup
    ? Number.isInteger(setup) && setup >= 0 && setup < 128
      ? currentLabels[setup]
      : null
    : Number.isInteger(s.step) && s.step >= 0 && s.step < 9
      ? currentLabels[128 + s.step]
      : null;
  return {
    format,
    labs: labs.filter((key) => s.learned?.[key] === true),
    desktop: desktop.filter((i) => !!lessons[i - 1]?.done(s)),
    current: current || "Henüz başlamadı",
  };
}
const isList = (values, allowed) =>
  Array.isArray(values) &&
  values.length <= allowed.length &&
  values.every((v) => allowed.includes(v)) &&
  new Set(values).size === values.length;
function valid(data) {
  return (
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Object.keys(data).sort().join(",") === "current,desktop,format,labs" &&
    data.format === format &&
    isList(data.labs, labs) &&
    isList(data.desktop, desktop) &&
    currentLabels.includes(data.current)
  );
}
export function readSummary(text) {
  if (typeof text !== "string" || new TextEncoder().encode(text).length > limit)
    throw Error("Dosya sınırı 8 KB.");
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error("Dosya okunamadı. Atölyeden indirdiğin JSON dosyasını seç.");
  }
  if (!valid(data))
    throw Error(
      "Bu dosya geçerli bir Arch Atölyesi ilerleme özeti değil. Dosyayı tekrar indirip dene.",
    );
  return data;
}
export function mergeSummary(s, report) {
  if (!valid(report)) throw Error("Özet doğrulanamadı.");
  const prev = valid(s.transferred) ? s.transferred : null;
  const merge = (name, allowed) =>
    allowed.filter((v) => report[name].includes(v) || prev?.[name].includes(v));
  s.transferred = {
    format,
    labs: merge("labs", labs),
    desktop: merge("desktop", desktop),
    current: report.current,
  };
}
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function section(data, lessons, title) {
  const list = (items) =>
    items.length
      ? "<ul>" +
        items.map((x) => "<li>" + escape(x) + "</li>").join("") +
        "</ul>"
      : "<p>Tamamlanmış görev yok.</p>";
  return (
    "<section><h2>" +
    title +
    "</h2><p>" +
    escape(data.current) +
    "</p><h3>Uygulamalar · " +
    data.labs.length +
    "</h3>" +
    list(data.labs.map((key) => titles[key])) +
    "<h3>Masaüstü · " +
    data.desktop.length +
    " / 9</h3>" +
    list(data.desktop.map((i) => i + ". " + (lessons[i - 1]?.name || "Ders"))) +
    "</section>"
  );
}
export function mountTransfer(container, { s, save, exit, lessons }) {
  const local = progressSummary(s, lessons);
  const summary = JSON.stringify(local, null, 2);
  container.innerHTML =
    '<div class="transfer"><div class="tr-top"><button data-tr="back">← Dersler</button><b>Arch Atölyesi</b></div><div class="tr-paper"><h1 tabindex="-1">İlerleme özetim</h1><p>Başka bir cihazda hatırlamak istediğin dersleri yanında götür. Dosyada bu tarayıcıdaki tamamlanmış görevlerin adları ve kaldığın adım olur. Notlar, komutlar, kişisel bilgiler ve sınav puanları eklenmez.</p><div class="tr-buttons"><button data-tr="download">Özeti indir · JSON</button><button data-tr="print">Yazdır</button></div><p class="tr-label">Bu belge kişisel çalışma takibidir. İçe aktarılan özet not olarak görünür. Ödevleri tamamlamaz, puan vermez ve kaldığın ekranı değiştirmez.</p><div class="tr-grid">' +
    section(local, lessons, "Bu tarayıcıda") +
    '<div data-tr="imported"></div></div><div class="tr-import"><h2>Diğer cihazdaki özeti ekle</h2><label>İndirdiğin JSON dosyasını seç · En çok 8 KB<input type="file" accept=".json,application/json"></label><div data-tr="preview"></div><p role="status" aria-live="polite"></p></div></div></div>';
  const q = (sel) => container.querySelector(sel);
  const field = (name) => q('[data-tr="' + name + '"]');
  const status = q("[role=status]");
  const input = q("input[type=file]");
  function refresh() {
    const imported = field("imported");
    imported.innerHTML = valid(s.transferred)
      ? section(s.transferred, lessons, "Aktarılanlar · Kendi beyanım") +
        "<p>Aktarılan görevler birleştirilir. Yukarıdaki adım en son eklediğin dosyaya aittir.</p>"
      : "<p>Bu tarayıcıya henüz başka bir özet eklemedin.</p>";
  }
  refresh();
  q("h1").focus({ preventScroll: true });
  field("back").onclick = exit;
  field("print").onclick = () => window.print();
  field("download").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([summary], { type: "application/json" }),
    );
    link.download = "arch-atolyesi-ilerleme.json";
    container.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    status.textContent = "İndirme isteği tarayıcıya gönderildi.";
  };
  let ticket = 0;
  input.onchange = async () => {
    const file = input.files[0],
      load = ++ticket;
    const panel = field("preview");
    panel.replaceChildren();
    status.textContent = "";
    if (!file) return;
    input.value = "";
    if (file.size > limit) {
      status.textContent = "Bu dosya 8 KB sınırını aşıyor. Başka bir özet seç.";
      return;
    }
    let data;
    try {
      const text = await file.text();
      if (load !== ticket || !panel.isConnected) return;
      data = readSummary(text);
    } catch (e) {
      if (load === ticket)
        status.textContent =
          e instanceof DOMException
            ? "Dosya okunamadı. Yeniden seç."
            : e.message;
      return;
    }
    panel.innerHTML =
      section(data, lessons, "Eklenecek kişisel özet") +
      '<div class="tr-buttons"><button>Özeti birleştir</button><button>Vazgeç</button></div>';
    const [accept, cancel] = panel.querySelectorAll("button");
    accept.onclick = () => {
      mergeSummary(s, data);
      save();
      refresh();
      panel.replaceChildren();
      status.textContent =
        "Özet eklendi. Kendi derslerin ve sınav sonucun değişmedi.";
      input.focus();
    };
    cancel.onclick = () => {
      panel.replaceChildren();
      status.textContent = "Ekleme iptal edildi.";
      input.focus();
    };
    panel.scrollIntoView({ block: "nearest" });
  };
}
