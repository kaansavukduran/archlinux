# Arch Atölyesi’nde neyi deneyebilirsin?

[Atölyeyi aç](https://kaansavukduran.github.io/archlinux/) · [Ders haritası](https://kaansavukduran.github.io/archlinux/#dersler) · [Öğrenme planı](PLAN.md) · [Sürüm günlüğü](CHANGELOG.md)

İlk kez başlıyorsan USB belleği hazırlayacağın bilgisayarın işletim sistemini seç. **Ders haritası → Bilgisayarımı tanı** bölümünde işlemci, bellek ve ekran kartı bilgilerini nerede bulacağını öğren. **Kaldığım yere dön** ile kuruluma devam et. İlk oturumdan sonra masaüstü derslerini yap. Sonra serbest provada aynı kararları ipuçlarını azaltarak yeniden dene.

Tarayıcıdaki işlemler örnek bilgisayarları değiştirir. Uygulama kendi bilgisayarının disklerini incelemez. Gerçek parola veya kurtarma anahtarı yazma. Bir diskin içeriğini ve silme iznini doğrulayamıyorsan kurulumu durdur.

## Plandaki hedeflerin karşılığı

| Aşama | Atölyede yapabileceklerin | Sınır |
|---|---|---|
| Hazırlık ve yedek | Windows, macOS veya Ubuntu örneğinde donanımı tanı. Yedeksiz kurulumu seç veya yedekten fotoğrafı aç, notla karşılaştır, geri yükle. Aynı boydaki iki diskte bilgi yetersizse dur. | Donanım önerileri girdiğin bilgilere dayanır. Saklamak istediğin dosyaların ayrı kopyasını gerçek kurulumdan önce kontrol et. |
| Ekran kartı | Intel veya AMD işlemciyle Intel, AMD, NVIDIA ya da hibrit grafik seç. Sürücüyü değiştirmeyi ve terminalden denetlemeyi dene. | NVIDIA örnekleri RTX 4060 ve GTX 1060 ile sınırlı. Gerçek kartın [sürücü desteğini](https://wiki.archlinux.org/title/NVIDIA#Installation) ve hibrit dizüstünde [PRIME](https://wiki.archlinux.org/title/PRIME) gereksinimlerini ayrıca incele. |
| USB ve ilk açılış | Rufus, balenaEtcher veya Disk Kalıbı Yazıcısı ile kaynak dosyayı ve hedef belleği ayır. USB’den açılan geçici ortamda ağı, saati ve diskleri incele. | Üreticinin açılış tuşu, USB aracının sürümü, kablosuz ağın ve aygıtların adları değişebilir. Gerçek indirme ve imza doğrulaması ayrı işlemlerdir. İndirme kontrolünde **İmzayı da kontrol edelim** bölümünü aç. Beş ayrı alıştırmada farklı açılış tuşu, güvenli açılış, UEFI ve Wi-Fi hatalarını ele al. |
| Archinstall | Rehberli yolda kurulumu sırayla öğren. Serbest provada 20 ana menü satırını incele, ayarları farklı sırayla değiştir, eksik bilgi ve uyarıları ayır. Özette fazladan disk varsa geri dön. | Güvenlik alıştırmasındaki ek disk özellikle yerleştirildi. Gerçek kurucuda bu uyarıyı bekleme. LVM ile disk alanı yönetimi tanıtılır. Şifreleme denemesinde örnek bir anahtar kullanılır. |
| Masaüstü ve terminal | Dokuz derste dosya kaydet, yeniden aç ve paket yönetimini dene. Terminalde dosya izinlerini incele. Plasma, GNOME ve Xfce örneklerinde belgeyi düzenle, arşivle ve USB’deki kopyayı aç. | Yan alıştırmalar kendi örnek bilgisayarlarında çalışır. Gerçek masaüstündeki uygulamalar kurduğun paketlere bağlıdır. Terminal sınırlı bir komut kümesini tanır. |
| Günlük bakım | Depo, Flatpak ve AUR seçeneklerini karşılaştır. Sekiz alıştırmada Wi-Fi, ağ geçidi ve DNS sorunlarını ayır, hizmetleri ve günlükleri incele, disk alanını ölç, yedeği geri yükle, ayar değişikliklerini birleştir ve oturumu düzelt. | Çıktılar ve duyurular eğitim örnekleridir. Gerçek güncellemeden önce [güncel Arch haberlerini](https://archlinux.org/news/) kontrol et. |
| Elle kurulum ve kurtarma | ext4 ve Btrfs ile ayrı düzenler dene. Bölümleri bağla, sistemi kur, açılış kaydını denetle. Değişen disk adıyla tekrar dene ve yanlış kök kaydını onar. | Bu yol metin oturumuna kadar gider. Çift açılışta hangi bölümleri koruyacağını öğrenebilirsin. Gerçek bir Windows diskini bölme ve şifreli disk kurtarma ayrıca çalışılmalı. |
| İnce ayarlar ve özel diskler | İkinci ekranı genişlet, hatalı ayardan geri dön, kulaklığın mikrofonunu çalıştır, güç tüketimini karşılaştır. Sıkıştırılmış bellek ve SSD bakımını denetle. Üç depolama çalışmasında örnek şifreli diski aç, ayrı yedeği sınayıp Windows bölümlerini koru. | Değerler ve diskler örnektir. Gerçek kurtarma anahtarı girme. |

## Kendi başına yapabildiğini nasıl anlarsın?

1. Yardımsız denemede daha önce görmediğin disk adlarını ve ağ bilgilerini oku. Hangi veriyi koruyacağını ve hangi durumda duracağını açıkla.
2. **Genel sınav · 28 görev** bölümünde dizüstü ve masaüstü sınavlarını ayrı ayrı tamamla. Her birinde **en az 85/100** al, her bölümden puan kazan ve kritik hatadan kaçın. Yanlış diski onaylamak denemeyi durdurur. Hazır çözümü açtığın tur alıştırma sayılır.
3. [Kurulum pratiği ve ustalık sınavında](https://kaansavukduran.github.io/archlinux/#final) önce **Öğreniyorum** ile hazır USB’den başlayarak adımları gör. **Pratik yapıyorum** ile iki sabit bilgisayarı dene. **Ustalık sınavı** için hedef disk ve donanım değişir. Hangi diski koruyacağını seri numarası ve bölüm etiketiyle belirle. Canlı ortamda ağ veya saat sorununu gider. Kurulumdan sonra oturumu ve açılan kök bölümü doğrula. Her iki bilgisayar türünde de yardımsız bitir.
4. [Mezuniyette](https://kaansavukduran.github.io/archlinux/#mezuniyet) ayrı bir kopyayı doğrula ve bağlantısını güvenle kes. Örnek Arch haberini incele. Tam güncellemeyi onayla, kurulu ve çalışan çekirdeği karşılaştır. Yeniden başlattıktan sonra çalışan sürümü tekrar oku. Sonraki gün yanlışlıkla üzerine yazdığın notu geri getir ve içeriğini aç. Yardımsız başarı ve iki ustalık profili birlikte mezuniyet sağlar. Başka cihazdan aktarılan özet puan kazandırmaz.
5. Bir hafta sonra başka bir örnekte aynı işleri tekrarla. Kurduğun paketi, yaptığın değişikliği ve işe yaradığını gösteren çıktıyı açıklayabilmen önemli.

## Gerçek Arch ile ne karşılaştırıldı?

[Gerçek Arch ekranlarını aç](https://kaansavukduran.github.io/archlinux/#gercek-ekranlar) ve görüntünün üstündeki düğmelerle satırları büyüt.

QEMU, bilgisayar içinde ayrı bir bilgisayar çalıştırır. Bu ortamda Arch Linux açılış ekranı, UEFI ve disk sorguları, Archinstall 4.5-1 ana menüsü ve eksik ayar uyarıları görüntülendi. Örneğin boş sanal disk `vda` olarak göründü ve model alanı boştu. Bir başka bilgisayarda aynı adı aramak yanlış hedef seçmene yol açabilir.

Kurucu `--offline --dry-run` ile açıldı. Bu deneme ağ ve güncelleme ön kontrollerini atladı. Diske kurulum yapılmadı. Sınavdaki sanal makine kontrol listesi kişisel kaydındır. Atölye dışarıdaki kurulumu ölçemez. Sadece telefonla çalışanlar da simülasyonu tamamlayabilir.

### 4.1 için canlı ortam kontrolü

15 Aralık 2026’da aynı ISO ile yeni, ayrı bir 18 GiB QEMU diski kullanıldı. [Sürüm sorgusunda](site/maintenance-kernel.png) çalışan çekirdek `7.3.6-arch1-2`, kurulu paket `linux 7.3.6.arch1-2` olarak göründü. [Dosya karşılaştırmasında](site/maintenance-compare.png) kopyalama, üzerine yazma ve geri yükleme sonrasında `cmp` çıkış kodları sırasıyla 0, 1 ve 0 oldu. Bu denemede iki geçici klasör kullanıldı. Tarayıcıdaki harici disk bir eğitim örneğidir.

Konuk sistem IP adresi aldı. Saat eşitlenmedi ve iki paket aynasına HTTPS bağlantısı kurulamadı. Paket imzası denetimleri açık kaldı. Bu denemede gerçek paket güncellemesi, diske kurulum veya kurulan sistemin yeniden açılması doğrulanmadı.

## Hangi doğrulamalar kaldı?

- **Gerçek kurulum** için yalnızca silinebilir sanal disklerin bağlı olduğu ayrı makinelerde Plasma, GNOME ve Xfce’yi kurup kurulum kalıbını ayırmak, iki kez açmak, dosya, paket, ağ ve oturumu kontrol etmek. Her yeni kurulum kalıbında ekranları ve varsayılanları tekrar karşılaştırmak.
- **Kullanıcı denemesi** için daha önce Linux kullanmamış beş kişiyle ilk kullanım ve bir hafta sonra tekrar. Hedef, en az dört kişinin UEFI’nin görevini açıklayıp değişen hedefi bulması ve beşinin de belirsiz diskte durması. Henüz bu gözlemler yapılmadı.
- **Cihaz ve erişilebilirlik** için gerçek telefonlar, farklı tarayıcılar, ekran okuyucu, fiziksel Wi-Fi, ekran kartı ve uyku davranışını ayrıca sınamak. Sanal makinenin kablolu bağlantısı fiziksel Wi-Fi deneyimini göstermez.

Gerçek kurulumu düşünüyorsan [resmî indirmeyi](https://archlinux.org/download/) ve [güncel kurulum adımlarını](https://wiki.archlinux.org/title/Installation_guide) incele. İlk gerçek deneme için kişisel dosyaların ve fiziksel disklerin bağlanmadığı yalıtılmış bir sanal makine seç.

## Uygulamalı provaların sınırları

- **UEFI ve Secure Boot** · İki örnek bilgisayar kullanılır. Açılış tuşları ve menü adları üreticiye göre değişir. BitLocker kurtarma anahtarı bulunamıyorsa alıştırmada ayar değiştirmeden çıkarsın.
- **NVIDIA ve siyah ekran** · Örnek kart ve çekirdek sürümleriyle çalışırsın. Kendi kartında sürücü ve paket desteği ayrıca kontrol edilir.
- **Windows’u koruyarak Arch kur** · 512 GiB kapasiteli bir UEFI bilgisayarda EFI bölümü korunur. Bu bağımsız alıştırma, ana dersin boş diske kurulumunu değiştirmez.
- **Dört masaüstünü dene** · Her uygulama tek pencere açar. Hyprland kısayollarında sanal Super tuşu kullanılır. Ana kurulum için Plasma, GNOME ve Xfce seçenekleri korunur.
- **Oyun, kayıt ve aygıtlar** · Örnek oyun ve cihazlar kullanılır. Gerçek hesap açılmaz, ekran veya ses kaydı alınmaz, bilgisayarına cihaz bağlanmaz.
- **Güncelleme ve sistem onarımı** · Üç örnek arıza ve kısaltılmış çıktılar kullanılır. Bir paketi geri almanın diğer paketlere etkisi gerçek sistemde ayrıca araştırılmalıdır.
- **Bilgisayar nasıl çalışır?** · Örnek düzenleyicide otomatik kaydetme kapalı. Gerçek Arch USB’si önce metin ekranı açar.
- **Kendi bilgisayarını oluştur** · Örnek modeller kullanılır. Profil bir uyumluluk garantisi vermez. Rehberli kurulum ayrı bir 128 GiB deneme diskinde yapılır.
- **Anakart menüleri ve açılış sorunları** · Menüler örnek modellerden uyarlanmıştır. Kendi cihazında tuşu ve yolu modelin belgesinden doğrula.
- **Diski böl ve dosyaları yerleştir** · Boyutlar GiB olarak yuvarlanır. Diskin doluysa boş bir deneme diski ekleyebilirsin. Şifreleme örnek bir anahtar kullanır.
- **Linux klasörlerini keşfet** · İki pencere aynı örnek klasöre bakar. Sistem dosyaları örnektir. Yazma ev dizini ve belirli geçici dosyalarla sınırlıdır.
- **Terminalde çalış** · Terminal ve klasör keşfi aynı dosyaları paylaşır. İki kabuğun temel söz dizimi, belirli komutlar ve örnek hizmetler desteklenir. Gerçek komut çalıştırılmaz.
- **Arch ile bir gün** · Yazılım merkezi bu atölyeye özgü bir örnek panel. Hesap açılmaz. Görüntü, yazdırma ve oyun çıktıları örnektir.
- **Masaüstünü kişiselleştir** · Ayarlar yalnızca örnek masaüstünde uygulanır. Bellek değerleri simülasyondur. Hyprland kısayolları ayar dosyasına bağlıdır.
- **Arızanın nedenini bul** · On farklı arıza karışık sırayla gelir. Komutlar seçilebilir, çıktılar kısaltılmış örneklerdir.
- **Kurulum pratiği ve ustalık sınavı** · Deney ortamı belirli donanım, komut ve arızaları canlandırır. İki modun ilerlemesi ayrı tutulur. F1 yardımını veya çözümü açtığın tur alıştırmaya dönüşür. VirtualBox rehberindeki sekiz adımı kendin işaretlersin. Dış çalışmanın tamamlanması sınav başarısı sağlamaz.
- **Mezuniyet** · Simülasyonda yedeğin üzerine hatalı dosya yazılması engellenir. Gerçek `cp` aynı korumayı sağlamayabilir. Başarılı son ustalık denemesinin bilgisi varsa yalnız örnek klasör adı ve masaüstü aktarılır. Çalışma kendi dosya ve paket durumunu kullanır.
