# Arch Atölyesi | Sıfırdan kendi sistemine

**Ürün planı • 14 Aralık 2026 • [Uygulamayı aç](https://kaansavukduran.github.io/archlinux/)**

Öğrenci kullandığı işletim sisteminden başlayarak bir kurulum USB’si hazırlayabilsin, verilerini kaybetmeden doğru hedefi seçebilsin ve açılıştan masaüstüne kadar her kararı açıklayabilsin. Oturum açtıktan sonra dosyalarını, programlarını ve güncellemelerini yönetebilsin.

Bu belge hedefin tamamını tarif eder. [README](README.md) o anda denenebilen kapsamı listeler. İlk yayın, aşağıdaki yolun baştan sona kısa bir provasıdır. Sonraki dilimler her konuyu derinleştirir. Gerçek bilgisayara geçmek zorunlu olmaz.

## 1. Tasarım kararı

**14 Aralık kararı.** Kurulumdan önce sanal masaüstü açılmaz. İlk soru USB’nin hangi işletim sistemiyle hazırlanacağıdır. Windows için Rufus, macOS için balenaEtcher, Ubuntu için Disk Kalıbı Yazıcısı kullanılır. Ana yol boş x86-64 UEFI hedefe rehberli kurulumdur. Kurucu içinde masaüstü seçilir. İlk oturumdan itibaren pencereler ve uygulama çubuğu görünür. Ön bilgi sıfır. Terimler kullanıldıkları adımda anlatılır.

| Parça | Karar ve gerekçe | Elenen seçenek |
|---|---|---|
| Açılış | Kaynak işletim sistemi, yedek, ISO, USB, tek seferlik açılış, canlı ortam, archinstall, yeniden başlatma ve ilk oturum. | Tanıtım sayfası ve zorunlu üyelik |
| Ders | Hedef, tek eylem, görünür sonuç ve “neden” açıklaması. Bilinmeyen terim ilk geçtiği yerde çözülür. | Önce uzun sözlük okutma |
| Uygulamalar | Dosyalar, editör ve terminal aynı veriyi okur. Pencere küçültülse de işlem korunur. | Ekran görüntüsü üzerinde ileri düğmeleri |
| Gezinme | Uygulama çubuğu, ders listesi ve kaldığın adım. Telefonda odaktaki pencere öne çıkar. | Dar ekrana küçültülmüş masaüstü |
| Görsel dil | Özgün manzara, belirgin uygulama simgeleri, sade pencere yüzeyleri, sistem yazısı ve komutlarda eş aralıklı yazı. | Resmî dağıtım kimliğini taklit etme |
| Güven | Tarayıcı simülasyonu açıkça adlandırılır. Gerçek disk, parola, kimlik ve cihaz izni istenmez. | Tarayıcının her donanımı doğru algıladığı varsayımı |

**Kurulumda anlama kontrolü.** Öğrenci güç düğmesi, UEFI ve USB sırasını görür. İlk komutunu çalıştırmadan önce terminalin ne yaptığını öğrenir. Açılış, bağlantı, saat ve disk çıktısı bir sonraki adıma geçmeden yorumlanır. Yanlış seçimde ilgili satır açıklanır. Kendi aygıtındaki bilgilerin örnekten farklı olabileceği hatırlatılır. Teknik belgelere girmeden ders tamamlanabilir.

**Örnek ders.** “Bir arkadaşın sana bir not bıraktı. Bilgisayar kapanınca kaybolmasın.” Öğrenci bir not yazar. Kayıttan önce ve sonra bellekte ve diskte kalanları karşılaştırır. Dosyalar'da bulur, terminalde okur. Bir sonraki denemede adı ve konumu değişir. “Kaydet”e basmış olmak tek başına yeterli sayılmaz. Kontrol, doğru yerde doğru içeriğin yeniden açılmasıdır. Boş notta neden kaydedilmediğini açıkla, yazdığını koru.

**Her dersin sözleşmesi.** Ön koşul, tek beceri, görünen başlangıç durumu, örnek, serbest giriş, beklenen sistem değişikliği, en az bir yaygın hata, üç kademeli yardım (nereye bak, neyi karşılaştır, örnek çözüm), güvenli sıfırlama, farklı örnekle bağımsız tekrar, kaynak ve doğrulama tarihi. Yardımlı çözüm “birlikte yaptım” olarak ayrılır. Başarı hızla ölçülmez. Üst üste giriş zorunluluğu yok.

## 2. Kronolojik rota ve ünite kataloğu

Ünite numaraları ilk plandaki konuları izlemek için korunur. Uygulamadaki sıra aşağıdaki gibidir.

1. **Ünite 07–10** ile bilgisayar, yedek, ISO, USB ve canlı ortam. Kaynak sistem hedef mimariyi belirlemez. ARM Mac de x86-64 bilgisayar için USB hazırlayabilir.
2. **Ünite 11–16** ile Archinstall 4.5 menüleri. Disk ve önyükleyici, kullanıcı, grafik ortamı, ağ, zaman, son kontrol ve yükleme. Elle kurulum ikinci turda ayrı bir ileri çalışma olarak planlanır.
3. **Ünite 17–19** ile USB’yi çıkarma, ilk oturum, ağ ve masaüstü. Grafik profili bu noktadan önce kurucuda seçilmiş olur.
4. **Ünite 01–06** ile günlük dosyalar, sistemin mantığı, komutlar ve izinler. **Ünite 20–32** ile uygulama, bakım, ince ayar ve kurtarma.

### Konu listesi

Her satır bir öğrenme ünitesi. Ortadaki işlemler ayrı kısa derslere bölünecek. Son sütundaki başarı örnekleri yeni veriyle ve açık çözüm olmadan denenir.  Güvenli laboratuvar her aşamada serbest.

| No | Öğrenci neyi araştırıyor ve yapıyor? | Bağımsız başarı kanıtı |
|---|---|---|
| 07 | **Benim bilgisayarım hangisi?** Windows Sistem Bilgisi veya Linux lscpu, lspci -k, lsblk ve UEFI bilgisini örneklerle oku. | CPU ile ekran kartını karıştırmadan profil kurar veya bilinmiyor seçer. |
| 08 | **Nereye kuracağım?** Yedek, geri açma denemesi, kurtarma ortamı, sanal makine, ayrı boş disk ve mevcut sistemi koruma. | Sistem diskiyle boş hedef belirsizken kurulumu durdurur. |
| 09 | **Kurulum ortamı**. Resmî ISO, sağlama toplamı ve imzanın farklı amaçları. USB yazma önizlemesi, tek seferlik açılış menüsü, Secure Boot etkisi. | Değiştirilmiş imajı reddeder. USB yazmanın hedefi sileceğini söyler. |
| 10 | **Canlı ortam**. USB'den çalışan geçici sistem, UEFI veya BIOS, ağ kartı, kablo, Wi-Fi, saat, DNS. ip link, iwctl ve timedatectl çıktısını oku. | Bağlantı yok, ad çözülemiyor ve saat yanlış sorunlarını ayırır. |
| 11 | **Kurulum yolları**. Aynı makineyi önce archinstall menülerinden, sonra elle kur. Profil, depolama, kullanıcı, önyükleyici, ağ ve özet. | İki yöntemin aynı sistemde hangi dosyaları oluşturduğunu bulur. |
| 12 | **Disk haritası**. Disk, bölüm, bölüm tablosu, GPT, EFI sistem bölümü, kök ve isteğe bağlı takas. ext4 ile Btrfs farkı. | Verili bölüm haritasında mevcut EFI bölümünü korur. |
| 13 | **Bağlama**. Dosya sistemi oluşturma ile bağlamayı ayır. Kökü /mnt altına, EFI'yi seçilen açılış düzenine bağla. findmnt ve lsblk -f ile kontrol et. | Yanlış yere bağlanmış bölümü düzeltip ağacı doğrular. |
| 14 | **Temel kurulum**. Ayna, pacstrap, base, çekirdek, aygıt yazılımı, CPU mikro kodu, ağ aracı ve editör. genfstab çıktısında UUID. | Eksik ağ paketini ve tekrarlanan fstab satırını yakalar. |
| 15 | **Yeni sisteme gir**. arch-chroot, saat dilimi, sistem saati, Türkçe dil, UTF-8, ana makine adı ve kullanıcı. | Canlı ortam yerine hedef sistemin ayarlarını değiştirir. |
| 16 | **Açılış zinciri**. UEFI, systemd-boot veya GRUB, çekirdek, initramfs, kök ve systemd. Giriş kaydını eşleştir. | Kök kimliği yanlış bir önyükleme girdisini teşhis eder. |
| 17 | **İlk açılış**. Ortamdan çık, bağlı bölümleri kontrol et, USB'yi ayır. Normal kullanıcıyla oturum, sudo ve ağ hizmetini dene. | Canlı ISO'ya tekrar döndüğünü fark edip diskten başlatır. |
| 18 | **Görüntü ve ses**. GPU sürücüsü, Mesa, Wayland/X11, oturum yöneticisi, PipeWire ve çıkış aygıtı. | Siyah ekranda oturum ve sürücü sorunlarını ayırır. |
| 19 | **Masaüstüm**. KDE Plasma, GNOME ve Xfce'de aynı dosyayı bul, uygulama başlat, pencere taşı, çalışma alanı ve ölçek ayarla. | Seçimini ihtiyaçla açıklar, dosyaları bozmadan oturum değiştirir. |
| 01 | **Bilgisayar neyi hatırlar?** İşlemci, bellek, kalıcı disk. Not yaz, kaydet, uygulamayı kapat, tekrar bul. | Kaydedilmiş kopyayı geçici değişiklikten ayırır. |
| 02 | **İşletim sistemi ne yapar?** Uygulama bir dosya ister. Çekirdek, sürücü ve disk görevlerini canlandır. Bir pencereyi ve bir süreci ayrı kapat. | Donmuş uygulamayla kapanmış sistemi ayırır. |
| 03 | **Linux ve Arch nedir?** Çekirdek, GNU araçları, dağıtım, paket deposu ve masaüstünü katmanlara yerleştir. Sabit sürüm ile sürekli güncellemeyi karşılaştır. | Masaüstü değişirken dağıtımın neden aynı kaldığını gösterir. |
| 04 | **Dosyam nerede?** Klasör ağacında /, /home, ~, /etc, /var, /dev ve /mnt keşfi. Gizli dosya, büyük harf, göreli ve tam yol. | Başka klasörden verilen dosyayı bulur ve kopyalar. |
| 05 | **Terminal neden var?** Pencere, kabuk, istem, komut, seçenek, hedef. pwd, ls, cd, cat, mkdir, cp, mv, yardım ve geçmiş. | Grafik arayüzde oluşturduğu dosyayı komutla okur. |
| 06 | **Kim neyi değiştirebilir?** Kullanıcı, grup, root, sudo, okuma/yazma/çalıştırma. ls -l ve izin tablosunu birlikte değiştir. | İzin hatasını herkese yetki vermeden düzeltir. |
| 20 | **Günlük işler**. Tarayıcı, ofis, PDF, arşiv, harici disk, ekran görüntüsü, Türkçe yazı tipleri, yazıcı ve Bluetooth. | Belgeleri arşivler, kopyayı açar ve harici diski güvenle çıkarır. |
| 21 | **Paketler**. pacman arama, depo bilgisi, kurulu paket, dosya sahibi, bağımlılık, kurulum, iptal, kaldırma. | Henüz kurulmamış bir yazılımı bulur ve kurulumu sorguyla doğrular. |
| 22 | **Güncelleme günü**. Arch haberleri, alan, yedek, tam yükseltme, çıktı, .pacnew karşılaştırması, gerekli yeniden başlatma. | Kısmi yükseltmeyi reddeder ve kullanıcı ayarını korur. |
| 23 | **Çalışan sistem**. Süreç, bellek ve disk kullanımı. ps, top, free, df, du, systemctl status, start ve enable. | Şimdi çalışan ama açılışta başlamayan hizmeti düzeltir. |
| 24 | **Bağlantı atölyesi**. NetworkManager, nmcli, IP, ağ geçidi, DNS, zaman, bağlantı profili ve günlük. | Kabloyu değiştirmeden örnek DNS arızasını kanıtlar. |
| 25 | **Sorunu oku**. journalctl -b, önceki açılış, hata metnini ayırma, ArchWiki ve kişisel bilgileri temizlenmiş yardım isteği. | İlk hatayı bulur, tek düzeltme yapar ve yeniden sınar. |
| 26 | **Yedek ve kurtarma**. Ev klasörü, ayar, paket listesi, harici yedek, anlık görüntü, canlı ortamdan hedefi bağlama. | Bozuk ayarı geri yükler ve eski belgenin içeriğini doğrular. |
| 27 | **İnce ayar**. Tema, panel, kısayollar, erişilebilirlik, çoklu ekran, HiDPI ve geri alınabilen kullanıcı ayarları. | Okunamaz ölçekten güvenli varsayılana döner. |
| 28 | **Dizüstü ve performans**. Güç profili, pil, uyku, kapak, takas, zram, SSD TRIM. Tek değişkenle ölçüm yap. | Varsayımsal hız vaadi vermeden önce/sonra değerlerini karşılaştırır. |
| 29 | **Yazılım kaynakları**. Resmî depo, Flatpak izinleri ve AUR. PKGBUILD metnini oku, kaynağı belirsiz paketi reddet. | İncelenmemiş betiği çalıştırmadan güvenilir seçimi açıklar. |
| 30 | **İleri depolama**. LUKS, Btrfs alt birimleri, ayrı /home, çift açılış, Windows kurtarma anahtarı ve ortak EFI. | Yedeği veya kurtarma bilgisi eksikse gerçek kurulumu erteler. |
| 31 | **Kendi iş akışın**. Yönlendirme, boru, grep, basit kabuk betiği, zamanlayıcılar, yapılandırma geçmişi ve alternatif pencere yöneticileri. | Günlükten hata özeti çıkarır ve ayarını geri alır. |
| 32 | **Mezuniyet**. Bilinmeyen profil, boş sanal disk, sürpriz arıza, güncelleme ve kurtarma. İsteğe bağlı gerçek x86-64 sanal makinede bağımsız tekrar. | Açılış, bağlantı, kullanıcı, masaüstü, dosya, tam güncelleme ve geri yükleme kanıtlarını sunar. |

## 3. Kişiye göre rota

Önce “Bilmiyorum” her alanda geçerli olsun. Örnek bilgisayarla devam etmek öğrenmeyi engellemez. Kullanıcıya Windows'ta Başlat > Sistem Bilgisi > Sistem Özeti ve Bileşenler > Görüntü adımlarını göster. Linux'ta yalnız okuma yapan çıktılardan alan seçtir. Ham rapor, seri numarası, ağ parolası ve kurtarma anahtarı toplama. Tarayıcıda cihaz uyumluluğu garantisi verme.

| Gözlem | Yönlendirme | Güvenlik kontrolü |
|---|---|---|
| x86-64 Intel veya AMD | UEFI sanal makineyle başla. Fiziksel CPU için uygun intel-ucode veya amd-ucode konusunu aç. | Sanal konukta mikro kodu ana makine yönetir. |
| ARM, Apple Silicon, 32 bit veya mimari bilinmiyor | Tarayıcıda örnek makine. Standart Arch ISO yolunu fiziksel hedefte durdur. | Ayrı projeleri resmî x86-64 ile karıştırma. |
| UEFI ve boş NVMe / SATA | GPT ve EFI sistem bölümü, kök, bağlama noktaları. Aygıt adlarını her görevde değiştir. | Model, boyut, bölüm ve bağlama noktası birlikte doğrulanır. |
| Windows, BitLocker, mevcut EFI veya çok disk | Önce yalıtılmış VM. İleri derste var olanı koruma ve kurtarma hazırlığı. | Mevcut EFI'yi biçimlendirme. Güvenlik ayarlarını otomatik değiştirme. |
| Eski BIOS, RAID, karma disk veya belirsiz denetleyici | Özel açılış dersi ya da uzman incelemesi. | UEFI reçetesini aynen uygulama. |
| Intel/AMD grafik, NVIDIA veya hibrit | Tam model ve ilgili ArchWiki sayfasıyla sürücü matrisi, ikinci ekran ve uyku deneyi. | Tek sürücüyü bütün modellere dayatma. |
| Wi-Fi, Ethernet, dizüstü, düşük kaynak | Canlı ortamdaki ağla kurulu servis farkını göster. Hafif oturumu ölçerek denet. | RAM miktarından kesin masaüstü kararı üretme. |

**Üç ayrı çalışma düzeyi.** Önce GitHub Pages üzerinde deterministik simülasyon. Sonra kullanıcının bilgisayarında yalıtılmış, ana disk aktarımı ve paylaşılan klasörleri kapalı, silinebilir x86-64 VM. En son isteğe bağlı gerçek cihaz kontrol listesi. VM çalıştırılamıyorsa dersler simülasyonda tamamlanabilsin. Terminal Kadıköy'deki i686 v86 laboratuvarı resmî Arch x86-64 ISO'sunun doğrulaması sayılamaz.

## 4. Uygulama ve yayın sırası

Tek geliştirici varsayımıyla sıralı çalışma. Rol adları öneridir. Yeni ekip, bütçe ve tarih taahhüdü yok. İlk dilimdeki süre, içerik düzeltme ve test emeği ayrı kaydedildikten sonra sonraki dilimin benzer ders sayısı ve yeni simülasyon sayısıyla tahmini yenilenir. Gerçek cihaz, kullanıcı testi ve içerik incelemesi bekleme süresini ayrıca etkiler.

| Dilim ve ön koşul | Teslim | Kabul ve sorumlu rol |
|---|---|---|
| A • boş depo | Tarayıcı masaüstü, tek paylaşılan sistem, ilk not, profil, basitleştirilmiş kurulum, oturum seçimi, terminal, paket işlemi ve ilerleme. | Geliştirici temiz profilden tüm yolu ve yanlış seçimleri test eder. Pages'teki aynı akışı tekrarlar. |
| B • A | 01–06 ayrıntılı dersler, dosya ağacı, süreç ve izin modeli, sözlük, ipucu ve yardımsız tekrar. | Eğitim editörü yeni başlayan birinin notu başka klasörde bulabildiğini gözler. |
| C • B | 07–11 donanım sihirbazı, ISO ve ağ senaryoları, archinstall ekranları. | Linux inceleyicisi bilinmeyen donanım, ARM, Wi-Fi ve çift disk vakalarını sınar. |
| D • C | 12–17 elle kurulum, bağlama, chroot, servis, önyükleyici, geri yükleme noktaları. | İnceleyici güncel ISO ile boş VM'de tekrarlar. Eksik fstab, yanlış kök ve çıkarılmamış ISO öyküleri doğru sonuç verir. |
| E • D | 18–22 üç masaüstünde görev eşliği, günlük uygulamalar ve güncelleme laboratuvarı. | Test sorumlusu üç oturumda da aynı belgenin ve paketlerin korunduğunu görür. |
| F • E | 23–26 ağ, günlük, servis, kurtarma ve arıza bankası. | Öğrenci rastgele bir arızanın belirtisini, nedenini ve işlem sonrası kanıtını kaydeder. |
| G • F | 27–32 ileri ayarlar, isteğe bağlı VM rehberi, bağımsız sınav ve ilerleme aktarımı. | Ürün sahibi ve Linux inceleyicisi yeni bir profilin baştan sona denemesini değerlendirir. |

### İlk sürümün dosya ve test planı

1. `tests/*.test.mjs` içinde iptal, kalıcılık, yanlış disk, doğrulanmamış komut ve izin sınamalarını yaz. Önce eksik davranışın testi durdurduğunu gör.
2. `site/model.mjs` içinde sahte sistem ve komut yorumlayıcısını kur. Gerçek komut çalıştırma, ağ isteği, eval veya cihaz erişimi yok. Öğrencinin yazdığını metin olarak göster.
3. `site/app.mjs` dersleri sistemdeki kanıta bağlar. `site/index.html` ve `site/style.css` masaüstünü taşır. Grafik kaynakları yereldir. Pencereyi kapatmak veriyi silmez. Tarayıcı saklama alanı kapalıysa açık uyarı göster.
4. Test verisiyle komut ve arayüzün aynı dosyayı gördüğünü karşılaştır. Güncelleme ve kurulum iptalinde önceki durumu doğrula. Yeni, dönmüş ve dar ekran kullanıcılarını ayrı dene.
5. GitHub Actions yalnızca testten geçen `site/` dizinini Pages'e yollar. Canlı alt dizinde modüllerin yüklenmesini, ilk görevi ve yenilemeyi kontrol et. Hata varsa son sağlam sürüme yeni geri alma commit'iyle dön. İlk yayında önceki sürüm yoksa düzeltme yayımla.

### Kalite kontrolü ve bakım

- Derslerin kilidi düğme sayısıyla açılmaz. Uygun birden fazla çözüm kabul edilir. Kullanıcı serbest çalışmadan dersine dönebilir. Tekrarlar iki kez sayılmaz. İleride 1, 3, 7, 16, 35 gün aralıklı tekrar ve taşınabilir kayıt ekle.
- Masaüstü tarayıcılarında Chromium, Firefox ve Safari, ayrıca gerçek Android ve iOS hedeflenir. Dar dikey ekran, yatay ekran, ekran klavyesi, %200 büyütme, yalnız klavye, ekran okuyucu ve azaltılmış hareket ayrı test kayıtlarıdır. Emülasyon ayrı işaretlenir.
- Bir aceminin duraksadığı ilk sözcüğü, yanlışlıkla gerçek diske geçtiğini düşündüğü anı ve yardım almadan bitirdiği görevi izinli gözlemle kaydet. Çocuklarla deneme yapılacaksa veli onayı ve gözetimi kullan. İsim, cihaz raporu ve komut geçmişini sunucuya yollama.
- Riskli yanlış öğrenme işaretleri yanlış diskin kabul edilmesi, kısmi yükseltmenin başarı sayılması ve sahte çıktının gerçek ölçüm sanılmasıdır. Bunlardan biri görülürse ilgili dersi yayınlama. Geliştirici model testini, içerik editörü açıklamayı düzeltir.
- Her yeni kurulum dersi ve önemli ISO değişiminde kaynak tarihi, mimari, kullanılan paketler, beklenen sonuç ve gerçek VM test kaydını yenile. Üçüncü taraf depolarını güvenilir varsayma. Yeni sürümde eski yerel kaydı örnek veriyle göç ettir. Gizli tarama ve site verisini temizlemenin etkisini açıkla.

### Terminal Kadıköy davranış incelemesi

[İncelenen sürüm](https://github.com/kaansavukduran/terminalkadikoy/tree/a6f8863) içinde `src/term/session.ts:1698` girişi denetler. `src/shell/commands/distro.ts:131–171` yetki ve onaydan sonra kurulu paket durumunu değiştirir. `src/ui/app.ts:238–245` sonuçla yardım ve defteri günceller. `tests/distro.test.ts:36–56` içindeki normal örnekte izinli tree kurulumu sorguda görünür, yetkisiz istek hata döndürür. Referansın yedi dağıtım testi yerelde geçti. Kaynak yolu statik olarak incelendi. Gerçek Arch paketi kurulmadı. Burada ders ilerlemesi ayrı bir modelde sonuca bağlanacak. Terminal Kadıköy kodu, görselleri ve parola istemi taşınmayacak.

### Başvuru kaynakları

14 Aralık 2026 kontrolü. Örnekler eğitim amaçlıdır. Gerçek kurulumda güncel belgeleri yeniden aç.

- [Kurulum](https://wiki.archlinux.org/title/Installation_guide) ve [archinstall](https://wiki.archlinux.org/title/Archinstall)
- [Mikro kod](https://wiki.archlinux.org/title/Microcode), [NetworkManager](https://wiki.archlinux.org/title/NetworkManager), [masaüstleri](https://wiki.archlinux.org/title/Desktop_environment)
- [Genel öneriler](https://wiki.archlinux.org/title/General_recommendations), [pacman](https://wiki.archlinux.org/title/Pacman), [sistem bakımı](https://wiki.archlinux.org/title/System_maintenance)
