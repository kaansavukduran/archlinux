// All machines are local fixtures. No shell, networking, user files or credentials.
export const clinicLessons = [
  [
    "wifi",
    "Kablosuz ağ kayboldu",
    "Dizüstü bilgisayarda kayıtlı bir Wi-Fi ağı var. İnterneti geri getir ve bağlantıyı sına.",
    "Kablosuz bağlantıyı açmak ile bir ağa katılmak ayrı işler. Burada kayıtlı ağın otomatik bağlantısı kapalıydı.",
    "NetworkManager",
  ],
  [
    "route",
    "Kablo takılı, internet yok",
    "Yerel ağdaki yazıcı çalışıyor ama dışarıya istek gitmiyor. Kayıtlı bağlantılardan uygun olanı kullan.",
    "Bilgisayar kendi ağındaki bir yazıcıya doğrudan ulaşabilir. Dışarıya giden paketleri genellikle modem olan varsayılan ağ geçidine gönderir.",
    "Network_configuration",
  ],
  [
    "dns",
    "Adres yazınca site açılmıyor",
    "Sorun internet yolunda mı, ad çözümlemede mi? Kablolu ev ağında önce sayısal adresi, sonra site adını dene.",
    "DNS bir site adının hangi sayısal adrese karşılık geldiğini bulur. Hatalı elle girilmiş sunucuyu kaldırdın ve bu ağdaki otomatik ayarı kullandın.",
    "Domain_name_resolution",
  ],
  [
    "service",
    "Ağ her açılışta gidiyor",
    "Ağ yöneticisi kurulu. Günlüğü incele, hizmeti şimdi ve sonraki açılışlarda çalışır duruma getir.",
    "start şimdi çalıştırır. enable açılış için ayarlar. İkisini birlikte yapmak için enable --now kullanılabilir. Bu makinede başka ağ yöneticisi yok.",
    "Systemd",
  ],
  [
    "disk",
    "Disk dolmak üzere",
    "Ev klasörü sistem diskinde. En büyük indirilen dosyayı bul. Yeterli alanı olan ayrı arşiv diskine taşı. Yeni boş alanı ölç.",
    "df bağlı dosya sistemlerindeki alanı gösterir. du klasörlerin ne kadar alan kullandığını ölçer. Aynı diskteki başka klasöre taşımak yer açmaz.",
    "File_systems",
  ],
  [
    "backup",
    "Kayıp notu geri getir",
    "Bir notu başka bir diske yedekle. Kopyayı sınadıktan sonra örnek kayıp olayını başlat. Dosyayı geri yükle ve içeriğini oku.",
    "Kopyaları bayt bayt karşılaştırdın, ardından geri yüklemeyi denedin. Gerçek dosyalarda ayrıca başka bir yerde saklanan, bağlantısı kesilmiş yedek bulundur.",
    "System_backup",
  ],
  [
    "maintenance",
    "Güncelleme ve .pacnew",
    "Örnek Arch duyurusunu incele. Bilgisayarı güncelle. Kişisel renk ayarını korurken yeni paket ayarını devreye al. Bu makinede yedek ve boş alan kontrolü yapıldı.",
    "Paket yöneticisi değiştirdiğin bir ayar dosyasını koruyabilir. Yeni örneği .pacnew adıyla bırakır. Farkı karşılaştırıp gereken satırları birleştir. Sistemini doğruladıktan sonra artık gerekmeyen kopyaları gözden geçir.",
    "Pacman/Pacnew_and_Pacsave",
  ],
  [
    "session",
    "Girişten sonra yine giriş ekranı",
    "Sanal bilgisayarda kullanıcı seçince masaüstü açılmıyor. Giriş kaydını incele. Kurulu oturumu seç ve açıldığını doğrula.",
    "Bu örnekte eski oturum seçimi kaldırılmış bir masaüstünü gösteriyordu. Benzer belirtiler sürücüden veya dolu diskten de gelebilir. Önce günlükteki hatayı oku.",
    "Display_manager",
  ],
].map(([id, title, goal, why, ref]) => ({
  id: "clinic-" + id,
  title,
  goal,
  why,
  ref,
}));
const lesson = (id) => clinicLessons.find((l) => l.id === id);
export function createCase(id, variant = 0, independent = false) {
  if (!lesson(id)) throw new Error("Bilinmeyen alıştırma");
  return {
    id,
    variant: variant % 2,
    independent,
    usedHelp: false,
    flags: {},
    history: [],
    hint: 0,
    passed: false,
  };
}
const cmd = (key, title, help, command, ...aliases) => ({
  key,
  title,
  help,
  command,
  aliases,
});
const control = (key, title, help, buttons) => ({ key, title, help, buttons });
function scene(c) {
  const f = c.flags,
    v = c.variant;
  const wired = v ? "enp4s0" : "enp3s0",
    wifi = v ? "wlan0" : "wlp2s0",
    net = v ? "Kutup" : "Atolye";
  const con = v ? "Daire" : "Ev",
    local = v ? "Cizim" : "Yazici",
    sub = v ? "192.168.2" : "192.168.1";
  const selected = v ? "plasma" : "gnome",
    missing = v ? "gnome" : "plasma";
  const archive = v ? "/mnt/kutu" : "/mnt/arsiv",
    movie = v ? "film.mkv" : "ders.mp4";
  const note = v ? "plan.txt" : "notum.txt",
    text = v ? "Cumartesi yürüyüş var." : "Fidanı salı günü sula.";
  const speed = v ? 4 : 5,
    pkg = v ? "ornek-cizim" : "ornek-ses";
  const live = "/etc/pacman.conf";
  const steps = [],
    read = new Map(),
    write = new Map(),
    actions = new Map();
  function observe(step, response, when = () => true) {
    steps.push(step);
    for (const name of [step.command, ...step.aliases]) {
      read.set(name, () => {
        if (when()) f[step.key] = true;
        return response();
      });
    }
  }
  function change(step, result) {
    steps.push(step);
    for (const name of [step.command, ...step.aliases]) {
      write.set(name, [step.key, result]);
    }
  }
  function interact(step, result) {
    steps.push(step);
    actions.set(step.key, result);
  }
  function probe() {
    const host = "archlinux.org";
    const inspect = () =>
      f.connected
        ? "3 packets transmitted, 3 received, 0% packet loss"
        : "ping: archlinux.org: Temporary failure in name resolution";
    observe(
      cmd(
        "verified",
        "Siteye ulaşabiliyor musun?",
        "ping üç kısa mesaj gönderir. Üç yanıt ve %0 kayıp bu denemede başarılı olduğumuzu gösterir. Bazı sunucular yanıt vermeyebilir.",
        "ping -c 3 " + host,
        "ping -c3 " + host,
      ),
      inspect,
      () => f.connected,
    );
  }
  function profiles(rows) {
    observe(
      cmd(
        "profiles",
        "Kayıtlı bağlantıların adlarını bul",
        "Bağlantı profili ağ ayarlarını saklar. NAME adı, DEVICE şu an kullanan parçayı gösterir. İki çizgi o profilin etkin olmadığını söyler.",
        "nmcli connection show",
        "nmcli con show",
        "nmcli c show",
      ),
      () => "NAME      TYPE       DEVICE\n" + rows(),
    );
  }
  function connect(profile, device, help) {
    change(
      cmd(
        "connected",
        "Kayıtlı profili etkinleştir",
        help,
        "nmcli connection up " + profile,
        "nmcli con up " + profile,
        "nmcli c up " + profile,
        "nmcli connection up id " + profile,
      ),
      () => "Connection successfully activated.\n" + device + " → " + profile,
    );
  }
  function space() {
    observe(
      cmd(
        "target",
        "Hedef diski ve boş alanı kontrol et",
        "/mnt altındaki bu klasör başka bir diske bağlı. Filesystem sütununda farklı bir disk ve Avail altında yeterli alan ara.",
        "df -h " + archive,
      ),
      () =>
        "Filesystem   Size Used Avail Use% Mounted on\n/dev/sdb1     64G  " +
        (f.moved ? "24G   40G  38%" : "16G   48G  25%") +
        " " +
        archive,
    );
  }
  switch (c.id) {
    case "clinic-wifi": {
      observe(
        cmd(
          "radio",
          "Kablosuz bağlantı açık mı?",
          "nmcli, NetworkManager ile konuşan araç. radio wifi ile kablosuz iletişim açık mı diye sorarsın. disabled kapalı, enabled açık demek.",
          "nmcli radio wifi",
        ),
        () => (f.enabled ? "enabled" : "disabled"),
      );
      change(
        cmd(
          "enabled",
          "Kablosuz iletişimi aç",
          "on ile kablosuz bağlantıyı aç. Bu ayar sadece radyoyu açar. Buradaki ağı daha önce kaydetmiştik.",
          "nmcli radio wifi on",
        ),
        () => "",
      );
      profiles(() => net + "       wifi       " + (f.connected ? wifi : "--"));
      connect(
        net,
        wifi,
        "up sözcüğünden sonra NAME altındaki ağ adını yaz. Kullanıcının bağlanma izni ve örnek ağın kayıtlı bilgileri var.",
      );
      probe();
      break;
    }
    case "clinic-route": {
      const routes = () =>
        (f.connected ? "default via " + sub + ".1 dev " + wired + "\n" : "") +
        sub +
        ".0/24 dev " +
        wired +
        " proto kernel scope link";
      observe(
        cmd(
          "route",
          "Dışarıya giden yol var mı?",
          "ip route, IPv4 trafiğinin gideceği yolları gösterir. Sadece yerel ağ satırı görürsen dışarıya giden default yolu eksik olabilir.",
          "ip route",
          "ip r",
          "ip route show",
        ),
        routes,
      );
      profiles(
        () =>
          local +
          "     ethernet   " +
          (f.connected ? "--" : wired) +
          "\n" +
          con +
          "        ethernet   " +
          (f.connected ? wired : "--"),
      );
      connect(
        con,
        wired,
        "Yazıcı profili yalnızca yerel ağ için. Diğer profil modemden otomatik adres ve yol alıyor. Onu etkinleştir. Bu provada bilgisayarın başındasın. Uzaktan bağlantıda profil değiştirmek erişimini kesebilir.",
      );
      observe(
        cmd(
          "gateway",
          "Yeni yolu doğrula",
          "default via satırının döndüğünü kontrol et. via sonrasındaki adres bu ağın çıkış kapısıdır.",
          "ip route",
          "ip r",
          "ip route show",
        ),
        () => {
          f.route = true;
          return routes();
        },
        () => f.connected,
      );
      probe();
      break;
    }
    case "clinic-dns": {
      observe(
        cmd(
          "ip",
          "Sayısal adrese ulaşmayı dene",
          "Bir sayısal adrese ulaşmak için site adını çevirmek gerekmez. received yanıt sayısıdır.",
          "ping -c 3 1.1.1.1",
          "ping -c3 1.1.1.1",
        ),
        () => "3 packets transmitted, 3 received, 0% packet loss",
      );
      const resolve = () =>
        f.connected ? "2a01:4f9:c010:9b6b::1 archlinux.org" : "";
      const lookup = "getent hosts archlinux.org";
      observe(
        cmd(
          "lookup",
          "Site adını sorgula",
          "getent hosts sistemin bu ada karşılık adres bulup bulamadığını gösterir. Bir satır bile dönmemesi, sayısal adrese erişebildiğimiz bu örnekte önemli bir ipucudur.",
          lookup,
        ),
        resolve,
      );
      observe(
        cmd(
          "dns",
          "Etkin bağlantı ve DNS kaydını bul",
          "GENERAL.CONNECTION etkin profilin adı. IP4.DNS satırı buradaki yanlış elle girilmiş örnek sunucuyu gösteriyor. Bu makinede modemin DNS ayarı çalışıyor.",
          "nmcli device show " + wired,
          "nmcli dev show " + wired,
          "nmcli device show",
          "nmcli dev show",
        ),
        () =>
          "GENERAL.DEVICE: " +
          wired +
          "\nGENERAL.CONNECTION: " +
          con +
          "\nIP4.DNS[1]: " +
          (f.connected ? sub + ".1" : "192.0.2.53"),
      );
      const suffix = con + ' ipv4.dns "" ipv4.ignore-auto-dns no';
      change(
        cmd(
          "auto",
          "Bu profilde otomatik DNS’e dön",
          "İlk ayar elle yazılan sunucuyu temizler. İkinci ayar ağdan gelen DNS bilgisini kabul eder. Bu örnek sadece otomatik IPv4 kullanan ev ağı için.",
          "nmcli connection modify " + suffix,
          "nmcli con mod " + suffix,
        ),
        () => "",
      );
      connect(
        con,
        wired,
        "Kayıtlı profil değişti. Yeni ayarları kullanmak için profili yeniden etkinleştir. Ağ kısa süre kesilebilir.",
      );
      observe(
        cmd(
          "verified",
          "Aynı adı yeniden sorgula",
          "Adın yanında bir adres çıkarsa sistem artık bu adı çözebiliyor. Buradaki değerler örnek.",
          lookup,
        ),
        () => {
          f.lookup = true;
          return resolve();
        },
        () => f.connected,
      );
      break;
    }
    case "clinic-service": {
      const unit = "NetworkManager",
        svc = "systemctl ";
      const running = () => (f.started ? "active" : "inactive"),
        enabled = () => (f.enabled ? "enabled" : "disabled");
      observe(
        cmd(
          "status",
          "Hizmetin durumunu oku",
          "Bir hizmet arka planda çalışan programdır. Active şu andaki durumu, Loaded içindeki disabled ise başlangıç ayarını bildirir. Uzun çıktıyı gerçek ekranda q ile kapatabilirsin.",
          svc + "status " + unit,
        ),
        () =>
          "● NetworkManager.service\n  Loaded: loaded (/usr/lib/systemd/system/NetworkManager.service; " +
          enabled() +
          ")\n  Active: " +
          running() +
          (f.started ? " (running)" : " (dead)"),
      );
      observe(
        cmd(
          "log",
          "Son açılıştaki kayıtlara bak",
          "journalctl sistemin olay defterini okur. -b bu açılışı, -u belirli hizmeti seçer. Stopped hizmetin durdurulduğunu gösterir. Bu kullanıcı kayıtları okuyabiliyor.",
          "journalctl -b -u " + unit,
          "journalctl -u " + unit + " -b",
        ),
        () =>
          (v ? "12:09" : "09:54") +
          " systemd[1]: Stopped Network Manager." +
          (f.started ? "\n systemd[1]: Started Network Manager." : ""),
      );
      change(
        cmd(
          "started",
          "Şimdi çalıştır",
          "sudo yönetici izni ister. start programı hemen çalıştırır. Burada sanal izin hazır. Gerçekte önce hangi ağ yöneticisinin kullanıldığını kontrol et.",
          "sudo systemctl start " + unit,
          "sudo systemctl enable --now " + unit,
          "sudo systemctl enable " + unit + " --now",
        ),
        (line) => {
          if (line.includes("--now")) {
            f.enabled = true;
            return "Created symlink …/NetworkManager.service.";
          }
          return "";
        },
      );
      observe(
        cmd(
          "active",
          "Şu an çalışıyor mu?",
          "is-active çıktısında active yazmalı.",
          "systemctl is-active " + unit,
        ),
        running,
        () => f.started,
      );
      observe(
        cmd(
          "startup",
          "Bir sonraki açılışta da çalışacak mı?",
          "is-enabled açılış ayarını gösterir. Çalışıyor olması bu ayarın açık olduğunu göstermez.",
          "systemctl is-enabled " + unit,
        ),
        enabled,
      );
      change(
        cmd(
          "enabled",
          "Açılışa ekle",
          "enable bu hizmeti başlangıca ekler. Bu kurulumda başka ağ yöneticisi etkin değil.",
          "sudo systemctl enable " + unit,
        ),
        () => "Created symlink …/NetworkManager.service.",
      );
      observe(
        cmd(
          "verified",
          "Açılış ayarını tekrar oku",
          "Artık enabled görmelisin. Bu değer başlangıca eklendiğini doğrular.",
          "systemctl is-enabled " + unit,
        ),
        () => {
          f.startup = true;
          return enabled();
        },
        () => f.enabled,
      );
      break;
    }
    case "clinic-disk": {
      const folder = "~/İndirilenler",
        file = folder + "/" + movie;
      const df = () =>
        "Filesystem       Size Used Avail Use% Mounted on\n/dev/nvme0n1p2    50G " +
        (f.moved ? " 41G    9G  82%" : " 49G    1G  98%") +
        " /";
      observe(
        cmd(
          "before",
          "Hangi disk dolu?",
          "/ bütün klasörlerin başladığı kök. df -h bu dosya sisteminin boyutlarını okunabilir birimlerle verir. Avail boş alanı gösterir.",
          "df -h /",
          "df -h",
        ),
        df,
      );
      observe(
        cmd(
          "home",
          "Ev klasöründe neler yer kaplıyor?",
          "~ senin ev klasörün. -d 1 sadece ilk düzeydeki klasörleri listeler. En büyük alt klasörü bul.",
          "du -h -d 1 ~",
          "du -h -d1 ~",
          "du -hd1 ~",
          "du -h --max-depth=1 ~",
        ),
        () =>
          "2.0G /home/ada/Belgeler\n" +
          (f.moved ? "1.0G" : "9.0G") +
          " /home/ada/İndirilenler\n" +
          (f.moved ? "3.0G" : "11G") +
          " /home/ada",
      );
      observe(
        cmd(
          "large",
          "En büyük dosyayı bul",
          "-a dosyaları da gösterir. Bu dizindeki 8 GB’lık deneme videosunu arıyoruz.",
          "du -ah " + folder,
          "du -ha " + folder,
        ),
        () =>
          (f.moved ? "" : "8.0G " + file + "\n") +
          "1.0G " +
          folder +
          "/muzik.zip\n" +
          (f.moved ? "1.0G" : "9.0G") +
          " " +
          folder,
      );
      space();
      change(
        cmd(
          "moved",
          "Yalnızca deneme videosunu taşı",
          "mv kaynaktan hedefe taşır. -i aynı isimde bir dosya varsa onay ister. Bu örnekte ayrı yedek var ve hedefte aynı ad yok.",
          "mv -i " + file + " " + archive + "/",
          "mv -i " + file + " " + archive,
        ),
        () => "",
      );
      observe(
        cmd(
          "verified",
          "Alanı yeniden ölç",
          "Öncesiyle kıyasla. Avail sütununda 1 GB yerine 9 GB bekliyoruz.",
          "df -h /",
          "df -h",
        ),
        () => {
          f.before = true;
          return df();
        },
        () => f.moved,
      );
      break;
    }
    case "clinic-backup": {
      const backup = archive + "/" + note;
      observe(
        cmd(
          "original",
          "Özgün notu oku",
          "cat dosyanın metnini gösterir. Bu örnekte notu ev klasöründe bıraktık.",
          "cat " + note,
        ),
        () =>
          f.lost && !f.restored
            ? "cat: " + note + ": No such file or directory"
            : text,
      );
      space();
      change(
        cmd(
          "copy",
          "Ayrı diske kopyala",
          "cp iki konumda da kopya bırakır. -i olası üzerine yazmadan önce sorar. Bu hedefte aynı adlı dosya yok.",
          "cp -i " + note + " " + archive + "/",
          "cp -i " + note + " " + backup,
        ),
        () => "",
      );
      observe(
        cmd(
          "equal",
          "Kopya aynı mı?",
          "cmp dosyaları bayt bayt karşılaştırır. Aynıysa sessizce biter. Burada hata olmadan tamamlandığını da göstereceğiz.",
          "cmp " + note + " " + backup,
          "cmp " + backup + " " + note,
        ),
        () =>
          !f.copy || (f.lost && !f.restored)
            ? "cmp: No such file or directory"
            : "",
        () => f.copy,
      );
      interact(
        control(
          "lost",
          "Kayıp anını canlandır",
          "Yalnızca bu alıştırmanın sanal ev klasöründeki not kaybolacak. Kopyan ayrı diskte kalacak.",
          [["loss", "Örnek kaybı başlat"]],
        ),
        () => "cat: " + note + ": No such file or directory",
      );
      change(
        cmd(
          "restored",
          "Kopyadan geri yükle",
          "Bu kez kaynak arşivdeki dosya. Nokta içinde bulunduğun klasörü gösterir.",
          "cp -i " + backup + " .",
          "cp -i " + backup + " " + note,
        ),
        () => "",
      );
      observe(
        cmd(
          "verified",
          "Geri yüklenen notu oku",
          "Başlangıçta gördüğün cümle yeniden okunabiliyor mu?",
          "cat " + note,
        ),
        () => {
          f.original = true;
          return f.lost && !f.restored
            ? "cat: " + note + ": No such file or directory"
            : text;
        },
        () => f.restored,
      );
      break;
    }
    case "clinic-maintenance": {
      interact(
        control(
          "news",
          "Güncellemeden önce Arch haberlerini aç",
          "Arch ekibi elle işlem isteyen değişiklikleri haberler sayfasında yayımlar. Güncellemenin senin kullandığın paketleri etkileyip etkilemediğini kontrol et.",
          [["news", "Örnek duyuruyu aç"]],
        ),
        () =>
          "Eğitim için kurgulanmış haber\n" +
          pkg +
          " requires manual intervention\n" +
          pkg +
          " kuruluysa güncellemeden önce yapılandırma geçişi gerekiyor. Kurulu değilse bu adımı atla.",
      );
      observe(
        cmd(
          "affected",
          "Bu paket sende kurulu mu?",
          "pacman -Q, kendi sisteminde kurulu paketleri sorgular. Burada not found, paketin kurulu olmadığını söylüyor. Gerçek bir duyuru seni ilgilendiriyorsa adımlarını anlamadan güncellemeye geçme.",
          "pacman -Q " + pkg,
        ),
        () => "error: package '" + pkg + "' was not found",
      );
      change(
        cmd(
          "pending",
          "Tüm sistemi birlikte güncelle",
          "sudo yönetici izni sağlar. pacman -Syu depo listesini yenileyip güncellemeleri birlikte sunar. Güncel olmayan sistemde yalnızca -Sy kullanıp tek paket kurma.",
          "sudo pacman -Syu",
        ),
        () =>
          ":: Synchronizing package databases...\n:: Starting full system upgrade...\nPackages (2) pacman  ca-certificates\n:: Proceed with installation? [Y/n]",
      );
      interact(
        control(
          "updated",
          "İşlem özetini incele",
          "Bu örnekte iki paket güncellenecek. Y kabul, n vazgeç demek. Vazgeçersen güncellemeyi yeniden başlatabilirsin.",
          [
            ["n", "Vazgeç (n)"],
            ["y", "Onayla (y)"],
          ],
        ),
        () =>
          "upgrading pacman\nwarning: /etc/pacman.conf installed as /etc/pacman.conf.pacnew\nupgrading ca-certificates",
      );
      observe(
        cmd(
          "diff",
          "Eski ve yeni ayarı karşılaştır",
          "diff -u iki dosyanın ayrılan satırlarını gösterir. Eksi işareti kullandığın dosyayı, artı işareti yeni örneği gösterir. # satırın yorum olduğunu belirtir. Color ayarın açık kalsın.",
          "diff -u " + live + " " + live + ".pacnew",
        ),
        () =>
          !f.updated
            ? "diff: /etc/pacman.conf.pacnew: No such file or directory"
            : "--- " +
              live +
              "\n+++ " +
              live +
              ".pacnew\n@@ -1,3 +1,3 @@\n [options]\n-Color\n+#Color" +
              (f.merge
                ? "\n ParallelDownloads = " + speed
                : "\n-ParallelDownloads = 2\n+ParallelDownloads = " + speed),
        () => f.updated,
      );
      change(
        cmd(
          "copy",
          "Asıl ayarı yedekle",
          "Ayarları düzenlemeden önce eski dosyayı ayrı adla sakla. Burada .atolye adlı bir kopya henüz yok.",
          "sudo cp -i " + live + " " + live + ".atolye",
        ),
        () => "",
      );
      interact(
        control(
          "merge",
          "Satırları birleştir",
          "Gerçekte pacdiff veya metin düzenleyicisi kullanabilirsin. Örnek düzenleyicide renk açık kalsın. Aynı anda indirilecek paket sayısını yeni dosyadan al.",
          [["merge", "Sanal ayarı kaydet"]],
        ),
        () => "[options]\nColor\nParallelDownloads = " + speed,
      );
      observe(
        cmd(
          "verified",
          "Pacman yeni değeri okuyabiliyor mu?",
          "pacman-conf etkin yapılandırmadan bir değeri okur. Yeni sayıyı kontrol et. Bu örnek yalnızca iki ayarı gösteriyor.",
          "pacman-conf ParallelDownloads",
        ),
        () => (f.merge ? String(speed) : "2"),
        () => f.merge,
      );
      break;
    }
    case "clinic-session": {
      interact(
        control(
          "tty",
          "Sanal metin oturumuna geç",
          "TTY bir metin ekranıdır. Grafik ekran sorunlu olsa bile komut çalıştırmana izin verebilir. Bu provada örnek oturum hazır. Gerçek bilgisayarda kısayol değişebilir.",
          [["tty", "TTY3’e geç · Ctrl + Alt + F3"]],
        ),
        () => "Arch Linux (tty3)\nada@arch",
      );
      observe(
        cmd(
          "log",
          "Giriş programının günlüğünü oku",
          "Bu bilgisayarda giriş programı SDDM. journalctl içindeki -b mevcut açılışı, -u hizmeti seçer. Failed satırında hangi dosyanın bulunamadığını ara.",
          "journalctl -b -u sddm",
          "journalctl -u sddm -b",
        ),
        () =>
          "sddm[412]: Authentication for user ada successful\nsddm[412]: Failed to find session " +
          missing +
          ".desktop",
        () => f.tty,
      );
      observe(
        cmd(
          "available",
          "Hangi oturumlar kurulu?",
          "Bu örnek Wayland kullanıyor. Kurulu masaüstü oturumlarını başlatan dosyaları listele. GNOME, gnome.desktop ile KDE Plasma, plasma.desktop ile başlar.",
          "ls /usr/share/wayland-sessions",
          "ls /usr/share/wayland-sessions/",
        ),
        () => selected + ".desktop",
        () => f.tty,
      );
      interact(
        control(
          "return",
          "Giriş ekranına geri dön",
          "Bu senaryoda grafik ekran TTY2 üzerinde. Sanal metin oturumunu kapatıp oraya dön. Kendi makinenin numarası farklı olabilir.",
          [["return", "Çıkış yap ve TTY2’ye dön"]],
        ),
        () => "SDDM • ada",
      );
      interact(
        control(
          "login",
          "Kurulu masaüstünü seç",
          "Ekrandaki oturum menüsünde dosyası bulunan ortamı seç. Gerçek parolanı yazma. Bu örnekte giriş otomatik.",
          [
            ["plasma", "Plasma (Wayland)"],
            ["gnome", "GNOME"],
          ],
        ),
        () => "Welcome, ada",
      );
      observe(
        cmd(
          "verified",
          "Açılan oturumu doğrula",
          "Masaüstündeki terminalde XDG_CURRENT_DESKTOP adlı değişkeni oku. Bu bilgi oturumun programlara kendini nasıl tanıttığını gösterir.",
          "echo $XDG_CURRENT_DESKTOP",
          'echo "$XDG_CURRENT_DESKTOP"',
        ),
        () => (f.login ? (v ? "KDE" : "GNOME") : ""),
        () => f.login,
      );
      break;
    }
  }
  // Additional read-only checks remain available without progressing a task.
  function inspect(names, answer) {
    for (const key of names) if (!read.has(key)) read.set(key, answer);
  }
  inspect(["pwd"], () => "/home/ada");
  inspect(["whoami"], () => "ada");
  if (["clinic-wifi", "clinic-route", "clinic-dns"].includes(c.id)) {
    const wireless = c.id === "clinic-wifi",
      offline = wireless && !f.connected;
    const name = wireless ? wifi : wired;
    const profile = wireless
      ? net
      : c.id === "clinic-route" && !f.connected
        ? local
        : con;
    const routed = !!f.connected || c.id === "clinic-dns";
    inspect(
      ["nmcli device status", "nmcli dev status", "nmcli d", "nmcli device"],
      () =>
        "DEVICE    TYPE       STATE         CONNECTION\n" +
        name +
        "    " +
        (wireless ? "wifi" : "ethernet") +
        "    " +
        (offline
          ? (f.enabled ? "disconnected" : "unavailable") + "  --"
          : "connected    " + profile),
    );
    inspect(
      ["nmcli connection show", "nmcli con show"],
      () =>
        "NAME      TYPE       DEVICE\n" +
        profile +
        "       ethernet    " +
        name,
    );
    inspect(["ip r", "ip route", "ip route show"], () =>
      offline
        ? ""
        : "default via " +
          sub +
          ".1 dev " +
          name +
          "\n" +
          sub +
          ".0/24 dev " +
          name +
          " proto kernel scope link",
    );
    inspect(
      ["ip -br addr", "ip -br a", "ip -br address"],
      () =>
        "lo      UNKNOWN     127.0.0.1/8 ::1/128\n" +
        name +
        (offline ? "    DOWN" : "    UP   " + sub + ".43/24"),
    );
    inspect(["ping -c 3 1.1.1.1", "ping -c3 1.1.1.1"], () =>
      routed
        ? "3 packets transmitted, 3 received, 0% packet loss"
        : "ping: connect: Network is unreachable",
    );
    inspect(["ping -c 3 archlinux.org", "ping -c3 archlinux.org"], () =>
      f.connected
        ? "3 packets transmitted, 3 received, 0% packet loss"
        : "ping: archlinux.org: Temporary failure in name resolution",
    );
  }
  if (c.id === "clinic-backup" || c.id === "clinic-disk") {
    const notes = c.id === "clinic-backup";
    inspect(["ls", "ls ~"], () =>
      notes ? (f.lost && !f.restored ? "" : note) : "Belgeler  İndirilenler",
    );
    inspect(["ls " + archive, "ls " + archive + "/"], () =>
      notes ? (f.copy ? note : "") : f.moved ? movie : "",
    );
  }
  if (c.id === "clinic-maintenance")
    inspect(
      ["cat /etc/pacman.conf"],
      () => "[options]\nColor\nParallelDownloads = " + (f.merge ? speed : 2),
    );
  const env = {
    "clinic-wifi": "Wi-Fi • " + wifi + " • kayıtlı ağ",
    "clinic-route": "Kablo • " + wired + " • ev ağı",
    "clinic-dns": "Kablo • " + wired + " • IPv4 ve otomatik adres",
    "clinic-service": "NetworkManager • tek ağ yöneticisi",
    "clinic-disk": "Arşiv diski • " + archive,
    "clinic-backup": "Not • " + note + "  /  Yedek • " + archive,
    "clinic-maintenance": "pacman.conf • Color açık • 2 paralel indirme",
    "clinic-session": f.login
      ? "Masaüstü terminali"
      : f.tty && !f.return
        ? "Metin oturumu • tty3"
        : "Giriş ekranı • SDDM",
  }[c.id];
  return {
    steps,
    env,
    read,
    write,
    actions,
    selected,
    speed,
    step: steps.find((s) => !f[s.key]),
  };
}
export function clinicStage(c) {
  const { steps, env, step } = scene(c);
  return {
    env,
    step,
    count: steps.filter((s) => c.flags[s.key]).length,
    total: steps.length,
  };
}
const normalize = (line) =>
  line
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.service(?= |$)/g, "")
    .replace(/ --no-pager$/, "")
    .replaceAll("/home/ada/", "~/");
