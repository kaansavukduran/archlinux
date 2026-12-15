// Bounded, offline training fixtures. The first two observations support the
// diagnosis. The first option in each list is valid. Rows are shuffled on screen.
const cases = [
  {
    title: "Ekran karanlık",
    ticket:
      "Masayı taşıdıktan sonra güç düğmesine bastın. Açılış logosunu bile görmedin. Bilgisayarın ışıkları yanıyor. Henüz komut yazabileceğin bir ekran yok.",
    host: "Masaüstü · Harici ekran",
    start: "No signal\nEntering power saving mode",
    clues: [
      [
        "Ekranın menüsünü aç",
        "Görüntü kaynağı",
        "Input Source\n● DisplayPort 1    No signal\n○ HDMI 1           Signal detected",
        "Dolu nokta seçili girişi gösteriyor. Sinyalin hangi girişte olduğunu da oku.",
      ],
      [
        "Bağlantıyı izle",
        "Görüntü kablosu",
        "Bilgisayar   HDMI OUT\nEkran        HDMI 1\nDisplayPort  Boş",
        "Kabloyu sökmeden hangi girişe gittiğine baktın.",
      ],
      [
        "Güç ışığını incele",
        "Monitör",
        "Güç açık · Beklemede",
        "Ekranın güç alması bilgisayardan görüntü geldiğini göstermez.",
      ],
    ],
    causes: [
      [
        "Ekran boş bir girişe bakıyor",
        "Kablo HDMI 1’e gidiyor. Ekran, sinyal algılamadığı DisplayPort’u seçmiş.",
      ],
      [
        "Linux giriş hizmeti başlamadı",
        "Giriş hizmeti açılış logosundan sonra çalışır. Daha önceki belirtileri de değerlendir.",
      ],
      [
        "Ekrana elektrik gelmiyor",
        "Ekranın kendi menüsü açılıyor. Görüntü kaynağını kontrol et.",
      ],
    ],
    fixes: [
      [
        "Input Source → HDMI 1",
        "Monitörde yalnızca görüntü kaynağını değiştireceksin. Bilgisayarın dosyalarına dokunulmayacak.",
      ],
      [
        "Sistemi yeniden kur",
        "Giriş seçimini değiştirerek sınayabileceğin bir sorun için dosyaları tehlikeye atma.",
      ],
      [
        "Güç düğmesine uzun bas",
        "Açık çalışmaları kaybedebilirsin. Önce ekranın girişini düzelt.",
      ],
    ],
    changed: "Input Source   HDMI 1\nSignal         1920 × 1080 · 60 Hz",
    verify: [
      "Ekran menüsünü kapat ve görüntüye bak",
      "Arch Linux · Oturum aç\nKullanıcı    ada",
    ],
    result: [
      "Bu girişte bilgisayarın görüntüsü var",
      "Oturum açma ekranını gördün. Bu deneme görüntünün geri geldiğini gösterir.",
    ],
    falseResult: [
      "Ekran kartı sürücüsü güncellendi",
      "Sürücüye dokunmadın. Yalnızca ekranın dinlediği kaynağı değiştirdin.",
    ],
    ref: "General_troubleshooting",
  },
  {
    title: "Adres yazınca sayfa açılmıyor",
    ticket:
      "Ev bağlantısında yazıcı çalışıyor. Tarayıcı siteleri bulamıyor. DNS, alan adını sayısal ağ adresine çevirir. Önce bağlantının hangi kısmının çalıştığını belirle.",
    host: "Dizüstü · NetworkManager",
    start:
      "$ ping -c 3 archlinux.org\nping: archlinux.org: Temporary failure in name resolution",
    clues: [
      [
        "ping -c 3 1.1.1.1",
        "Sayısal hedefe erişim",
        "3 packets transmitted, 3 received\n0% packet loss",
        "Ad çözmeden dışarıya ulaşabiliyorsun. Tek bir hedefe verilen yanıt bütün sitelerin açık olduğunu göstermez.",
      ],
      [
        "nmcli -f ipv4.dns,ipv4.ignore-auto-dns connection show Ev",
        "Bağlantının DNS ayarı",
        "ipv4.dns               192.0.2.8\nipv4.ignore-auto-dns   yes\n\nAğ notu · Eski DNS sunucusu kaldırıldı. Modem çalışan DNS sunuyor.",
        "yes, otomatik gelen DNS adreslerinin yok sayıldığını gösteriyor.",
      ],
      [
        "ip link show enp3s0",
        "Kablo ve bağlantı",
        "2: enp3s0: <UP,LOWER_UP> state UP",
        "Ağ kartı bağlantı algılıyor. Bu bilgi DNS’in çalıştığını göstermez.",
      ],
    ],
    causes: [
      [
        "Profil artık bulunmayan DNS sunucusunu kullanıyor",
        "Adla erişim başarısızken sayıyla erişim çalışıyor. Ev profili modemin sunduğu adresi yok sayıyor.",
      ],
      [
        "Ağ kablosu çıkarılmış",
        "Sayısal hedef yanıt verdi. Önce isimleri çözme aşamasını incele.",
      ],
      [
        "Sadece tarayıcı arızalı",
        "Komut satırındaki ping de alan adını çözemiyor.",
      ],
    ],
    fixes: [
      [
        "Ev profiline otomatik DNS’i geri getir",
        'Yerel bilgisayardasın. Ayarların kopyası alındı. Ağı yeniden bağlarken bağlantı kesilebilir.\nsudo nmcli connection modify Ev ipv4.dns "" ipv4.ignore-auto-dns no\nsudo nmcli connection up Ev',
      ],
      [
        "Bütün bağlantı profillerini sil",
        "Tek profildeki DNS ayarını düzeltmek yeterli. Diğer ağları ve kayıtlı tercihleri koru.",
      ],
      [
        "Tarayıcı geçmişini temizle",
        "Aynı ad çözümleme hatası terminalde de var. Geçmişi silmek gereksiz.",
      ],
    ],
    changed: "Connection successfully activated\nipv4.ignore-auto-dns   no",
    verify: [
      "getent ahostsv4 archlinux.org",
      "95.217.163.246   STREAM archlinux.org\n95.217.163.246   DGRAM\n\nÖrnek adres gerçekte değişebilir.",
    ],
    result: [
      "Alan adı artık bir IPv4 adresine çevriliyor",
      "getent, sistemin ad çözümleme sonucunu gösterdi. Tarayıcıda siteyi açmak ayrıca sınanabilir.",
    ],
    falseResult: [
      "İnternetteki bütün siteler açılıyor",
      "Tek bir adı sorguladın. Başka sitelere erişimi henüz denemedin.",
    ],
    ref: "Domain_name_resolution",
  },
  {
    title: "Güncelleme başlamıyor",
    ticket:
      "İkinci terminalde tam güncelleme başlattın. Paket yöneticisi hemen durdu. Aynı anda yalnızca bir işlem paket kayıtlarını değiştirebilir.",
    host: "Masaüstü · Terminal 2",
    start:
      "$ sudo pacman -Syu\nerror: failed to init transaction (unable to lock database)\nerror: could not lock database: File exists",
    clues: [
      [
        "ps -C pacman -o pid,tty,args",
        "Çalışan paket işlemleri",
        "PID    TT       COMMAND\n2164   pts/1    pacman -Syu",
        "PID işlem numarası, TT bağlı terminaldir. İkinci bir çalışan paket yöneticisi var mı?",
      ],
      [
        "Terminal 1’i aç",
        "Bekleyen işlem",
        "$ sudo pacman -Syu\nPackages (1) tree-2.2.1-1\n:: Proceed with installation? [Y/n]\n\nSürüm notları, boş alan ve yedek kontrol edildi.",
        "İlk pencerede bir işlem kullanıcı onayı beklerken kilidi tutabilir.",
      ],
      [
        "df -h /",
        "Kök bölümdeki alan",
        "Filesystem    Size  Used  Avail\n/dev/sda2      64G   16G    48G",
        "Alan var. İlk hatada disk kapasitesinden söz edilmedi.",
      ],
    ],
    causes: [
      [
        "İlk terminalde bir paket işlemi hâlâ açık",
        "Çalışan pacman işleminin numarasını ve beklediği onayı buldun.",
      ],
      [
        "Kilidi tutan işlem kalmamış",
        "İşlem listesinde pacman var. Kilit dosyasına dokunma.",
      ],
      [
        "Sistem diski dolmuş",
        "Kilit mesajı, dolu disk mesajından farklıdır. Çalışan işlemleri incele.",
      ],
    ],
    fixes: [
      [
        "İlk penceredeki listeyi inceleyip y ile onayla",
        "Bu örnekte bir paket yükseltmesi bekleniyor. İkinci terminalde işlem başlatmadan ilkini tamamlayacaksın. Gerçekte liste beklediğinden farklıysa n ile vazgeç.",
      ],
      [
        "Kilit dosyasını hemen sil",
        "Aktif işlem varken kilidi silmek paket kayıtlarını bozabilir. İlk terminaldeki işi kontrol et.",
      ],
      [
        "Gücü kes ve tekrar aç",
        "Paket yazılırken gücü kesmek sistemine zarar verebilir. İlk işlem yanıt bekliyor.",
      ],
    ],
    changed:
      ":: Proceed with installation? [Y/n] y\n(1/1) upgrading tree\n:: Running post-transaction hooks...\n$",
    verify: [
      "pacman -Q tree && test ! -e /var/lib/pacman/db.lck && echo OK",
      "tree 2.2.1-1\nOK",
    ],
    result: [
      "Beklenen sürüm kurulu ve paket kilidi kalktı",
      "pacman -Q kurulu sürümü okudu. İkinci kontrol, kilit dosyası kalmayınca OK yazdı.",
    ],
    falseResult: [
      "İlk paket işlemi şimdi de onay bekliyor",
      "İşlem sona erdi. OK yazısı ve kurulu sürüm bunu destekliyor.",
    ],
    related: ["kurtarma", "Güncelleme ve sistem onarımı"],
    ref: "Pacman#%22Failed_to_init_transaction_(unable_to_lock_database)%22_error",
  },
  {
    title: "Paket dosyaları yazılamadı",
    ticket:
      "Klasörleri ağaç gibi gösteren tree programını önce elle kopyalamıştın. Şimdi resmî paketini kurmaya çalışıyorsun. Bilgisayarın içinde aynı adlı başka bir dosya olabilir.",
    host: "Dizüstü · Pacman",
    start:
      "$ sudo pacman -Syu tree\nerror: failed to commit transaction (conflicting files)\ntree: /usr/bin/tree exists in filesystem\nErrors occurred, no packages were upgraded.",
    clues: [
      [
        "pacman -Qo /usr/bin/tree",
        "Dosyanın sahibi",
        "error: No package owns /usr/bin/tree",
        "-Qo dosyayı yöneten paketi sorar. Burada pacman hiçbir sahip bulamadı.",
      ],
      [
        "sha256sum /usr/bin/tree /mnt/yedek/tree.local",
        "Eski kopyayla karşılaştır",
        "b81a…03d9  /usr/bin/tree\nb81a…03d9  /mnt/yedek/tree.local\n\nTam özetler eşit · Ekranda kısaltıldı.",
        "Ayrı diskteki doğrulanmış eski kopya aynı içeriğe sahip. Gerçekte özetin tümünü karşılaştır.",
      ],
      [
        "pacman -Q tree",
        "Paket kaydı",
        "error: package 'tree' was not found",
        "Paketin kurulu görünmemesi aynı yolda bir dosya olamayacağı anlamına gelmez.",
      ],
    ],
    causes: [
      [
        "Elle konan dosya paketin açılacağı yolu kapatıyor",
        "Dosyanın bir paket sahibi yok. İçeriği eski elle kurulan kopyayla aynı.",
      ],
      [
        "İki kurulu paket dosyayı birlikte yönetiyor",
        "-Qo bu yolun sahibi olan bir paket bulamadı.",
      ],
      [
        "Paket başarıyla kuruldu",
        "no packages were upgraded, işlemin tamamlanamadığını gösteriyor.",
      ],
    ],
    fixes: [
      [
        "Eski dosyayı koru ve tam güncellemeyle kur",
        "Bu makinede /root/tree.local boşta. Önce mevcut dosyayı oraya taşı ve başarılı olduğunu kontrol et. Duyuru ve yedekler gözden geçirildi. Paket listesini kontrol ettikten sonra kuruluma geç.\nsudo mv -n /usr/bin/tree /root/tree.local\nsudo pacman -Syu tree",
      ],
      [
        "Bütün çakışmaları zorla ez",
        "Genel bir üzerine yazma işlemi başka dosyaları da bozabilir. Doğruladığın tek yola odaklan.",
      ],
      [
        "Paket veritabanını sil",
        "Kayıtlar dosyanın neden sahipsiz olduğunu bulmana yardımcı oldu. Kayıtları silmek sorunu çözmez.",
      ],
    ],
    changed: "Eski dosya /root/tree.local altında\n(1/1) installing tree",
    verify: [
      "pacman -Qo /usr/bin/tree",
      "/usr/bin/tree is owned by tree 2.2.1-1",
    ],
    result: [
      "Bu yolu artık tree paketi yönetiyor",
      "Sahiplik sorgusu paketi gösterdi. Elindeki eski kopya ayrı tutuluyor.",
    ],
    falseResult: [
      "Bu dosyanın hâlâ hiçbir paket sahibi yok",
      "is owned by ifadesinden sonra paketin adı ve sürümü geliyor.",
    ],
    ref: "Pacman#%22Failed_to_commit_transaction_(conflicting_files)%22_error",
  },
  {
    title: "Not kaydedilmiyor",
    ticket:
      "Bir belgeye tek satır ekledin ama düzenleyici kaydedemedi. Pencereyi kapatmadan sorunun kaynağını bul. Dosyanı koruyarak biraz alan açman gerekebilir.",
    host: "Masaüstü · Metin Düzenleyici",
    start: "/home/ada/not.txt\nNo space left on device",
    clues: [
      [
        "df -h / /home /var/cache/pacman/pkg",
        "Bağlı bölümlerdeki alan",
        "Filesystem   Size  Used  Avail  Use%  Mounted on\n/dev/sda2     60G   60G     0B  100%  /\n/dev/sda2     60G   60G     0B  100%  /\n/dev/sda2     60G   60G     0B  100%  /",
        "Ev klasörü ve paket önbelleği aynı dolu bölümde. df bölümlerin boş alanını gösterir.",
      ],
      [
        "paccache -d",
        "Eski paketlerin önizlemesi",
        "==> finished dry run: 382 candidates (disk space saved: 6 GiB)\n\nBu makinede pacman-contrib kurulu.",
        "-d yalnızca nelerin temizlenebileceğini hesaplar. Bu komut henüz yer açmadı.",
      ],
      [
        "df -i /",
        "Dosya kayıt kapasitesi",
        "Inodes    IUsed   IFree    IUse%\n3900000   200000  3700000   6%",
        "Dosya sayısını tutan kayıtların çoğu boş. Verinin kapladığı alanı ayrıca kontrol et.",
      ],
    ],
    causes: [
      [
        "Ortak bölümde veri yazacak boş alan kalmamış",
        "Ev klasörü ve temizlenebilir paket arşivleri aynı dosya sisteminde.",
      ],
      [
        "Dosya oluşturma kayıtları tükenmiş",
        "df -i kullanılmamış milyonlarca kayıt gösteriyor.",
      ],
      [
        "Paket temizliği önizlemede tamamlandı",
        "Önizleme 6 GiB kazanç hesapladı ama dosyaları değiştirmedi.",
      ],
    ],
    fixes: [
      [
        "sudo paccache -r",
        "Önizlemedeki eski paket arşivleri kaldırılacak. Varsayılan olarak her paketin son üç kopyası tutulur. Daha eski sürümlere dönüş zorlaşır. Bu makinede gereken sürümlerin ayrı yedeği doğrulandı.",
      ],
      [
        "Ev klasörünü boşalt",
        "Belgelerini kaybedebilirsin. Paket arşivlerini daha önce inceledin.",
      ],
      [
        "Aynı bölümde farklı klasöre taşı",
        "Aynı dosya sistemindeki taşıma bu makinede alan açmaz.",
      ],
    ],
    changed: "==> finished: 382 packages removed (disk space saved: 6 GiB)",
    verify: [
      "df -h / çalıştır ve notu yeniden kaydet",
      "/dev/sda2  60G  54G  6G  90%  /\nnot.txt · Kaydedildi",
    ],
    result: [
      "6 GiB açıldı ve belge kaydedilebildi",
      "Önceki durumda 0 B boştu. Güncel ölçüm ve kaydetme denemesi sonucun iki ayrı kanıtı.",
    ],
    falseResult: [
      "Kurulu programlar kaldırıldı",
      "Önbellekteki eski kurulum arşivlerini temizledin. Kurulu programlar yerinde.",
    ],
    ref: "Pacman#Cleaning_the_package_cache",
  },
  {
    title: "Giriş ekranı yazıyla açıldı",
    ticket:
      "Bu makinede GNOME kurulu. Bilgisayar artık grafik giriş penceresi yerine tty1 metin ekranıyla başlıyor. ada hesabıyla örnek giriş yaptın. GDM bu makinenin tek grafik giriş yöneticisi.",
    host: "Dizüstü · tty1",
    start: "Arch Linux (tty1)\narch login: ada\n[ada@arch ~]$",
    clues: [
      [
        "systemctl get-default",
        "Açılış hedefi",
        "graphical.target",
        "Sistem grafik ortama ulaşmayı hedefliyor. Giriş yöneticisinin durumunu da kontrol et.",
      ],
      [
        "systemctl status gdm.service",
        "Grafik giriş hizmeti",
        "○ gdm.service - GNOME Display Manager\n  Loaded: loaded (disabled)\n  Active: inactive (dead)",
        "loaded hizmetin bulunduğunu, disabled açılışa eklenmediğini, inactive şu an çalışmadığını gösterir.",
      ],
      [
        "df -h /",
        "Kök bölümdeki alan",
        "/dev/nvme0n1p2  120G  39G  81G  33%  /",
        "Diskte boş alan bulunuyor.",
      ],
    ],
    causes: [
      [
        "GDM kurulu fakat açılışta etkin değil",
        "Grafik hedef doğru. GDM devre dışı ve çalışmıyor.",
      ],
      [
        "Sistem metin hedefiyle açılacak şekilde ayarlanmış",
        "Varsayılan hedef graphical.target. Bu grafik oturumunu hedefler.",
      ],
      [
        "GDM dosyaları bulunamadı",
        "loaded ifadesi hizmet tanımının mevcut olduğunu gösteriyor.",
      ],
    ],
    fixes: [
      [
        "sudo systemctl enable --now gdm.service",
        "Bu denemede başka giriş yöneticisi yok. enable sonraki açılışlara ekler. --now aynı zamanda hizmeti şimdi başlatır. Görüntü grafik girişe geçebilir.",
      ],
      [
        "sudo systemctl start gdm.service",
        "Şimdi başlar fakat sonraki açılışa eklenmez. İkisini de sınamak istiyorsun.",
      ],
      [
        "Bütün masaüstünü kaldır",
        "Hizmeti yeniden etkinleştirmeden masaüstünü kaldırmak çalışan parçaları da kaybettirir.",
      ],
    ],
    changed:
      "Created symlink /etc/systemd/system/display-manager.service → /usr/lib/systemd/system/gdm.service",
    verify: [
      "Yeniden aç ve systemctl status gdm.service ile bak",
      "Grafik giriş ekranı açıldı\n● gdm.service\n  Loaded: loaded (enabled)\n  Active: active (running)",
    ],
    result: [
      "GDM yeniden başlattıktan sonra da çalışıyor",
      "Yeni açılışta hem enabled hem active gördün.",
    ],
    falseResult: [
      "GDM yalnızca bu açılış için çalışıyor",
      "enabled ve yeni açılışta active bilgileri birlikte kalıcı etkinliği gösterir.",
    ],
    ref: "GDM",
  },
  {
    title: "Açılışta seçim yapamıyorum",
    ticket:
      "Bu örnekte Windows ve Arch aynı diskte. Bilgisayar beklemeden Windows’u açıyor. Açılırken boşluk tuşunu basılı tutunca systemd-boot menüsünden Arch’ı bir kez seçebildin. Arch’ı varsayılan yap ve iki sistemi seçebilmek için beş saniye bırak.",
    host: "Çift açılış · Arch oturumu",
    start: "systemd-boot → Arch Linux\n[ada@arch ~]$",
    clues: [
      [
        "bootctl list",
        "Tanımlı sistemler",
        "title: Arch Linux (selected)\n   id: arch.conf\ntitle: Windows Boot Manager (default)\n   id: auto-windows",
        "selected bu kez seçtiğin girişi, default kendiliğinden açılacak girişi gösterir.",
      ],
      [
        "cat /boot/loader/loader.conf",
        "Menü ayar dosyası",
        "default auto-windows\ntimeout 0",
        "Bu örnekte ayar dosyasını geçersiz kılan bir UEFI tercihi yok. timeout 0 menüyü beklemeden başlatır.",
      ],
      [
        "findmnt /boot",
        "Açılış bölümü",
        "TARGET  SOURCE          FSTYPE\n/boot   /dev/nvme0n1p1  vfat",
        "EFI bölümü beklenen yerde bağlı. Bu bilgi tek başına varsayılan sistemi göstermez.",
      ],
    ],
    causes: [
      [
        "Windows varsayılan ve bekleme süresi sıfır",
        "İki giriş de var. Varsayılan ve süre seçimin önüne geçiyor.",
      ],
      [
        "Arch diskte hiç bulunmuyor",
        "Arch oturumundasın ve arch.conf girişini okuyabiliyorsun.",
      ],
      ["Windows kaydı eksik", "auto-windows listede görünüyor."],
    ],
    fixes: [
      [
        "Arch girişini seç ve 5 saniye bekleme tanımla",
        "Bu denemede yedekler ve kurtarma erişimi doğrulandı. systemd-boot için UEFI tercihlerini ayarlayacaksın. Bu değerler loader.conf dosyasından önceliklidir. Giriş adını listeden aldın.\nsudo bootctl set-default arch.conf\nsudo bootctl set-timeout 5",
      ],
      [
        "Windows’un açılış dosyalarını kaldır",
        "İkinci sistemi kaybetme riski var. İki giriş de kalmalı.",
      ],
      [
        "sudo bootctl set-oneshot arch.conf",
        "Yalnızca bir sonraki açılışı değiştirir ve süre tanımlamaz.",
      ],
    ],
    changed: "Default Boot Loader Entry   arch.conf\nTimeout    5 s",
    verify: [
      "Sanal bilgisayarı yeniden başlat ve bekle",
      "systemd-boot\n  › Arch Linux\n    Windows Boot Manager\nBoot in 5 s…\n\nArch Linux · login",
    ],
    result: [
      "Menü iki girişi de gösterdi, bekleyince Arch başladı",
      "Windows satırı korundu. Windows’un kendisini açmayı henüz sınamadın.",
    ],
    falseResult: [
      "Windows da kesinlikle sorunsuz çalışıyor",
      "Listede bir giriş görmek, o sistemi başlatmayı kanıtlamaz.",
    ],
    ref: "Systemd-boot",
    related: ["cift-acilis", "Windows ile çift açılış"],
  },
  {
    title: "Ekran kartı aracı hata veriyor",
    ticket:
      "RTX 4060 bulunan bilgisayarda tam güncelleme başarıyla bitti. Bilgisayarı yeniden başlatmadın. NVML, uygulamaların NVIDIA sürücüsünden bilgi aldığı yazılım parçasıdır.",
    host: "Masaüstü · NVIDIA",
    start:
      "$ nvidia-smi\nFailed to initialize NVML: Driver/library version mismatch\nNVML library version: 620.85.02",
    clues: [
      [
        "cat /proc/driver/nvidia/version",
        "Bellekte çalışan sürücü",
        "NVRM version: NVIDIA UNIX Open Kernel Module  620.72.01",
        "/proc içindeki kayıt şu an çalışan parçayı gösterir. İlk hatadaki sürümle karşılaştır.",
      ],
      [
        "modinfo -F version nvidia",
        "Diskteki modül",
        "620.85.02",
        "Bu örnekte çekirdek sürümü değişmedi. modinfo diskte bulunan sürücü parçasını sorgular.",
      ],
      [
        "journalctl -k -b -g NVRM",
        "Bu açılışın çekirdek günlüğü",
        "NVRM: API mismatch: the client has the version 620.85.02, but this kernel module has the version 620.72.01",
        "Günlükte istemci ve çalışan modülün farklı olması, kartın bozuk olduğunu göstermez.",
      ],
    ],
    causes: [
      [
        "Bellekte eski modül çalışıyor, diskteki sürüm kütüphaneyle eşleşiyor",
        "/proc eski sürümü gösterdi. modinfo sürümü NVML ile aynı.",
      ],
      [
        "NVIDIA sürücüsü hiç yüklenmemiş",
        "/proc üzerinden çalışan modül sürümünü okuyabildin.",
      ],
      [
        "Güncelleme diskteki sürümü değiştirmemiş",
        "Diskteki modül ve NVML aynı yeni sürümde.",
      ],
    ],
    fixes: [
      [
        "Çalışmayı kaydet ve sanal bilgisayarı yeniden başlat",
        "Tam güncellemenin ve son işlemlerin hatasız bittiği doğrulandı. Açık belgeler kaydedildi. Bu örnekte yeniden açılış diskteki modülü yükleyecek.",
      ],
      [
        "Çalışan grafik modülünü zorla çıkar",
        "Masaüstü bu modülü kullanıyor olabilir. Açık oturumunu kaybedebilirsin.",
      ],
      [
        "Eski bir sürücüyü tek başına yükle",
        "Parçaların yeniden farklı sürümlerde kalmasına yol açabilirsin. Diskte zaten uyumlu modül var.",
      ],
    ],
    changed: "Arch Linux · Yeni açılış\nada hesabı açıldı.",
    verify: [
      "nvidia-smi --query-gpu=name,driver_version --format=csv",
      "name, driver_version\nNVIDIA GeForce RTX 4060, 620.85.02",
    ],
    result: [
      "NVML artık kartın adını ve sürücüyü okuyabiliyor",
      "İlk hata kayboldu. Bu deneme kartın sorgulanabildiğini gösteriyor.",
    ],
    falseResult: [
      "Bütün oyunların en yüksek hızda çalışacağı kanıtlandı",
      "Kartı sorguladın. Bir oyun veya performans testi henüz çalışmadı.",
    ],
    ref: "NVIDIA/Troubleshooting",
    related: ["nvidia", "NVIDIA ve siyah ekran"],
  },
  {
    title: "Yeni terminal açılınca uyarı geliyor",
    ticket:
      "Dün komut yorumlayıcısı Bash’in kişisel ayarlarına bir kısayol ekledin. Önceki pencere hâlâ çalışıyor. Yeni açılan her terminal aynı uyarıyı veriyor.",
    host: "Dizüstü · Bash",
    start:
      "bash: /home/ada/.bashrc: line 43: syntax error: unexpected end of file",
    clues: [
      [
        "bash -n ~/.bashrc",
        "Söz dizimi denetimi",
        "/home/ada/.bashrc: line 43: syntax error: unexpected end of file",
        "-n dosyayı çalıştırmadan yazım kurallarını denetler. Komut tamamlanmadan dosya bitmiş.",
      ],
      [
        "tail -n 3 ~/.bashrc",
        "Dosyanın son üç satırı",
        "# Kişisel kısayol\nif command -v tree >/dev/null; then\n  alias agac='tree'",
        "if ile açılan koşul fi ile kapanır. Bu örnekte dosya burada bitiyor.",
      ],
      [
        "command -v tree",
        "Program yolu",
        "/usr/bin/tree",
        "tree kurulu. Kısayolu tanımlayan dosyadaki yazım hatasını ayrıca incele.",
      ],
    ],
    causes: [
      [
        "Kişisel ayar dosyasının sonundaki if bloğu kapanmamış",
        "Açılan koşul için fi satırı yok. Söz dizimi denetimi aynı yerde duruyor.",
      ],
      [
        "tree kurulu değil",
        "Komutun yolunu okuyabilirsin. Bir programın eksik olması bu sözdizimi hatasını açıklamaz.",
      ],
      [
        "Bütün kullanıcıların Bash kurulumu bozulmuş",
        "Hata ada hesabının dosyasını gösteriyor. Diğer kullanıcıların dosyalarına dokunma.",
      ],
    ],
    fixes: [
      [
        "Yedeği koru, son satıra fi ekle",
        "Çalışan pencere açık kalacak. Boş bir yedek adı seçildi. nano ile dosyanın en sonuna tek başına fi yazıp Ctrl + O, Enter ve Ctrl + X ile kaydedeceksin.\ncp -n ~/.bashrc ~/.bashrc.once\nnano ~/.bashrc",
      ],
      [
        "Kişisel dosyanın tamamını sil",
        "Bir satırı düzeltmek yeterli. Diğer ayarları koru.",
      ],
      [
        "Bash’i başka bir yorumlayıcıyla değiştir",
        "Hata kişisel ayar dosyasında. Önce o dosyanın söz dizimini düzelt.",
      ],
    ],
    changed: "if command -v tree >/dev/null; then\n  alias agac='tree'\nfi",
    verify: ["bash -n ~/.bashrc && echo OK", "OK"],
    result: [
      "Bash dosyanın söz dizimini artık geçerli buluyor",
      "OK, yazım denetimi başarılı olduğunda yazıldı. Kısayolu ayrıca yeni bir terminalde dene.",
    ],
    falseResult: [
      "Kısayolun bütün klasörlerde çalıştığı doğrulandı",
      "-n dosyayı çalıştırmadı. Kısayolun sonucunu henüz görmedin.",
    ],
    ref: "Bash",
  },
  {
    title: "Dünkü belge kayboldu",
    ticket:
      "Dün tamamladığın notun yerine kısa bir taslak kaydedilmiş olabilir. Hem bugünkü taslağı koru hem de dünkü metni ayrı bir dosyaya geri getir. Dünkü yedek diski salt okunur bağlı.",
    host: "Dizüstü · Belgeler",
    start: "not.txt\nYeni taslak",
    clues: [
      [
        "ls -l ~/Belgeler /mnt/yedek/dun",
        "İki dosyayı karşılaştır",
        "/home/ada/Belgeler\n-rw-r--r--  13  10:30  not.txt\n\n/mnt/yedek/dun\n-r--r--r--  582  dün  not.txt",
        "Boyut farkı bir ipucudur. Küçük dosya da değerli olabilir. İkisini de koru.",
      ],
      [
        "sha256sum -c ~/Kontrol/dun.sha256",
        "Yedek bütünlüğü",
        "/mnt/yedek/dun/not.txt: OK\n\nDün kaydedilmiş güvenilir özet listesi kullanıldı.",
        "OK yedeğin kaydedilen özetle eşleştiğini gösterir. Doğru tarihteki kaydı seçtiğini ayrıca kontrol et.",
      ],
      [
        "findmnt /mnt/yedek",
        "Yedek diski incele",
        "TARGET       SOURCE     OPTIONS\n/mnt/yedek   /dev/sdb1  ro",
        "ro kopyayı okuyabildiğin fakat bu diske yazamadığın anlamına gelir.",
      ],
    ],
    causes: [
      [
        "Bugünkü metin farklı ve dünkü yedek kendi doğrulamasını geçti",
        "Farklı boyutlar ve güvenilir özet sonucu, ayrı bir geri yüklemeyi denemek için yeterli.",
      ],
      [
        "Küçük olan dosya gereksizdir",
        "Bugün yazılan metni de koruman istendi. Boyut bunu belirlemez.",
      ],
      [
        "Yedeğin içeriği bozulmuş",
        "Kayıtlı özet doğrulaması başarılı. Bir sonraki adım ayrı bir dosyada içeriği okumak.",
      ],
    ],
    fixes: [
      [
        "Dünkü notu boşta olan ayrı bir adla kopyala",
        "not-dun.txt bu klasörde henüz yok. -n, aynı isimde bir dosya varsa üzerine yazmayı önler.\ncp -n /mnt/yedek/dun/not.txt ~/Belgeler/not-dun.txt",
      ],
      [
        "Dünkü notu bugünkü dosyanın üzerine yaz",
        "Bu yöntemle bugünkü taslağın kaybolabilir. İki metni de koru.",
      ],
      [
        "Yedeği değiştirerek güncel dosyayla eşitle",
        "Önce dünkü metni kurtar. Aktif dosyayı yedeğe göndermek eski kopyayı kaybettirebilir.",
      ],
    ],
    changed: "Belgeler\n  not.txt\n  not-dun.txt",
    verify: [
      "cmp ile karşılaştır ve iki metni aç",
      "$ cmp /mnt/yedek/dun/not.txt ~/Belgeler/not-dun.txt && echo OK\nOK\n\nnot-dun.txt  →  Dün tamamlanan sunum…\nnot.txt      →  Yeni taslak",
    ],
    result: [
      "Dünkü kopya eşleşiyor ve bugünkü metin de duruyor",
      "cmp iki dosyanın içeriğini karşılaştırdı. İki metni de açarak hangi tarihe ait olduklarını kontrol ettin.",
    ],
    falseResult: [
      "Yedek diskin tamamı doğrulandı",
      "Sadece seçilen notun bütünlüğünü ve geri yüklenebildiğini gözledin.",
    ],
    ref: "System_backup",
  },
];

