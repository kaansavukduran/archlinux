# Arch Atölyesi

[**Sanal masaüstünü aç**](https://kaansavukduran.github.io/archlinux/) · [32 üniteli öğrenme ve geliştirme planı](PLAN.md) · [Kaynaklar](CREDITS.md)

İlk sürümde 12 Türkçe ders var. Not Defteri'ni aç, kısa bir not yaz ve **Kaydet** düğmesine bas. **Derse dön** ile nedenini öğren, ardından **Sonraki ders** ile ilerle. Pencereyi kaybedersen uygulama çubuğundaki kitap simgesine bas. Sol köşedeki menüden tüm uygulamaları açabilirsin.

1. Not yaz, kaydet ve geçici belleğin kalıcı diskten farkını dene.
2. Çekirdeği tanı, örnek donanım seç ve boş sanal diske kurulum provası yap.
3. Yeniden başlat, ağa bağlan ve Plasma, GNOME veya Xfce düzenlerini karşılaştır.
4. Terminalde notunu oku, tam güncelleme yap, tree paketini kur, bir klasör ve dosya kopyası oluştur.

Bu bağımsız eğitim simülasyonu gerçek Arch Linux çalıştırmaz. Cihazın disklerine, ağına veya paketlerine erişmez. Kurulum adımları özetlenmiştir. Donanım seçimleri eğitim önerisi verir. Üç oturum, panel düzeninin temsili örnekleridir. Komut yorumlayıcısı yalnızca alıştırmalardaki söz dizimini ve sınırlı bir ev klasörünü destekler. Komut örnekleri için terminalde `help` yaz. Gerçek kurulum için [güncel ArchWiki](https://wiki.archlinux.org/title/Installation_guide) ve doğrulanmış bir yedek gerekir.

İlerleme, sanal notlar ve son komutlar tarayıcının yerel depolama alanında saklanır. Parola veya özel bilgi yazma. Site verilerini temizlemek veya gizli pencereyi kapatmak kaydı silebilir. Uygulamalar > Hakkında > Çalışmayı sıfırla ile sıfırdan başla.

## Geliştirme

Node.js 22+ ve Python 3 ile depo kökünde çalıştır.

```sh
node --test
python -m http.server 3090 -d site
```

[Yerel masaüstünü aç](http://localhost:3090/). Tarayıcı testi için Python Playwright ve Chromium bulunan ikinci terminalde `python tests/flow.py` çalıştır. Canlı testi aynı komutun sonuna site adresini ekleyerek çalıştırabilirsin. GitHub Actions, main dalında model testleri ve sözdizimi kontrolünden sonra sadece site klasörünü Pages'e gönderir.