export function actCase(
  c,
  { command = "", button = "", color = false, parallel = "" },
) {
  const { step, read, write, actions, selected, speed } = scene(c);
  if (!step) return "";
  let line = normalize(command),
    out = "",
    ok = true;
  const f = c.flags;
  if (step.buttons) {
    const chosen = step.buttons.find((b) => b[0] === button);
    if (!chosen) return "Bu adımda ekrandaki işlemlerden birini kullan.";
    line = chosen[1];
    if (step.key === "updated" && button === "n") {
      f.pending = false;
      ok = false;
      out =
        "Transaction cancelled.\nGüncellemeden vazgeçtin. Kurulu paketler değişmedi.";
    } else if (step.key === "login" && button !== selected) {
      ok = false;
      out =
        "Failed to find session.\nGiriş ekranına döndün. ls çıktısındaki dosya adına bak.";
    } else if (step.key === "merge" && (!color || Number(parallel) !== speed)) {
      return !color
        ? "#Color satırı rengi kapatır. Önceki Color satırını etkin bırak. Dosya değişmedi."
        : "Yeni dosyada + ile başlayan ParallelDownloads satırını kontrol et. Dosya değişmedi.";
    } else {
      f[step.key] = true;
      out = actions.get(step.key)();
    }
  } else if (read.has(line)) {
    out = read.get(line)();
  } else if (write.has(line)) {
    const [key, apply] = write.get(line);
    if (key !== step.key)
      return "Bu işlem makineyi değiştirir. Önce mevcut görevi tamamla. Henüz değişiklik yapılmadı.";
    out = apply(line);
    f[key] = true;
  } else {
    if (!line) return "Bir komut yaz. Örneği görmek için ipucunu açabilirsin.";
    if (/^sudo pacman -Sy(?: |$)/.test(line))
      return "Yalnızca paket listesini yenilemek burada yeterli olmaz. Kısmi güncellemeyi önlemek için tam yükseltmeyi seç.";
    if (line.startsWith("nmcli") && /\bup\b/.test(line))
      return "Profil adını NAME sütunundan al. Aygıtın adıyla bağlantının adı farklı olabilir.";
    if (/^(?:mv|cp|rm) /.test(line))
      return "Kaynak ve hedef yolunu kontrol et. Sanal dosyalar korunuyor. Üzerine yazmadan önce soran -i seçeneğini kullan.";
    if (/^(?:systemctl (start|enable)|pacman -S)/.test(line))
      return "Bu değişiklik için yönetici izni gerekiyor. Örnek komutta sudo kullanımına bak.";
    return "Bu prova komutu tanımadı. Gerçek terminalde farklı bir sonuç alabilirsin. Boşlukları, büyük harfleri ve örnek aygıt adını kontrol et.";
  }
  const silent = !out;
  if (silent)
    out = line.startsWith("getent ")
      ? "Adres bulunamadı. Bu komut satır döndürmedi."
      : "Hata olmadan tamamlandı. Terminale yazı çıkmadı.";
  const advanced = !!f[step.key];
  c.history = [
    ...c.history.slice(-11),
    { line, out, silent, control: !!step.buttons },
  ];
  if (advanced || !ok) c.hint = 0;
  c.passed = !scene(c).step;
  return !advanced && ok
    ? "Sonuç terminale yazıldı. Sıradaki kontrol henüz tamamlanmadı."
    : "";
}
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (act, str, cls = "") =>
  '<button type="button" data-lab="' +
  act +
  '" class="' +
  cls +
  '">' +
  esc(str) +
  "</button>";