const stages = ["İncele", "Tanı koy", "Onar", "Sına", "Yorumla"];
const wiki = "https://wiki.archlinux.org/title/";
const keyOf = (s) => s.deck[0];
const subject = (s) => cases[keyOf(s)];
const active = (s) => s.work[keyOf(s)];
function mixed(items, rng) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function cycle(s, previous, rng) {
  const deck = mixed(cases.keys(), rng);
  if (deck[0] === previous) deck.push(deck.shift());
  s.deck = deck;
  s.work = {};
  begin(s, rng);
}
function begin(s, rng) {
  if (active(s)) return;
  const picks = [0, 1, 2];
  s.work[keyOf(s)] = {
    number: ++s.count,
    step: 0,
    reads: [],
    shown: -1,
    error: "",
    trial: false,
    rows: [
      mixed(picks, rng),
      mixed(picks, rng),
      mixed(picks, rng),
      [],
      mixed([0, 1], rng),
    ],
  };
}
export function newDiagnosis(machine = {}, rng = Math.random) {
  const s = { count: 0, passed: {}, work: {}, deck: [] };
  // Bias the first draw toward familiar symptoms without imposing a fixed order.
  const preferred = [
    ...(machine?.kind === "laptop" ? [1, 5] : [0, 4]),
    ...(machine?.hasWindows ? [6] : []),
    ...(["hybrid", "nvidia"].includes(machine?.graphics) ? [7] : []),
  ];
  cycle(s, -1, rng);
  if (machine?.kind && rng() < 0.55) {
    const first = preferred[Math.floor(rng() * preferred.length)];
    const i = s.deck.indexOf(first);
    [s.deck[i], s.deck[0]] = [s.deck[0], s.deck[i]];
    s.work = {};
    s.count = 0;
    begin(s, rng);
  }
  return s;
}
const findings = (t) => [0, 1].filter((i) => t.reads.includes(i)).length;
const options = (s, t = active(s), c = subject(s)) =>
  [c.clues, c.causes, c.fixes, [], [c.result, c.falseResult]][t.step];
