// Small local lessons supplement the visible task. No external document is needed.
const uefi = [
  "UEFI",
  "Güç düğmesine basınca çalışan ilk programlardan biri. Bilgisayarın içindeki bir çipte durur. Windows veya Linux başlamadan önce, açılış dosyasını hangi aygıttan okuyacağını belirler.",
];
const usb = [
  "USB bellek",
  "Bilgisayara takıp çıkarabildiğin küçük bir depolama aygıtı. Burada Arch’ı başlatacak dosyaları taşıyor.",
];
const iso = [
  "ISO",
  "Bilgisayarı başlatmak için gereken dosyaları ve onların disk üzerindeki düzenini bir arada tutan tek dosya. Sonunda .iso yazar.",
];
const disk = [
  "Disk",
  "Fotoğrafları ve programları bilgisayar kapalıyken de saklayan parça. GB, ne kadar veri sığdığını anlatan ölçüdür.",
];
const part = [
  "Bölüm",
  "Bir diskin ayrı kullanılmak üzere ayrılan alanı. Bir dolabın iki çekmecesi gibi, tek diskte farklı görevleri olan bölümler bulunabilir.",
];
const kernel = [
  "Çekirdek",
  "Sistemin, programlarla fiziksel parçalar arasında çalışan bölümü. Örneğin bir program dosya kaydederken diske erişimi çekirdek yönetir.",
];
const pkg = [
  "Paket",
  "Bir programı kurmak için gereken dosyalar ve o programın ihtiyaç duyduğu diğer parçaların listesi.",
];
const terminal = [
  "Terminal",
  "Bilgisayara yazarak iş verdiğin pencere. Yazdığın isteğe komut, bilgisayarın yazdığı cevaba çıktı denir.",
];
const prompt = [
  "root@archiso ~ #",
  "Bu satırı bilgisayar yazar. root, her şeyi değiştirebilen yönetici hesabı. archiso, USB’den çalışan sistemin adı. ~ kendi klasörünü gösterir. Sondaki # burada yönetici olarak komut verebildiğini gösterir. Yalnızca komutu yaz.",
];
const user = [
  "Kullanıcı hesabı",
  "Sana ait dosyaları ve ayarları bir arada tutar. Aynı bilgisayarı kullanan iki kişi farklı hesaplarla kendi masaüstlerini görebilir.",
];
const wifi = [
  "wlan0",
  "Bu bilgisayardaki kablosuz bağlantı parçasının Linux’taki adı. Başka bir bilgisayarda farklı olabilir. Kendi aygıt adını device list ile öğrenirsin.",
];
const network = [
  "Ağ",
  "Birbirine bağlı cihazlar. Evde bilgisayarın kablo veya Wi-Fi ile modeme bağlanır. Modem üzerinden internete çıkarsın.",
];
const service = [
  "Hizmet",
  "Penceresi açık olmasa bile çalışan program. Örneğin ağ hizmeti, bağlantının kesilip kesilmediğini takip eder.",
];
const arch = [
  "Arch Linux",
  "Bilgisayarı ve programlarını çalıştıran bir işletim sistemi. Kurarken hangi programlarla başlayacağını sen seçersin.",
];
const server = [
  "Sunucu",
  "Bir dosya istediğinde onu internet üzerinden sana gönderen bilgisayar. Aynı dosyayı sunan kopya sunuculara ayna denir.",
];
const notes = {
  os: [
    arch,
    usb,
    [
      "Hangisini kullanıyorum?",
      "Başlat menüsü varsa genellikle Windows, sol üstte elma menüsü varsa macOS kullanıyorsun. Bilmiyorsan Windows örneğini seçebilirsin.",
    ],
  ],
  hardware: [
    [
      "Ekran kartı (GPU)",
      "Ekrandaki görüntüyü hazırlar. İki kart görüyorsan ve biri NVIDIA ise Dahili grafik + NVIDIA seç. Tarayıcı parçalarını kendiliğinden tanımaz.",
    ],
    [
      "ARM veya 32 bit",
      "Bu dersteki standart Arch kalıbı x86-64 ister. Apple Silicon ve diğer ARM bilgisayarlarda doğrudan çalışmaz. Burada örnek bilgisayarı seçebilirsin.",
    ],
    [
      "İşlemci ve x86-64",
      "İşlemci bilgisayarın verdiğin işleri yapan parçası. x86-64 onun anlayabildiği komut türlerinden biri. Intel ve AMD bu tür işlemciler üretiyor.",
    ],
    uefi,
    [
      "RAM",
      "Açık programların geçici çalışma alanı. Bilgisayar kapandığında boşalır. Kurulumu kalıcı diske yapmamızın nedeni bu.",
    ],
  ],
  backup: [
    disk,
    [
      "Hedef disk",
      "Yeni sistemi kurmak için seçtiğin disk. Bu provada 128 GB BOS-SSD hedefimiz. 512 GB ARSIV fotoğrafları saklıyor. Yedeksiz kurulumu seçsen de arşivi silmeyeceğiz.",
    ],
    [
      "Yedek",
      "Önemli dosyanın başka bir yerde saklanan ikinci kopyasıdır. Örneğin fotoğrafını ayrı bir diske kopyalayıp o kopyayı açabiliyor musun? Asıl disk silinirse kopyan kalır.",
    ],
    [
      "Kurtarma anahtarı",
      "Kilitli bir diski yeniden açmak için gerekebilen özel koddur. Bu uygulamaya yazma ve kimseyle paylaşma.",
    ],
  ],
  download: [
    iso,
    server,
    [
      "HTTP Direct Downloads",
      "Doğrudan indirme bölümü. Gerçek sitede Download sayfasında aşağı kaydırınca ülkelere göre sıralanmış sunucuları görürsün.",
    ],
  ],
  iso: [
    iso,
    [
      "Dosya uzantısı",
      "Adın sonundaki nokta ve ardından gelen kısım dosyanın türünü gösterir. .iso.sig dosyasının sonu .sig olduğu için o bir imza dosyasıdır.",
    ],
  ],
  verify: [
    [
      "SHA256",
      "Dosyanın içeriğinden hesaplanan 64 karakterlik kontrol değeri. Aynı isimdeki dosyalar bile farklı içerik taşıyabilir. Gerçekte tüm değeri karşılaştır.",
    ],
    [
      "PGP imzası",
      "Dosyanın güvenilen yayıncı tarafından imzalandığını sınamaya yarar. Kontrol değerlerinin aynı olması tek başına yayıncının kimliğini kanıtlamaz.",
    ],
    terminal,
  ],
  dmg: [
    [
      ".dmg",
      "Mac’te açınca içinde uygulama simgesi görebileceğin bir dosyadır. Applications, Uygulamalar klasörünün İngilizce adı.",
    ],
  ],
  insert: [
    usb,
    [
      "Kapasite",
      "16 GB, bu belleğe ne kadar dosya sığabileceğini söyler. İşlemi onaylamadan önce ad ve kapasiteyi birlikte kontrol et.",
    ],
  ],
  source: [
    iso,
    [
      "Kaynak ve hedef",
      "Kaynak, okuyacağımız ISO dosyasıdır. Hedef, içeriği değişecek USB bellektir. İkisini aynı şey sanmak yanlış diski silmene yol açabilir.",
    ],
  ],
  usb: [
    usb,
    disk,
    [
      "Aygıt",
      "Bilgisayara bağlı bir parça. Select target ve Destination, hangi aygıta yazılacağını sorar.",
    ],
  ],
  layout: [
    uefi,
    part,
    [
      "GPT",
      "Diskin hangi alanının nerede başlayıp bittiğini gösteren bölüm tablosu türü. UEFI açılışı yönetir, GPT disk düzenini tarif eder.",
    ],
    [
      "CSM",
      "Eski tip açılış yöntemleri için uyumluluk özelliği. Örneğimiz doğrudan UEFI ile açılıyor.",
    ],
  ],
  mode: [
    [
      "DD ve ISO modu",
      "DD, kalıbı kendi bölüm düzeniyle birlikte aynen yazar. ISO modunda Rufus dosyaları çıkarır ve açılışı hazırlar. İki yöntemin de hedefi açılabilir USB oluşturmaktır.",
    ],
    [
      "ISOHybrid",
      "Aynı kalıp farklı türde ortamlardan başlatılabilir. Rufus bu nedenle hangi yöntemle yazacağını sorabilir.",
    ],
  ],
  write: [
    [
      "Neden silinir?",
      "Kurulum kalıbı, USB’deki dosyaların nasıl düzenlendiğini de değiştirir. Bu yüzden içindeki fotoğrafları korumak istiyorsan önce başka yere kopyalamalısın.",
    ],
    usb,
  ],
  eject: [
    [
      "Güvenle çıkar",
      "Bilgisayarın yazmayı bitirmesini sağlar. Belleği erken çekersen bazı dosyalar eksik kalabilir.",
    ],
    [
      "Biçimlendirme",
      "Dosyalar için yeni bir düzen hazırlamak demektir. Hazırladığın USB’yi tekrar biçimlendirmek kurulum dosyalarını kaybettirebilir.",
    ],
  ],
  power: [
    uefi,
    [
      "Secure Boot",
      "Bilgisayarın açılışta yalnızca güvendiği imzalı programları çalıştırmasını sağlayan ayardır. Burada kapalı. Açık olduğunda standart Arch kurulum belleği başlamayabilir. Kendi cihazında bu ayarı değiştirmeden önce yedeğini ve varsa disk kurtarma anahtarını kontrol et.",
    ],
  ],
  key: [
    [
      "Boot Menu",
      "Bilgisayarın sadece bu açılışta hangi aygıttan başlayacağını seçtiğin menü. Güç düğmesine bastıktan hemen sonra açılış tuşuyla çağırırsın. Windows içinden açılan bir uygulama değildir.",
    ],
    [
      "POST",
      "Bilgisayarın açılırken parçalarını kontrol ettiği kısa aşama. Tuşun adı bu sırada ekranda görünebilir.",
    ],
    uefi,
  ],
  boot: [
    uefi,
    [
      "NVMe ve SATA",
      "Disklerin bilgisayarla nasıl haberleştiğini anlatan adlar. Burada ikisi de içerideki diskler. Takıp çıkarabildiğin belleği USB yazısından tanırsın.",
    ],
  ],
  medium: [
    [
      "Canlı sistem",
      "Bilgisayarı USB’den geçici olarak çalıştıran Linux. Henüz iç diskte kurulu değil. USB’yi çıkarıp yeniden açtığında kaybolmaması için Arch’ı iç diske kuracağız.",
    ],
    [
      "Install medium",
      "Kurulum ortamı demek. Burada kurulum belleği anlamında kullanılıyor. With speech seçeneği sesli okumayı etkinleştirir.",
    ],
    uefi,
  ],
  uefi: [
    uefi,
    terminal,
    prompt,
    [
      "cat ve /sys/…",
      "cat bir dosyanın içeriğini gösterir. Eğik çizgilerle ayrılan bölümler dosyanın bilgisayardaki adresidir. Burada Linux’un açılış biçimiyle ilgili bilgiyi okuyoruz.",
    ],
  ],
  network: [
    network,
    pkg,
    [
      "Ethernet ve Wi-Fi",
      "Ethernet için modemle bilgisayar arasında kablo gerekir. Wi-Fi aynı bağlantıyı kablosuz kurar.",
    ],
  ],
  iwctl: [
    [
      "iwctl",
      "Kablosuz ağları bulup bağlanmayı sağlayan araç. Açıldığında yazdığın komutlar artık bu araca gider.",
    ],
    terminal,
  ],
  device: [
    wifi,
    [
      "device list",
      "device aygıt, list listele demek. Bu komut yakındaki ağları değil, bilgisayarındaki bağlantı parçalarını gösterir.",
    ],
  ],
  scan: [
    wifi,
    [
      "station ve scan",
      "station bağlantıyı kuracak parçaya işlem yaptırır. scan çevredeki kablosuz ağları aratır.",
    ],
  ],
  networks: [
    wifi,
    [
      "get-networks",
      "Bulunan ağları ekrana getirir. Atolye burada hayalî bir ağ adı. Senin evindeki modem başka bir ad yayınlar.",
    ],
  ],
  connect: [
    wifi,
    [
      "connect",
      "Katılmak istediğin ağın adını en sona yazarsın. Gerçek ağ parola isteyebilir. Burada kendi parolanı kullanma.",
    ],
  ],
  exit: [
    terminal,
    [
      "exit",
      "Sadece o anda kullandığın ağ aracını kapatır. Bilgisayar açık ve bağlantı etkin kalır.",
    ],
  ],
  ping: [
    network,
    [
      "ping",
      "Uzak bir bilgisayara küçük bir mesaj gönderip cevabın gelip gelmediğine bakar. -c 3, bunu üç kez dene demektir. archlinux.org yanıt beklediğimiz adres.",
    ],
  ],
  time: [
    [
      "timedatectl",
      "Bilgisayarın tarih, saat ve saat eşitleme bilgilerini gösterir. Sadece adını yazdığında saati değiştirmez.",
    ],
    [
      "NTP",
      "Bilgisayarın kendi saatini internetteki bir saat kaynağıyla karşılaştırıp düzeltmesini sağlayan yöntem.",
    ],
    service,
  ],
  lsblk: [
    disk,
    [
      "lsblk",
      "Linux’a bağlı diskleri ve USB bellekleri listeler. İlk karakter küçük L harfidir. Bu komut diski silmez.",
    ],
    [
      "-o NAME,SIZE,MODEL",
      "-o, hangi sütunları görmek istediğini belirtir. NAME Linux’un verdiği ad, SIZE kapasite, MODEL ise aygıtın modelidir.",
    ],
  ],
  archinstall: [
    [
      "archinstall nerede?",
      "USB’den açtığın Arch’ın içinde hazır. İsmini terminale yazınca çalışır. Kurulum ayarlarını sırayla sorar. Son onaya kadar diske yazma başlamaz.",
    ],
    terminal,
    prompt,
  ],
  language: [
    [
      "Archinstall language",
      "Yalnızca kurulumda gördüğün menülerin dilidir. Örneğin İngilizce menüyle Türkçe bir sistem kurabilirsin.",
    ],
    [
      "Menü",
      "Yapabileceğin işlerin listesi. Açacağın satıra dokun. Gerçek kurucuda genellikle oklarla satır seçer ve Enter ile açarsın.",
    ],
  ],
  locale: [
    [
      "trq",
      "Türkçe Q klavye düzenidir. Örneğin ş tuşuna bastığında hangi harfin yazılacağını belirler.",
    ],
    [
      "tr_TR ve UTF-8",
      "tr_TR Türkiye’de kullanılan Türkçe tarih ve sayı biçimidir. UTF-8, Ğ veya ı gibi karakterleri kaydetmenin bir yoludur.",
    ],
  ],
  mirror: [
    pkg,
    server,
    [
      "Depo",
      "Programların ve güncellemelerin paketler halinde tutulduğu koleksiyon. Ayna ise o paketleri indirdiğin sunucudur.",
    ],
  ],
  partition: [
    part,
    [
      "Otomatik bölümleme",
      "Kurucu hangi alanı hangi amaçla kullanacağına karar verir. Tüm diski kullanmasına izin verdiğinde eski dosyaların silinebilir.",
    ],
  ],
  disk: [
    disk,
    [
      "/dev/",
      "Linux’ta aygıtlara verilen adresler burada başlar. Listede nvme0n1 gördüğün disk kurucuda /dev/nvme0n1 diye görünür. Tek başına bu ad, diskin boş olduğunu göstermez.",
    ],
  ],
  fs: [
    [
      "ext4",
      "Dosya ve klasörlerin diske nasıl yazılıp okunacağını belirleyen bir dosya sistemidir.",
    ],
    [
      "/ ve /home",
      "/ tüm klasörlerin başlangıç noktasıdır. /home kullanıcıların dosyalarını tutan klasördür. Ayrı bölüm açmasan da bu klasör oluşur.",
    ],
  ],
  encrypt: [
    part,
    [
      "EFI ve FAT32",
      "UEFI’nin açılışta okuyacağı dosyalar EFI bölümünde durur. FAT32 bu dosyaların düzenidir.",
    ],
    [
      "Şifreleme",
      "Doğru anahtar olmadan disk içeriğinin okunmasını zorlaştırır. Kişisel bilgisayarında anahtarı nasıl saklayacağını önceden planla.",
    ],
  ],
  swap: [
    [
      "RAM",
      "Programlar çalışırken kullandıkları geçici alan. Örneğin çok sayıda tarayıcı sekmesi açarsan bu alan dolabilir.",
    ],
    [
      "Swap ve zram",
      "Swap, o anda az kullanılan bellek verilerinin taşınabileceği alandır. zram bu verileri RAM içinde sıkıştırır. Fiziksel RAM miktarı değişmez.",
    ],
  ],
  loader: [
    uefi,
    kernel,
    [
      "Önyükleyici",
      "UEFI diskteki bu küçük programı açar. O da işletim sisteminin çekirdeğini başlatır. systemd-boot ve GRUB bu işi yapan iki farklı programdır.",
    ],
  ],
  kernel: [
    kernel,
    [
      "Firmware",
      "Bazı parçaların çalışması için gereken küçük programlar. Additional firmware, ek olarak yüklenebilecekleri listeler.",
    ],
  ],
  hostname: [
    network,
    user,
    [
      "ada@arch",
      "@ işaretinden önceki ada hesabını, sonraki arch ise kullandığın bilgisayarı gösterir.",
    ],
  ],
  user: [
    user,
    [
      "Authentication",
      "Giriş yapan kişinin kim olduğunu doğrulama işlemi. Add a user yeni kullanıcı ekler. root tüm yetkilere sahip yönetici hesabıdır.",
    ],
  ],
  sudo: [
    [
      "sudo",
      "Bir işi yönetici yetkisiyle yapmanı sağlar. Örneğin not okumak için gerekmez. Herkesin kullanacağı bir programı kurarken gerekebilir.",
    ],
    user,
  ],
  profile: [
    [
      "Profil",
      "Birlikte kurulacak programların hazır seçimi. Desktop seçince pencereler, menüler ve simgelerle çalışabileceğin bir masaüstü kurulur.",
    ],
    terminal,
  ],
  desktop: [
    [
      "KDE paket seçenekleri",
      "plasma-meta önerilen bileşenleri bir arada tutar. plasma bir paket grubudur. plasma-desktop daha küçük bir kurulum sağlar.",
    ],
    [
      "Masaüstü ortamı",
      "Dosya açarken gördüğün pencereleri, menüleri ve uygulama çubuğunu sağlar. Aynı Arch Linux’u üç farklı görünümle kullanabilirsin.",
    ],
    arch,
  ],
  gpu: [
    [
      "Windows",
      "Başlat’a sağ tıkla. Aygıt Yöneticisi → Görüntü bağdaştırıcıları yolunu aç. Yazılı tam modeli oku. İki kart varsa ikisini de not et.",
    ],
    [
      "Linux",
      "Terminalde lspci -k -d ::03xx komutu görüntü aygıtlarını listeler. Kernel driver in use satırı etkin sürücüyü gösterir.",
    ],
    [
      "NVIDIA",
      "NVIDIA’nın Turing+ seçeneğinde çekirdek modülü açıktır. Sürücünün diğer parçaları kapalıdır. Nouveau farklı bir açık kaynaklı sürücüdür. All open-source da Nouveau içerir.",
    ],
    [
      "Hibrit grafik",
      "İki ekran kartı bulunan bilgisayarda dahili kart günlük işleri üstlenebilir. NVIDIA kartı belirli uygulamalarda kullanmak için PRIME ayarları gerekebilir.",
    ],
    [
      "Ekran kartı",
      "Görüntüyü hazırlayan parça. Dahili olduğunda işlemcinin içinde yer alabilir.",
    ],
    [
      "Sürücü",
      "İşletim sisteminin bu parçayla konuşmasını sağlayan yazılım. All open-source, kaynak kodu incelenebilen sürücüler kümesidir.",
    ],
  ],
  greeter: [
    [
      "Greeter",
      "Masaüstünden hemen önce kullanıcı adını seçtiğin giriş ekranı. Hesabını doğrulayınca seçtiğin masaüstü açılır.",
    ],
    user,
  ],
  audio: [
    [
      "PipeWire",
      "Örneğin görüntülü konuşmada sesini mikrofondan uygulamaya, karşı tarafın sesini de hoparlöre taşımaya yardımcı olur.",
    ],
  ],
  manager: [
    network,
    [
      "NetworkManager",
      "Yeni sistemde kablolu bağlantıları ve Wi-Fi ağlarını yönetir. Kurulum USB’sinde çalışan ağ aracı, yeni sisteme kendiliğinden kurulmaz.",
    ],
  ],
  pacman: [
    pkg,
    [
      "Pacman",
      "Arch’ın paket yöneticisi. Programları bağımlı oldukları parçalarla birlikte kurar.",
    ],
  ],
  ntp: [
    [
      "NTP",
      "Ağ üzerinden saat eşitleme yöntemidir. Örneğin saat birkaç dakika geri kalırsa internetten düzeltebilir.",
    ],
    service,
  ],
  extras: [
    pkg,
    [
      "pacman",
      "Arch’ın paket yöneticisidir. Programları bulur, yükler ve günceller. nano ise terminalde yazı yazabileceğin küçük bir düzenleyicidir.",
    ],
  ],
  zone: [
    [
      "Saat dilimi",
      "Aynı anda farklı ülkelerde saat farklı görünür. Europe/Istanbul Türkiye’nin yerel saatini gösterir.",
    ],
    [
      "NTP",
      "Bilgisayarın saatini internetten düzeltir. Yaşadığın bölgeyi yine sen seçersin.",
    ],
  ],
  summary: [
    [
      "Özeti okumak",
      "Disk kuracağın aygıtı, Boot açılış programını, User hesabını, Desktop açılacak masaüstünü gösterir. Bir hata görürsen son onaydan önce geri dön.",
    ],
  ],
  confirm: [
    [
      "device, wipe ve partitions",
      "device, diskin adresini belirtir. wipe değeri true ise o diskin mevcut düzeni silinir. partitions, bölümleri gösterir. Gerçek kurulumda adlar farklı olabilir. Hangi disk olduğundan emin değilsen onaylama.",
    ],
    disk,
  ],
  mount: [
    part,
    [
      "Bağlama",
      "Diske bir klasör üzerinden erişmek demektir. Örneğin EFI bölümü /boot klasörüne bağlandığında oraya yazılan açılış dosyaları o bölümde saklanır.",
    ],
  ],
  packages: [
    pkg,
    kernel,
    [
      "Installing",
      "Kuruluyor demektir. base temel sistem araçlarını, linux çekirdeği, linux-firmware ise parçaların ihtiyaç duyabileceği yazılımları getirir.",
    ],
  ],
  fstab: [
    [
      "fstab",
      "Bir ayar dosyasıdır. Sistem açılırken hangi bölüme hangi klasörden erişileceğini söyler. Örneğin açılış dosyalarının /boot içinde görünmesini sağlar.",
    ],
  ],
  reboot: [
    [
      "Reboot system",
      "Bilgisayarı kapatıp yeniden açar. Bu kez kurulum belleği yerine içerideki diski kullanacağız.",
    ],
    [
      "chroot",
      "Henüz USB’den çalışırken yeni sistemin dosyalarını kullanarak komut vermeyi sağlar. Bu örnekte ek ayar yapmayacağız.",
    ],
  ],
  remove: [
    uefi,
    [
      "Linux Boot Manager",
      "USB’yi çıkarınca iç diskteki açılış programını bu adla görebilirsin. Yeniden USB’yi seçersen kurulum menüsüne dönersin.",
    ],
  ],
  linux: [
    kernel,
    [
      "systemd-boot",
      "Arch Linux’u başlatan program. Menüde birden fazla seçenek varsa hangi sistemi açacağına karar verebilirsin.",
    ],
  ],
  services: [
    service,
    [
      "systemd ve OK",
      "systemd, açılışta gerekli programları sırayla başlatır. OK satırdaki işin başarıyla tamamlandığını gösterir.",
    ],
  ],
  login: [
    user,
    [
      "Oturum",
      "Kendi hesabını açtığında başlayıp çıkış yapana kadar süren çalışma. Bu kez sistem USB yerine iç diskten çalışıyor.",
    ],
  ],
};
export function lessonNotes(item, a) {
  if (item.id === "tool")
    return [
      {
        win: [
          "Rufus",
          "ISO dosyasını USB’ye bilgisayarın açabileceği biçimde yazan Windows programı. Taşınabilir sürümünü indirdikten sonra ayrıca kurmazsın.",
        ],
        mac: [
          "balenaEtcher",
          "Kurulum dosyasını USB’ye yazan uygulama. Apple menüsünü Mac ekranının sol üst köşesindeki elma işaretinden açarsın.",
        ],
        ubuntu: [
          "Disk Kalıbı Yazıcısı",
          "Writer, dosyayı belleğe yazar. Mounter ise yalnızca içinde ne olduğunu gösterir. Burada USB hazırlamak istediğimiz için Writer kullanıyoruz.",
        ],
      }[a.os],
      iso,
    ];
  return notes[item.id];
}