function editor(c) {
  const { speed } = scene(c);
  return (
    '<fieldset><legend>pacman.conf · [options]</legend><label><input type="checkbox" name="color"> Color açık</label><label>ParallelDownloads <select name="speed"><option value="2">2</option><option value="' +
    speed +
    '">' +
    speed +
    "</option></select></label></fieldset>"
  );
}
export function mountClinic(container, { state, save, exit, complete }) {
  state.runs ??= {};
  state.passed ??= {};
  state.solo ??= {};
  const root = document.createElement("section");
  root.className = "clinic";
  root.setAttribute("aria-label", "Sorun çözme atölyesi");
  container.replaceChildren(root);
  let message = "",
    draft = "";
  const current = () => state.runs[state.active];
  function index() {
    const sum = clinicLessons.filter((l) => state.passed[l.id]).length;
    return (
      '<h1 tabindex="-1">Sorun çözme atölyesi</h1><p>Bir makine seç. Belirtiyi incele, bir değişiklik yap ve işe yaradığını kanıtla. Ardından farklı bir örneği yardımsız çözebilirsin. Her makine ayrı bir simülasyon. Derslerin ve gerçek dosyaların etkilenmez.</p><div class="cl-row"><strong>' +
      sum +
      " / " +
      clinicLessons.length +
      " tamamlandı</strong><span>İlerlemen bu tarayıcıda</span></div><ol>" +
      clinicLessons
        .map((l, i) => {
          const c = state.runs[l.id];
          const status =
            c && !c.passed
              ? "Sürdür"
              : state.passed[l.id]
                ? "Yeniden aç"
                : "Başla";
          const mark = state.solo[l.id]
            ? "✓ Yardımsız"
            : state.passed[l.id]
              ? "✓ Tamamlandı"
              : i < 2
                ? "Temel"
                : i < 6
                  ? "Uygulama"
                  : "İleri";
          return (
            "<li><div><small>" +
            mark +
            "</small><h2>" +
            esc(l.title) +
            "</h2><p>" +
            esc(l.goal) +
            '</p></div><button type="button" data-lab="' +
            l.id +
            '" aria-label="' +
            status +
            " • " +
            esc(l.title) +
            '">' +
            status +
            " →</button></li>"
          );
        })
        .join("") +
      "</ol>"
    );
  }
  function report(c) {
    const l = lesson(c.id);
    const { env, step, count, total } = clinicStage(c);
    const last = c.history.at(-1);
    const log = (item) =>
      '<div class="cl-log"><span>' +
      (item.control ? "" : "$ ") +
      esc(item.line) +
      '</span><pre class="' +
      (item.silent ? "cl-note" : "") +
      '">' +
      esc(item.out) +
      "</pre></div>";
    const prior =
      c.history.length > 1
        ? '<details class="cl-prior"><summary>Önceki işlemleri gör</summary>' +
          c.history.slice(0, -1).map(log).join("") +
          "</details>"
        : "";
    const help = step && (!c.independent || c.hint || step.buttons);
    const head =
      '<div class="cl-row"><small>' +
      esc(env) +
      "</small><b>" +
      count +
      " / " +
      total +
      '</b></div><progress aria-label="Tamamlanan işler" max="' +
      total +
      '" value="' +
      count +
      '"></progress><h1 tabindex="-1">' +
      esc(l.title) +
      "</h1><p>" +
      esc(l.goal) +
      "</p>";
    const task = !step
      ? '<div class="cl-success"><h2 tabindex="-1">✓ ' +
        (c.independent && !c.usedHelp
          ? "Yardımsız çözdün"
          : "Alıştırma tamamlandı") +
        "</h2><p>" +
        esc(l.why) +
        "</p></div>"
      : '<div class="cl-task"><h2 tabindex="-1">' +
        esc(step.title) +
        "</h2><p>" +
        (help
          ? esc(step.help)
          : "Bu kez nasıl yapacağına sen karar ver. Takılırsan ipucunu açabilirsin.") +
        "</p></div>";
    const tools = !step
      ? '<div class="cl-actions">' +
        btn("practice", "Farklı örnekle yardımsız dene", "cl-primary") +
        btn("list", "Diğer alıştırmalar") +
        "</div>"
      : step.buttons
        ? '<div class="cl-controls">' +
          (step.key === "merge" ? editor(c) : "") +
          '<div class="cl-actions">' +
          step.buttons
            .map(([k, t]) => btn("act-" + k, t, "cl-primary"))
            .join("") +
          "</div></div>"
        : '<div class="cl-actions">' +
          (c.independent && !c.hint
            ? btn("hint", "İpucu al")
            : c.hint < 2
              ? btn("example", "Örnek komutu göster")
              : btn("fill", step.command, "cl-command")) +
          (c.hint === 2
            ? "<small>Komuta dokununca aşağıdaki satıra yerleşir.</small>"
            : "") +
          '</div><form><label for="cl-command">Komut satırı</label><div><input type="text" aria-label="Komut satırı" id="cl-command" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="160" autocorrect="off" value="' +
          esc(draft) +
          '"><button class="cl-primary">Çalıştır ↵</button></div></form>';
    const extra =
      c.id === "clinic-maintenance"
        ? '<a href="https://archlinux.org/news/" target="_blank" rel="noopener noreferrer">Gerçek Arch haberleri</a>'
        : "";
    return (
      head +
      '<div class="cl-layout"><div class="cl-instructions">' +
      task +
      '</div><div class="cl-console"><div class="cl-terminal"><small>Sanal makine · örnek çıktı</small>' +
      prior +
      '<div role="status">' +
      (last
        ? log(last)
        : "<p>İlk işleminden sonra sonucu burada göreceksin.</p>") +
      "</div></div>" +
      tools +
      '<p role="alert" class="cl-error">' +
      esc(message) +
      '</p></div></div><div class="cl-row cl-bottom">' +
      (step
        ? btn("mode", c.independent ? "Adımları göster" : "Adımları gizle")
        : "") +
      '<a target="_blank" rel="noopener noreferrer" href="https://wiki.archlinux.org/title/' +
      esc(l.ref) +
      '">ArchWiki</a>' +
      extra +
      "</div>"
    );
  }
  function render(focus) {
    let l = lesson(state.active);
    if (l && !current()) state.runs[l.id] = createCase(l.id);
    root.innerHTML =
      '<div class="cl-sheet"><div class="cl-row cl-top">' +
      btn("exit", "← Derslere dön") +
      (l ? btn("list", "Tüm alıştırmalar") : "") +
      '</div><p class="cl-safe">Yalnızca prova. Komutlar örneklerle sınırlı. Parola veya kişisel veri yazma.</p>' +
      (l ? report(current()) : index()) +
      "</div>";
    if (focus) {
      const target = root.querySelector(focus) || root.querySelector("h1");
      target.focus({ preventScroll: true });
      if (focus === "h1") root.scrollIntoView({ block: "start" });
      else target.scrollIntoView({ block: "nearest" });
    }
  }
  function perform(payload) {
    const c = current(),
      was = c.passed,
      history = c.history;
    message = actCase(c, payload);
    if (history !== c.history) draft = "";
    let first = false;
    if (c.passed && !was) {
      first = !state.passed[c.id];
      state.passed[c.id] = true;
      if (c.independent && !c.usedHelp) state.solo[c.id] = true;
    }
    if (first) complete(c.id);
    save();
    if (message && history === c.history) {
      const error = root.querySelector(".cl-error");
      error.textContent = message;
      error.scrollIntoView({ block: "nearest" });
      return;
    }
    render("h2");
    if (message)
      root.querySelector(".cl-error").scrollIntoView({ block: "nearest" });
  }
  root.oninput = (e) => {
    if (e.target.id === "cl-command") draft = e.target.value;
  };
  root.onsubmit = (e) => {
    e.preventDefault();
    perform({ command: root.querySelector("#cl-command").value });
  };
  root.onclick = (e) => {
    const key = e.target.closest("[data-lab]")?.dataset.lab;
    if (!key) return;
    const c = current();
    message = "";
    if (key === "exit") {
      save();
      return exit();
    }
    if (key === "list" || lesson(key)) {
      state.active = key === "list" ? null : key;
      draft = "";
      render("h1");
      save();
      return;
    }
    if (key.startsWith("act-"))
      return perform({
        button: key.slice(4),
        color: root.querySelector('[name="color"]')?.checked,
        parallel: root.querySelector('[name="speed"]')?.value,
      });
    if (key === "practice") {
      state.runs[c.id] = createCase(c.id, c.variant + 1, true);
      draft = "";
    }
    if (key === "mode") {
      c.independent = !c.independent;
      c.hint = 0;
      c.usedHelp = true;
    }
    if (["example", "hint", "fill"].includes(key)) {
      c.usedHelp = true;
      c.hint = key === "hint" ? 1 : 2;
      if (key === "fill") draft = clinicStage(c).step.command;
    }
    save();
    render(
      {
        fill: "#cl-command",
        example: ".cl-command",
        hint: "h2",
        mode: "h2",
        practice: "h1",
      }[key],
    );
  };
  render();
  save();
}