const phase = (t) => (t.step === 5 ? "Tamam" : stages[t.step]);
function prompt(t) {
  return [
    "Önce belirtiyi oku. Araçları istediğin sırayla kullan. Nedeni belirleyecek iki bulguyu topla.",
    "İncelediğin iki bulgu birlikte hangi nedeni destekliyor?",
    "İşe yarayacak en küçük müdahaleyi seç. Uygulamadan önce neyin değişeceğini incele.",
    "Onarımı uyguladın. Şimdi aynı sorunun giderildiğini ayrıca denetle.",
    "Son denetim gerçekte neyi gösteriyor?",
    "Uyguladığın işlemi ve öğrendiklerini gözden geçir.",
  ][t.step];
}
export function diagnosisView(s) {
  const c = subject(s),
    t = active(s);
  const monitor = [
    ["İlk belirti", c.start],
    ...t.reads.map((i) => [c.clues[i][0], c.clues[i][2], c.clues[i][3]]),
  ];
  if (t.step >= 3) monitor.push(["İşlem sonrası", c.changed]);
  if (t.step >= 4) monitor.push([c.verify[0], c.verify[1]]);
  return {
    topic: c.title,
    phase: phase(t),
    records: monitor,
    reads: findings(t),
    keys:
      t.step === 5
        ? []
        : t.rows[t.step].map((i) => ["pick" + i, ...options(s)[i]]),
    done: t.step === 5,
  };
}
export function diagnoseAction(s, key, rng = Math.random) {
  const t = active(s),
    c = subject(s);
  const err = (message) => {
    t.error = message;
  };
  t.error = "";
  if (key === "next" && t.step === 5) {
    const prev = s.deck.shift();
    if (!s.deck.length) cycle(s, prev, rng);
    else begin(s, rng);
    return;
  }
  if (key === "later" && s.deck.length > 1 && t.step < 5) {
    s.deck.push(s.deck.shift());
    begin(s, rng);
    return;
  }
  if (/^show[0-5]$/.test(key)) {
    const which = Number(key.slice(4));
    if (which < diagnosisView(s).records.length) t.shown = which;
    return;
  }
  if (t.step === 5) return;
  if (t.step === 0 && key === "diagnose") {
    if (findings(t) < 2)
      return err(
        "Henüz yeterli kanıt yok. Diğer araçlarla ikinci bulguyu ara.",
      );
    t.step = 1;
    return;
  }
  if (t.step === 2 && t.trial) {
    if (key === "cancel") t.trial = false;
    if (key === "apply") {
      t.trial = false;
      t.step = 3;
      t.shown = t.reads.length + 1;
    }
    return;
  }
  if (key === "verify" && t.step === 3) {
    t.step = 4;
    t.shown = t.reads.length + 2;
    return;
  }
  if (!/^pick[0-2]$/.test(key)) return;
  const i = Number(key.slice(4));
  if (!t.rows[t.step].includes(i)) return;
  if (t.step === 0) {
    if (!t.reads.includes(i)) t.reads.push(i);
    t.shown = t.reads.indexOf(i) + 1;
    return;
  }
  if (i !== 0) {
    return err(options(s)[i][1]);
  }
  if (t.step === 2) {
    t.trial = true;
    return;
  }
  if (t.step === 1) {
    t.step = 2;
    return;
  }
  if (t.step === 4) {
    t.step = 5;
    const first = !s.passed[keyOf(s)];
    s.passed[keyOf(s)] = true;
    if (first && Object.keys(s.passed).length === cases.length)
      return "diagnose";
  }
}
const esc = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (key, label, attrs = "") =>
  '<button type="button" data-dg="' +
  key +
  '" ' +
  attrs +
  ">" +
  label +
  "</button>";
