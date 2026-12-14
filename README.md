# Arch Atölyesi

[**Kurulum provasına başla**](https://kaansavukduran.github.io/archlinux/) · [32 üniteli öğrenme ve geliştirme planı](PLAN.md) · [Kaynaklar](CREDITS.md)
**Ders haritası** kurulum penceresinin üstünde ve masaüstündeki derslerde bulunur. Buradan donanımını tanıyabilir ve 20 menülü Archinstall provasına geçebilirsin. Yan alıştırmaların kayıtları ana kurulumdan ayrıdır. [Sürüm günlüğü](CHANGELOG.md)


**Önce kurulum, sonra masaüstü.** İlk ekranda USB hazırlayacağın işletim sistemini seç. Gerçek USB takmana, dosya indirmene veya parola girmene gerek yok. Seçtiğin yola göre 54–63 adımlık bir kurulum provası ve ardından 9 masaüstü dersi var.

| Başladığın sistem | Prova sırasında açacağın araç |
|---|---|
| Windows x64 | [Rufus](https://rufus.ie/tr/) ile taşınabilir sürüm, aygıt ve ISO seçimi, GPT, yazma kipi |
| macOS | [balenaEtcher](https://etcher.balena.io/) ile işlemciye uygun uygulama, kalıp, hedef ve yazma |
| Ubuntu | [GNOME Diskler](https://wiki.archlinux.org/title/USB_flash_installation_medium#GNOME_Disk_Utility) ile Disk Kalıbı Yazıcısı, hedef ve geri yükleme |

1. USB’yi hazırladığın sistem ile Arch’ı kuracağın x86-64 UEFI bilgisayarı ayırt et. Örnek yedeği aç. Resmî ISO dosyasını bul ve örnek sağlama toplamını karşılaştır.
2. 16 GB boş belleğe yaz. Belleği hedefe tak, örnek bilgisayarda F12 ile açılış menüsüne gir ve USB’den başlat.
3. Geçici sistemde UEFI, Ethernet veya Wi-Fi, saat ve diskleri kontrol et. Komutları yazabilir veya örneğe dokunup Enter’a basabilirsin.
4. `archinstall` ana menüsünde bölümleri sırayla aç. 128 GB boş diski, kullanıcı hesabını ve **Profile > Type > Desktop** altında KDE Plasma, GNOME veya Xfce’yi seç. Özet ekranında hedefi kontrol et. Gerçek otomatik bölümleme seçilen diski silebilir.
5. Bölüm oluşturma, paket yükleme ve açılış günlüğünü incele. Yeniden başlat, USB’yi çıkar ve ada hesabıyla oturum aç.
6. Ağını denetle, masaüstünü öğren, not kaydet, terminali kullan, güncelleme yap ve ilk programını kur.

**Ekrandaki bir sözcüğü ilk kez mi görüyorsun?** Sorunun altındaki mavi açıklamayı aç. Örneğin UEFI, güç düğmesine bastığında bilgisayarın nereden başlayacağını belirleyen programdır. Komuta dokununca yazı kutusu dolar. **Çalıştır** dediğinde aynı adımda cevabı okuyabilirsin. Saat kontrolünde hangi sözcüğün saatin eşitlendiğini gösterdiğini bul. Disk listesinde ad, boyut ve modele bakarak örnek kurulum diskini seç. Yanlış seçimde nedenini göreceksin. Ders için dış bağlantıları açman gerekmez.

Önceki sürümün kayıtları korunur. Ara verirsen sayfayı yenilediğinde kaldığın yerden devam edersin. Farklı USB yolunu denemek için **Baştan başla** seçeneğini kullan. Oturum açtıysan **Uygulamalar > Arch Kurulumu > Kurulumu baştan başlat** yolunu izle.

Bu bağımsız eğitim simülasyonu gerçek Arch Linux çalıştırmaz. Cihazın disklerine, ağına veya paketlerine erişmez. Kurulum adımları özetlenmiştir. Donanım seçimleri eğitim önerisi verir. Üç oturum, panel düzeninin temsili örnekleridir. Komut yorumlayıcısı yalnızca alıştırmalardaki söz dizimini ve sınırlı bir ev klasörünü destekler. Komut örnekleri için terminalde `help` yaz. Gerçek kurulum için [güncel ArchWiki](https://wiki.archlinux.org/title/Installation_guide) ve doğrulanmış bir yedek gerekir.

İlerleme, sanal notlar ve son komutlar tarayıcının yerel depolama alanında saklanır. Parola veya özel bilgi yazma. Site verilerini temizlemek veya gizli pencereyi kapatmak kaydı silebilir. Uygulamalar > Hakkında > Çalışmayı sıfırla ile sıfırdan başla.

## Geliştirme

Node.js 22+ ve Python 3 ile depo kökünde çalıştır.

```sh
node --test
python -m http.server 3090 -d site
```

[Yerel masaüstünü aç](http://localhost:3090/). Tarayıcı testi için Python Playwright ve Chromium bulunan ikinci terminalde `python tests/flow.py` çalıştır. Canlı testi aynı komutun sonuna site adresini ekleyerek çalıştırabilirsin. GitHub Actions, main dalında model testleri ve sözdizimi kontrolünden sonra sadece site klasörünü Pages'e gönderir.