// Reading a command's answer is a separate action on the same numbered step.
export const readings = {
  uefi: {
    title: "Ekrandaki 64 neyi anlatıyor?",
    explain:
      "Bit, bilgisayarın bilgiyi yazmak için kullandığı 0 veya 1’dir. Buradaki 64, açılış programının 64 bitlik biçimde çalıştığını gösteriyor. Bu kurulum için beklediğimiz sonuç bu.",
    question: "64 sayısından ne öğrendin?",
    options: [
      [
        "size",
        "Diskte 64 GB yer var",
        "Bu komut diskin boyutunu okumadı. Depolama alanını biraz sonra ayrı bir komutla göreceğiz.",
      ],
      ["bits", "Bilgisayar 64 bit UEFI ile açıldı"],
    ],
  },
  iwctl: {
    title: "Satırın başı değişti",
    explain:
      "[iwd]# işaretini ağ aracı yazdı. Artık yazacağın komutları bu araç okuyacak.",
    next: "Kablosuz aygıtı bul",
  },
  device: {
    title: "Kablosuz aygıtın adı wlan0",
    explain:
      "Name ad demek. Powered altında on yazdığı için aygıt açık. Şimdi bu adı kullanarak yakındaki ağları arayabiliriz.",
    next: "Ağları ara",
  },
  scan: {
    title: "Neden yazı çıkmadı?",
    explain:
      "Tarama komutu ağların adını yazdırmaz. Tekrar [iwd]# görüyorsan yeni bir komut girebilirsin.",
    next: "Bulunan ağları listele",
  },
  networks: {
    title: "Ağın adı Atolye",
    explain:
      "Yıldızlar sinyal gücünü, psk ağın parola istediğini gösterir. wlan0 bilgisayarın parçası, Atolye ise o parçayla bağlanacağın ağdır.",
    next: "Atolye ağına bağlan",
  },
  connect: {
    title: "Wi-Fi bağlantısı kuruldu",
    explain:
      "Connected, modeme bağlandığını söylüyor. İnternete de çıkabiliyor musun? Onu ayrıca deneyeceğiz.",
    next: "Ağ aracından çıkmayı öğren",
  },
  exit: {
    title: "Yeniden terminaldesin",
    explain:
      "root@archiso geri geldi. Ağ aracından çıktın ama Wi-Fi bağlantın hâlâ açık.",
    next: "İnterneti kontrol et",
  },
  ping: {
    title: "Üç mesajın üçüne de yanıt geldi",
    explain:
      "3 packets transmitted üç mesaj gönderdiğimizi, 3 received üç yanıt aldığımızı anlatıyor. 0% packet loss hiçbirinin kaybolmadığı anlamına geliyor.",
    question: "Bu sonuç neyi gösterir?",
    options: [
      ["ok", "Şu anda Arch’ın sunucusuna ulaşabiliyorum"],
      [
        "installed",
        "Arch diske kuruldu",
        "Sadece internet bağlantısını kontrol ettik. Henüz USB’den çalışıyoruz.",
      ],
    ],
  },
  time: {
    title: "Bilgisayarın saati doğru mu?",
    explain:
      "“NTP service: active” saat ayarını yapan programın çalıştığını söyler. Saatin gerçekten düzeltildiğini “System clock synchronized: yes” satırından anlarız.",
    question: "Hangi sözcük saatin eşitlendiğini gösteriyor?",
    options: [
      [
        "active",
        "active",
        "Bir program çalışıyor ama henüz işini bitirmemiş olabilir. Eşitlemenin sonucunu ilk satırda ara.",
      ],
      ["yes", "yes"],
    ],
  },
  lsblk: {
    title: "Üç aygıtı birbirinden ayır",
    explain:
      "Her satır ayrı bir disk veya bellek. SIZE (boyut) sütununda 128G, 128 GB demek. Başta bu boyuttaki diski boş ayırmıştık. Gerçek bilgisayarda ad ve boyut, diskin boş olduğunu kanıtlamaz.",
    question: "Arch’ı kuracağımız diskin satırına dokun.",
    options: [
      [
        "sda",
        "sda|512G|ARSIV",
        "Bu diskte fotoğraflarımız var. Kurarsak silinebilirler. 128G yazan satıra bak.",
      ],
      [
        "sdb",
        "sdb|16G|ATOLYE USB",
        "Bu, bilgisayarı başlattığımız USB. İçerideki 128 GB diski arıyoruz.",
      ],
      ["nvme0n1", "nvme0n1|128G|BOS-SSD"],
    ],
  },
};
