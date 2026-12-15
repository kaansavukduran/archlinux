# Arch Atölyesi

[**Kurulum provasına başla**](https://kaansavukduran.github.io/archlinux/) · [32 üniteli öğrenme ve geliştirme planı](PLAN.md) · [Kaynaklar](CREDITS.md)

**4.1** · [Ders haritası](https://kaansavukduran.github.io/archlinux/#dersler) · [Gerçek Arch ekranları](https://kaansavukduran.github.io/archlinux/#gercek-ekranlar) · [Ders kapsamı ve doğrulama sınırları](COVERAGE.md) · [Sürüm günlüğü](CHANGELOG.md)

**İlk kez başlıyorsan** [Bilgisayar nasıl çalışır?](https://kaansavukduran.github.io/archlinux/#temeller) ile başla. Ders haritasında 29 başlık var. Bilgisayarını tanı, örnek donanımı seç, rehberli kurulumu bitir ve masaüstü derslerini sırayla uygula. Sonra aynı işlemleri değişen donanımla [ustalık sınavında](https://kaansavukduran.github.io/archlinux/#final) dene.

**Önce kurulum, sonra masaüstü.** İlk ekranda USB hazırlayacağın işletim sistemini seç. Gerçek USB takmana, dosya indirmene veya parola girmene gerek yok. Seçtiğin yola göre 54–63 adımlık bir kurulum provası ve ardından 9 masaüstü dersi var.

| Başladığın sistem | Prova sırasında açacağın araç |
|---|---|
| Windows x64 | [Rufus](https://rufus.ie/tr/) ile taşınabilir sürüm, aygıt ve ISO seçimi, GPT, yazma kipi |
| macOS | [balenaEtcher](https://etcher.balena.io/) ile işlemciye uygun uygulama, kalıp, hedef ve yazma |
| Ubuntu | [GNOME Diskler](https://wiki.archlinux.org/title/USB_flash_installation_medium#GNOME_Disk_Utility) ile Disk Kalıbı Yazıcısı, hedef ve geri yükleme |

1. USB’yi hazırladığın sistem ile Arch’ı kuracağın x86-64 UEFI bilgisayarı ayırt et. İşlemciyi ve ekran kartını ayrı seç. İlk seçenekle yedeksiz ilerle veya ikinci seçenekte örnek yedeği açıp doğrula. Resmî ISO dosyasını bul ve örnek sağlama toplamını karşılaştır.
2. 16 GB boş belleğe yaz. Belleği hedefe tak, örnek bilgisayarda F12 ile açılış menüsüne gir ve USB’den başlat.
3. Geçici sistemde UEFI, Ethernet veya Wi-Fi, saat ve diskleri kontrol et. Komutları yazabilir veya örneğe dokunup Enter’a basabilirsin.
4. `archinstall` ana menüsünde bölümleri sırayla aç. 128 GB boş diski, kullanıcı hesabını ve **Profile > Type > Desktop** altında KDE Plasma, GNOME veya Xfce’yi seç. Özet ekranında hedefi kontrol et. Gerçek otomatik bölümleme seçilen diski silebilir.
5. Bölüm oluşturma, paket yükleme ve açılış günlüğünü incele. Yeniden başlat, USB’yi çıkar ve ada hesabıyla oturum aç.
6. Ağını denetle, masaüstünü öğren, not kaydet, terminali kullan, güncelleme yap ve ilk programını kur.

**Ekrandaki bir sözcüğü ilk kez mi görüyorsun?** Sorunun altındaki mavi açıklamayı aç. Örneğin UEFI, güç düğmesine bastığında bilgisayarın nereden başlayacağını belirleyen programdır. Komuta dokununca yazı kutusu dolar. **Çalıştır** dediğinde aynı adımda cevabı okuyabilirsin. Saat kontrolünde hangi sözcüğün saatin eşitlendiğini gösterdiğini bul. Disk listesinde ad, boyut ve modele bakarak örnek kurulum diskini seç. Yanlış seçimde nedenini göreceksin. Ders için dış bağlantıları açman gerekmez.

## NVIDIA ile deneme

1. **İşlemcini ve ekran kartını seç** ekranında Intel veya AMD işlemciyi, ardından NVIDIA GeForce veya Dahili grafik + NVIDIA seçeneğini seç. Tam modelini bilmiyorsan **Örnek RTX 4060** ile dene. Windows’ta Başlat’a sağ tıklayıp Aygıt Yöneticisi → Görüntü bağdaştırıcıları bölümünden kartlarını öğrenebilirsin.
2. **Yedek almadan hedef diskteki her şeyi sil ve kur** ilk sırada. Bu karar yedekleme alıştırmasını atlar. Son onayda sadece 128 GB BOS-SSD seçili kalmalı. Gerçekte bu işlem hedef diskin dosyalarını ve işletim sistemini siler.
3. **Profile → Graphics driver** ekranında kartını tekrar değiştirebilirsin. RTX 4060 örneğinde Turing+ yazan satırı seç. GTX 10 serisi ve daha eski kartların provasında Nouveau denenir. İki kartlı bilgisayarda her iki sürücüyü ayrı ayrı kontrol et.
4. Oturum açtıktan sonra Terminal → Komutları keşfet → `lspci -k -d ::03xx` → Çalıştır yolunu izle. **Kernel driver in use** satırı etkin sürücüyü gösterir. RTX 4060 için Turing+ seçtiysen sanal çıktıda `nvidia` görürsün. `pacman -Q nvidia-open` ise ilgili paketin kurulu olup olmadığını gösterir.

## Uygulamalı provalar

Her bağlantı ayrı bir alıştırma açar. Ana kurulumdaki seçimin korunur.

- [Bilgisayar nasıl çalışır?](https://kaansavukduran.github.io/archlinux/#temeller) · Parçaları seçerek bilgisayarı başlat. Windows, Ubuntu ve Arch’ı karşılaştır. Kaydetmeden kapattığında notuna ne olduğunu gör.
- [Kendi bilgisayarını oluştur](https://kaansavukduran.github.io/archlinux/#bilgisayar) · İşlemci, ekran kartı, bellek, anakart, bağlantı ve disklerini seç. Mevcut dosyalara göre hangi noktada durman gerektiğini gör.
- [UEFI ve Secure Boot](https://kaansavukduran.github.io/archlinux/#uefi) · Açılış menüsünü bul, imza hatasını incele, ayarları kaydetmeyi veya geri almayı dene.
- [Anakart menüleri ve açılış sorunları](https://kaansavukduran.github.io/archlinux/#bios) · ASUS, MSI ve Gigabyte örneklerinde USB’yi bul. Açılış sırasını, güvenlik uyarısını, görünmeyen SSD’yi ve Wi-Fi kartını incele.
- [Diski böl ve dosyaları yerleştir](https://kaansavukduran.github.io/archlinux/#diskler) · Bir diskte kök ve ev alanını ayır, sonra ev klasörünü ikinci diske taşı. Açılışta hangi dosyanın nereden okunduğunu kontrol et.
- [Windows’u koruyarak Arch kur](https://kaansavukduran.github.io/archlinux/#cift-acilis) · Disk Yönetimi’nde Windows’a ayrılan alanı küçült. Boş alana Arch kur, iki sistemi de başlat ve Windows dosyanı kontrol et.
- [Linux klasörlerini keşfet](https://kaansavukduran.github.io/archlinux/#klasorler) · Dosya yöneticisini ve terminali birlikte kullan. Bir klasöre tıkla, yolunu oku, notunu terminalden düzenle ve dosyadaki değişikliği gör.
- [Terminalde çalış](https://kaansavukduran.github.io/archlinux/#terminal) · Bash ve Zsh’de dosyaları düzenle, izinleri kontrol et, komutları birbirine bağla. Süreçleri, hizmetleri ve tam sistem güncellemesini dene.
- [Dört masaüstünü dene](https://kaansavukduran.github.io/archlinux/#oturumlar) · KDE Plasma, GNOME, Xfce ve Hyprland oturumlarında uygulamaları aç, pencereleri yerleştir ve çalışma alanlarını değiştir.
- [Oyun, kayıt ve aygıtlar](https://kaansavukduran.github.io/archlinux/#aygitlar) · Steam’de ekran kartına uygun paketi seç ve Proton’u ayarla, OBS ile pencere kaydet, Bluetooth eşleşmesini kontrol et ve yazıcıdan deneme sayfası al.
- [Arch ile bir gün](https://kaansavukduran.github.io/archlinux/#gunluk-isler) · Tarayıcı, kod editörü, müzik ve sohbet uygulamalarını kur. AUR tarifini incele, Flatpak’i dene, sunum yap ve oyunları çalıştır.
- [NVIDIA ve siyah ekran](https://kaansavukduran.github.io/archlinux/#nvidia) · RTX 4060, GTX 1060 ve çift kartlı bir dizüstünde etkin sürücüyü bul, siyah ekranı incele ve sonucu doğrula.
- [Masaüstünü kişiselleştir](https://kaansavukduran.github.io/archlinux/#kisisellestir) · KDE, GNOME ve Hyprland’ı özelleştir. Wayland, X11, terminal, kısayollar, başlangıç uygulamaları, LTS çekirdeği ve bellek kullanımını dene.
- [Güncelleme ve sistem onarımı](https://kaansavukduran.github.io/archlinux/#kurtarma) · İndirme hatasını düzelt, sorunlu paketin önceki sürümünü dene ve açılmayan sistemi USB’den onar. Sonra çalıştığını doğrula.
- [Arızanın nedenini bul](https://kaansavukduran.github.io/archlinux/#ariza) · Belirtileri incele, günlüklerden kanıt topla. Nedeni belirle, güvenli onarımı seç ve sonucu doğrula.
- [Kurulum pratiği ve ustalık sınavı](https://kaansavukduran.github.io/archlinux/#final) · Yeni bir bilgisayarda hedef diski seri numarasından bul. Arızayı gider, Arch’ı kur ve hangi bölümden açıldığını göster.
- [Mezuniyet · Bakım ve kurtarma](https://kaansavukduran.github.io/archlinux/#mezuniyet) · Harici yedeğini doğrula, sistemi güncelle, yeniden başlat ve yanlışlıkla değiştirilmiş bir notu kurtar.

## Kurulumdan sonra

- **Ders haritası** kurulum penceresinin üstünde ve masaüstündeki rehberde bulunur. Dört gerçek ekranı incele, 20 menülü Archinstall provasını kendi sıranla dene. Yan alıştırmalar ayrı bilgisayarlarda çalışır. Geri dönünce ana dersin kaldığı yerden devam eder.
- **Terminal** içinde Komutları keşfet bölümüne bak. Dosya izinleri çalışmasında boşluklu bir adla not yaz, nano ile kaydet, Belgeler’e kopyala ve izinleri denetle. Kopyayı hem less ile hem Dosyalar içinde aç.
- **Günlük kullanım** yedi deney içerir. **Sorunu bul ve çöz** ile sekiz arızayı ve ikinci örneklerini dene. **Elle kurulum ve kurtarma** dört senaryoyu açar. Ardından dört ince ayar ve üç depolama deneyi gelir.
- **Genel sınav · 28 görev** iki farklı bilgisayarda 28’er görev verir. Bir sonraki sınavın diskleri ve dosya adları değişebilir. Sınavda yardım almak o turu alıştırmaya dönüştürür.
- **İlerleme özetim** ile bu cihazın başarı listesini indir, yazdır veya başka bir cihazın özetini ekle. Kişisel dosyalar ve puanlar aktarılmaz. Bu özet çalışma durumunu geri yüklemez.

## Son kurulum provasını nasıl yaparım?

[Ders haritası → Sınavlar → Kurulum pratiği ve ustalık sınavı](https://kaansavukduran.github.io/archlinux/#final) yolunu izle. Bu bölüm hazır USB ile başlar.

1. **Öğreniyorum** ile komutların gerekçesini oku. Kendi bilgisayarını oluşturduysan **Profilimle alıştırma** seçeneği işlemcini, ekran kartını, bellek miktarını ve ağ tercihini kullanır. Kurulum diski ayrı bir örnektir. Yardımlı denemede sınav sonucu değişmez.
2. **Pratik yapıyorum** ile önce AMD ve Plasma kullanan masaüstünü, ardından NVIDIA ve GNOME kullanan dizüstünü kur. İki görevin ilerlemesi ayrı kaydedilir.
3. **Ustalık sınavı** ile iki yeni bilgisayarda diskleri, bağlantıyı ve donanımı incele. Aynı model ve kapasitedeki diskleri seri numarasıyla ayır. Arşivi koru. İlk oturumda hesabını, bağlantını, açılış bölümünü, sürücüyü, paketi ve dosyanı kontrol et. İki türde de yardımsız başarıyla bitirdiğinde **Ustalık 2/2** görünür. Türkçe menü serbest. F1 yardımı veya hazır çözüm o turu alıştırmaya çevirir.
4. [Mezuniyet · Bakım ve kurtarma](https://kaansavukduran.github.io/archlinux/#mezuniyet) bölümünü aç. **Satıra aktar → Enter** ile ilk turu çalış. **Yardımsız dene** ile komutları kendin yaz. Bekleyen paket işlemini iptal edebilirsin. Notunu geri getirdikten sonra bilgisayardaki kopyayı aç ve yedek diskini güvenle ayır. İki ustalık kurulumu ve yardımsız bakım tamamlandığında **Mezuniyet tamamlandı** görünür. İki bölümü istediğin sırada çalışabilirsin.
5. **Gerçek Arch’a geçiş · VirtualBox rehberi** ile istersen x86-64 bir bilgisayarda sekiz adımlık dış çalışmayı izle. Yalnız yeni ve boş bir sanal disk kullan. Kutuları sen işaretlersin. Uygulama VirtualBox’ı çalıştırmaz ve kurulumunu doğrulamaz.

## Kayıt ve güvenlik

Önceki sürümün kayıtları korunur. Ara verirsen sayfayı yenilediğinde kaldığın yerden devam edersin. Farklı USB yolunu denemek için **Baştan başla** seçeneğini kullan. Oturum açtıysan **Uygulamalar > Arch Kurulumu > Kurulumu baştan başlat** yolunu izle.

Bu bağımsız eğitim simülasyonu gerçek Arch Linux çalıştırmaz. Cihazın disklerine, ağına veya paketlerine erişmez. Kurulum adımları özetlenmiştir. Donanım seçimleri eğitim önerisi verir. Rehberli kurulumdaki üç oturum, panel düzeninin temsili örnekleridir. Dört oturumlu alıştırma ayrı bir ortamda açılır. Komut yorumlayıcısı yalnızca alıştırmalardaki söz dizimini ve örnek dosya sistemini destekler. Komut örnekleri için terminalde `help` yaz. Gerçek kurulum için [güncel ArchWiki](https://wiki.archlinux.org/title/Installation_guide) ile kartının uyumluluğunu kontrol et. Saklamak istediğin dosyaları önceden başka bir diske yedekleyip açmayı dene.

İlerleme, sanal notlar ve son komutlar tarayıcının yerel depolama alanında saklanır. Parola veya özel bilgi yazma. Site verilerini temizlemek veya gizli pencereyi kapatmak kaydı silebilir. Uygulamalar > Hakkında > Çalışmayı sıfırla ile sıfırdan başlayabilirsin.

## Geliştirme

Node.js 22+ ve Python 3 ile depo kökünde çalıştır.

```sh
node --test
python -m http.server 3090 -d site
```

[Yerel masaüstünü aç](http://localhost:3090/). Tarayıcı testi için Python Playwright ve Chromium bulunan ikinci terminalde `python tests/flow.py` ve `python tests/academy.py http://localhost:3090/` çalıştır. Canlı testi aynı komutun sonuna site adresini ekleyerek çalıştırabilirsin. GitHub Actions, main dalında model testleri ve sözdizimi kontrolünden sonra sadece site klasörünü Pages'e gönderir.

Uygulamalı bölümlerin tarayıcı testlerini ve ana kuruluma dönüşü topluca denemek için sunucu açıkken depo kökünde çalıştır.

```sh
for test in basics machine firmware bios layout dual explorer consolelab sessions devices apps gpulab custom recovery diagnose capstone mastery graduation links
do
  python "tests/$test.py" http://localhost:3090/ || exit 1
done
```