function monitor(s, v) {
  const c = subject(s),
    t = active(s);
  const shown = t.shown < 0 ? 0 : t.shown;
  const [label, out, tip] = v.records[shown];
  const history = v.records
    .map(([name], i) =>
      button(
        "show" + i,
        [
          "Belirti",
          ...t.reads.map((j, k) => "İnceleme " + (k + 1)),
          "İşlem",
          "Son test",
        ][i],
        'title="' + esc(name) + '" aria-pressed="' + (shown === i) + '"',
      ),
    )
    .join("");
  return (
    '<div class="dg-monitor"><div class="dg-host"><span>' +
    c.host +
    "</span><b>" +
    (t.step >= 4 ? "Sınandı" : t.step >= 3 ? "İşlem yapıldı" : "İnceleniyor") +
    "</b></div>" +
    '<div class="dg-records" role="group" aria-label="İnceleme defteri">' +
    history +
    "</div>" +
    '<div class="dg-output" tabindex="-1" aria-live="polite"><code>' +
    esc(label) +
    "</code><pre>" +
    esc(out) +
    "</pre></div>" +
    (tip ? '<div class="dg-tip">' + esc(tip) + "</div>" : "") +
    "</div>"
  );
}
function rightPanel(s, v) {
  const c = subject(s),
    t = active(s);
  const body = v.keys
    .map(([key, label, detail]) => {
      const read = t.step === 0 && t.reads.includes(Number(key.slice(-1)));
      return button(
        key,
        (read ? "✓ " : "") +
          "<span>" +
          (t.step === 0 ? "<small>" + esc(detail) + "</small>" : "") +
          esc(label) +
          '</span><i aria-hidden="true">›</i>',
        read ? 'class="dg-read"' : "",
      );
    })
    .join("");
  if (t.step === 5)
    return (
      '<div class="dg-report"><h2>✓ Onarımı doğruladın</h2><p>' +
      c.result[1] +
      "</p><dl><dt>Bulgu</dt><dd>" +
      c.causes[0][1] +
      "</dd><dt>İşlem</dt><dd>" +
      esc(c.fixes[0][0]) +
      "</dd><dt>Kontrol</dt><dd>" +
      c.result[0] +
      '</dd></dl><a target="_blank" rel="noopener" href="' +
      wiki +
      c.ref +
      '">ArchWiki’de konuyu incele (yeni sekme)</a>' +
      (c.related
        ? '<a href="#' +
          c.related[0] +
          '">İlgili prova · ' +
          c.related[1] +
          " →</a>"
        : "") +
      "</div>" +
      button(
        "next",
        s.deck.length === 1
          ? "On örnek bitti · Yeniden karıştır"
          : "Diğer bilgisayara geç →",
        'class="dg-main"',
      )
    );
  if (t.trial)
    return (
      "<h2>İşlemi gözden geçir</h2><p>" +
      esc(c.fixes[0][0]) +
      '</p><div class="dg-plan">' +
      esc(c.fixes[0][1]) +
      "</div>" +
      button("apply", "Sanal bilgisayara uygula", 'class="dg-main"') +
      button("cancel", "Vazgeç ve geri dön")
    );
  const evidence =
    t.step === 0 ? '<b class="dg-score">' + v.reads + " / 2 bulgu</b>" : "";
  return (
    '<div class="dg-phase"><h2>' +
    v.phase +
    "</h2>" +
    evidence +
    "</div><p>" +
    prompt(t) +
    "</p>" +
    (t.step === 2
      ? '<div class="dg-explain">' + c.causes[0][1] + "</div>"
      : "") +
    body +
    (t.step === 0 ? button("diagnose", "Tanı koy →", 'class="dg-main"') : "") +
    (t.step === 3 ? button("verify", esc(c.verify[0]), 'class="dg-main"') : "")
  );
}
export function mountDiagnose(
  root,
  { state: s, save, exit, complete, machine },
) {
  if (!s.deck?.length || !active(s) || !subject(s))
    Object.assign(s, newDiagnosis(machine));
  function draw(focus) {
    const v = diagnosisView(s),
      t = active(s),
      c = subject(s);
    const count = Object.keys(s.passed).length;
    const cycleDone = cases.length - s.deck.length + Number(v.done);
    const later =
      s.deck.length > 1 && !v.done
        ? button("later", "Sonra çöz · Diğer bilgisayara geç")
        : "";
    root.innerHTML =
      '<section class="dg-lab"><div class="dg-top">' +
      button("exit", "← Derse dön") +
      "<strong>Arıza masası</strong><span>" +
      count +
      " / 10 arıza çözüldü</span></div>" +
      '<ol aria-label="İnceleme sırası">' +
      stages
        .map(
          (label, i) =>
            "<li " +
            (t.step === i
              ? 'aria-current="step"'
              : t.step > i
                ? 'class="dg-complete"'
                : "") +
            "><b>" +
            (t.step > i ? "✓" : i + 1) +
            "</b>" +
            label +
            "</li>",
        )
        .join("") +
      "</ol>" +
      '<div class="dg-body"><div><div class="dg-count">Örnek bilgisayar ' +
      String(t.number).padStart(2, "0") +
      " · Bu turda " +
      cycleDone +
      ' / 10</div><h1 tabindex="-1">' +
      esc(c.title) +
      "</h1><p>" +
      esc(c.ticket) +
      "</p>" +
      monitor(s, v) +
      "</div>" +
      '<div class="dg-actions" tabindex="-1">' +
      rightPanel(s, v) +
      '<div role="alert" tabindex="-1"></div></div></div>' +
      '<div class="dg-foot"><span>Sanal prova · Çıktılar kısaltıldı. Her bilgisayar ayrı kaydedilir.</span>' +
      later +
      "</div></section>";
    const lab = root.firstElementChild;
    const alert = lab.querySelector("[role=alert]");
    alert.textContent = t.error;
    const target = focus === "alert" ? alert : lab.querySelector(focus || "h1");
    target.focus({ preventScroll: true });
    if (
      (focus && target.getBoundingClientRect().top < 0) ||
      target.getBoundingClientRect().bottom > window.innerHeight
    )
      target.scrollIntoView({ block: "nearest" });
    lab.onclick = (e) => {
      const action = e.target.closest("[data-dg]")?.dataset.dg;
      if (!action) return;
      if (action === "exit") return exit();
      const before = t.step;
      const won = diagnoseAction(s, action);
      save();
      if (won) complete(won);
      let move = ".dg-actions";
      if (t.error) move = "alert";
      else if (active(s) !== t || (v.done && !action.startsWith("show")))
        move = "h1";
      else if (
        action.startsWith("show") ||
        (before === 0 && t.step === 0) ||
        action === "verify" ||
        action === "apply"
      )
        move = ".dg-output";
      draw(move);
    };
  }
  draw();
}
