# Arch Atölyesi geliştirme kaydı

- [kaansavukduran/archlinux](https://github.com/kaansavukduran/archlinux) deposunun `main` dalında çalışılır. [Yayın](https://kaansavukduran.github.io/archlinux/) yalnız `site/` klasörünü sunar.
- 15 Aralık 2026 tarihli bu çalışmanın başlangıcı [4.0.1](https://github.com/kaansavukduran/archlinux/tree/v4.0.1) ve `96a160b` kaydıdır. Yeni kodun sabit başvurusu [v4.1.0](https://github.com/kaansavukduran/archlinux/tree/v4.1.0) etiketidir. Tam kimliği `git rev-parse v4.1.0` ile alabilirsin.
- [Planın](PLAN.md) 32. ünitesindeki güncelleme ve geri yükleme kanıtları [Mezuniyet](https://kaansavukduran.github.io/archlinux/#mezuniyet) bölümüne bağlandı. [Ustalık sınavındaki](https://kaansavukduran.github.io/archlinux/#final) klasör kontrolü ve kısmi yükseltme uyarısı düzeltildi.

## Doğrulama

Yerel model ve arayüz kontrolleri için [README](README.md) içindeki geliştirme komutlarını kullan. 186 Node testi geçti. Chromium’da 320 ve 1440 piksel genişlikte iki bakım turu, onay sırasında sayfanın yenilenmesi ve ilerleme özeti denendi. İki ustalık kurulumu ile yardımsız bakım birlikte mezuniyet verdi. 4.0.1’deki yarım kurulum 4.1’de aynı adımda açıldı. Eski sınav sonuçlarını silme veya yenilemeye zorlama gerekmedi.

Yayın doğrulamasında [GitHub Actions](https://github.com/kaansavukduran/archlinux/actions) içindeki ilgili kaydı ve [canlı sürüm numarasını](https://kaansavukduran.github.io/archlinux/version.mjs) kontrol et. Ardından tarayıcı testlerini Pages adresiyle çalıştır. Her yeni turda son başarılı yayımdan ve güncel `main` durumundan başla.

## Sıradaki açık konu

[Gerçek ortam kontrolleri](COVERAGE.md) içinde canlı Arch ekranları doğrulandı. QEMU konuğu paket aynalarına erişemedi. Sonraki öncelik yalıtılmış bir misafirde saat eşitlemesini, resmî ayna bağlantısını ve paket imzalarını doğrulamak. Yalnız yeni ve boş sanal diskle bir grafik oturumu kur, ISO’yu ayır ve iki açılış arasında test dosyasının, kullanıcı hesabının, ağın ve paketlerin korunduğunu denetle. Simülasyondaki sonuçlar bu denemenin yerini tutmaz.
