import { canWrite } from "./shell.mjs";
export {
  run,
  commands,
  canRead,
  canWrite,
  promptPath,
  writeEditor,
} from "./shell.mjs";

export const fresh = () => ({
  draft: "",
  editor: null,
  pager: null,
  modes: {},
  files: { "Belgeler/oku.txt": "Arch Linux bir Linux dağıtımıdır." },
  dirs: ["Belgeler"],
  read: false,
  restarted: false,
  layer: false,
  profile: false,
  cpu: "",
  gpu: "Bilmiyorum",
  ram: "Bilmiyorum",
  installed: false,
  booted: false,
  online: true,
  connected: false,
  desktop: "Plasma",
  chosen: false,
  cwd: "",
  pending: null,
  packages: ["base", "linux", "pacman"],
  updated: false,
  checked: false,
  located: false,
  seen: false,
  review: false,
  step: 0,
  history: [],
  practice: false,
});
export function save(s, v) {
  if (!v.trim() || !canWrite(s, "notum.txt")) return false;
  s.files["notum.txt"] = s.draft = v;
  return true;
}
export function boot(s) {
  const saved = s.files["notum.txt"] ?? "";
  if (saved && s.draft !== saved) s.restarted = true;
  s.draft = saved;
  s.editor = null;
  s.pager = null;
  if (s.updated) s.kernelUpgraded = true;
  s.pending = null;
  s.cwd = "";
}
export const lessons = [
  [
    "İlk bağlantını denetle",
    "Kurulum bitti. Şimdi yeni sistemdesin. Kablolu bağlantı hazırsa denetle. Wi-Fi seçtiysen önce örnek ağa yeniden bağlan.",
    "Ağ ayarlarını aç",
    "wifi",
    (s) => s.connected,
    "Ağ yöneticisi bağlantıyı kurdu. Şimdi paket deposundan yazılım alabilirsin.",
  ],
  [
    "Masaüstünü tanı",
    "Kurulumda seçtiğin ortam açıldı. Düzenleri karşılaştır ve istediğini uygula. Bu kolay geçiş eğitim simülasyonuna özgüdür.",
    "Düzenleri karşılaştır",
    "settings",
    (s) => s.chosen,
    "Panel ve uygulama menüsü yer değiştirse de dosyaların ve Linux çekirdeğin aynı kaldı.",
  ],
  [
    "İlk dosyanı kaydet",
    "Bilgisayar kapanınca notun kaybolur mu? Denemek için kısa bir not yaz ve kaydet.",
    "Not Defteri’ni aç",
    "note",
    (s) => !!s.files["notum.txt"],
    "Yazdığın metin önce geçici bellekte (RAM) tutulur. Kaydet dediğinde bir kopyası diske yazılır.",
  ],
  [
    "Kapatınca ne kalır?",
    "Notuna bir satır daha ekle, bu kez kaydetme. Sanal bilgisayarı yeniden başlat ve Dosyalar’dan notum.txt dosyasını aç.",
    "Notu düzenle",
    "note",
    (s) => s.read && s.restarted,
    "Diskte son kaydettiğin sürüm kaldı. Yeniden başlatınca geçici bellekteki son değişiklik kayboldu.",
  ],
  [
    "Arada kim var?",
    "Not Defteri dosyayı diske nasıl yazıyor? Sistemin katmanlarını incele ve donanımla konuşan temel parçayı bul.",
    "Katmanları incele",
    "layers",
    (s) => s.layer,
    "Linux bir çekirdektir. Arch Linux bu çekirdeği, sistem araçlarını ve paket yöneticisini birlikte sunan bir dağıtımdır.",
  ],
  [
    "Terminalde yolunu bul",
    "Artık ada hesabındasın. Satırın sonundaki $ işaretini bilgisayar yazar. pwd ile hangi klasörde olduğunu öğren. Evine dönmen gerekirse cd ~ yaz. ls ile içindekileri listele, cat notum.txt ile kaydettiğin notu oku.",
    "Terminali aç",
    "term",
    (s) => s.located && s.seen && s.files["notum.txt"] && s.printed,
    "/home/ada, ada kullanıcısının ev klasörüdür. ~ bu klasörün kısa yazımıdır. Terminal ve Dosyalar aynı diski gösterir.",
  ],
  [
    "Sistemi güncelle",
    "Arch, yeni paketleri çıktıkça sunar. Önce bakım kontrolünü yap. Ardından terminalde sudo pacman -Syu çalıştır ve işlem özetini onayla.",
    "Bakım kontrolü",
    "care",
    (s) => s.updated && s.review && s.reviewedUpdate !== false,
    "sudo yetki ister. pacman paketleri yönetir. -Syu depo listelerini yeniler ve sistemin tamamını yükseltir. Kısmi yükseltme desteklenmez.",
  ],
  [
    "Bir program kur",
    "Paket, bir programın kurulum dosyalarını içerir. tree, klasörlerini ağaç gibi gösterir. pacman -Ss tree ile ara. sudo pacman -S tree ile kur ve pacman -Q tree ile doğrula.",
    "Terminali aç",
    "term",
    (s) =>
      s.checked &&
      s.packages.includes("tree") &&
      s.searched &&
      s.searchedBeforeInstall !== false,
    "Arama depoyu, -Q ise kurulu paketleri sorgular. Terminalde tree yazarak klasör ağacını görebilirsin.",
  ],
  [
    "Şimdi sıra sende",
    "Terminalde Projeler adlı klasör oluştur. notum.txt dosyanı içine kopyala ve kopyayı terminalde oku.",
    "Pratiğe başla",
    "term",
    (s) => s.practice,
    "Klasör oluşturdun, dosyanı kopyaladın ve içeriğini doğruladın. Serbest çalışmada başka bir klasörle tekrar deneyebilirsin.",
  ],
].map(([name, task, action, app, done, why]) => ({
  name,
  task,
  action,
  app,
  done,
  why,
}));
