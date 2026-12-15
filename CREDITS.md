# Kaynak ve lisans kaydı

13 Aralık 2026 tarihinde kontrol edildi. Arch Atölyesi bağımsız bir eğitim projesidir. Arch Linux tarafından yayımlanmaz veya desteklenmez.

| Varlık | Kaynak, hazırlayan ve kullanım | Durum |
|---|---|---|
| Manzara, simgeler, bilgisayar çizimi | Bu proje için Codex ile yazılan özgün Canvas ve SVG kodu. site/art.mjs ve site/computer.svg. | TAMAM · Harici resim, logo veya simge paketi dağıtılmıyor. |
| Yazılar | Cihazın system-ui ve monospace aileleri | TAMAM · Yazı tipi dosyası dağıtılmıyor. |
| Eğitim yöntemi | [Terminal Kadıköy](https://github.com/kaansavukduran/terminalkadikoy/tree/a6f8863), Kaan Savukduran, MIT. Davranış referansı. | TAMAM · Kaynak kod veya varlık aktarılmadı. |
| Teknik bilgi | [ArchWiki](https://wiki.archlinux.org/), topluluk yazarları. [Kaynak listesi](PLAN.md) | TAMAM · Özgün Türkçe ders metinleri ve bağlantılar. Wiki metni ve ekranları kopyalanmadı. |

## Kurulum provası • 14 Aralık 2026

- [Arch Linux indirmeleri](https://archlinux.org/download/), [USB hazırlama](https://wiki.archlinux.org/title/USB_flash_installation_medium) ve [kurulum rehberi](https://wiki.archlinux.org/title/Installation_guide).
- [Rufus](https://rufus.ie/tr/) ve [balenaEtcher](https://etcher.balena.io/) indirme seçenekleri.
- [Archinstall 4.5 ana menüsü](https://github.com/archlinux/archinstall/blob/4.5/archinstall/lib/global_menu.py), [kurulum sırası](https://github.com/archlinux/archinstall/blob/4.5/archinstall/scripts/guided.py) ve [masaüstü profilleri](https://github.com/archlinux/archinstall/tree/4.5/archinstall/default_profiles/desktops).
- Ürün adları ve temsili sistem simgeleri yalnızca seçenekleri tanıtmak içindir. Atölye hiçbir sağlayıcının resmî uygulaması değildir. Örnek ekranlar, simgeler ve eğitim kodu bu proje için yazıldı. Kurucu kodu ve haricî simge paketi dağıtılmıyor.


## Gerçek Arch ekranları

14 Aralık 2026’da bu proje için alınan dört özgün QEMU ekran kaydı, `site/real-*.png`. Kaynak [Arch Linux 2026.12.01 x86-64 kalıbı](https://archive.archlinux.org/iso/2026.12.01/), Linux 7.3.6-arch1-2 ve [Archinstall 4.5](https://github.com/archlinux/archinstall/tree/4.5). Görsellerdeki programların adları ve çıktıları ilgili projelere aittir.

- [Sürüm kaydı](https://archlinux.org/releng/releases/2026.12.01/) ile karşılaştırılan SHA256 değeri `f8afaefe7db7f33017f6b510526f565867b4482977c68e8b2d3b6471f274f468`.
- ISO’nun ayrı imzası doğrulandı. [Arch indirme sayfası](https://archlinux.org/download/) üzerinden karşılaştırılan imzacı anahtarı `3E80 CA1A 8B89 F69C BA57 D98A 76A5 EF90 5444 9A5C`. Yerel anahtar halkasında imzacının kimliğine ayrıca güven verilmedi.
- QEMU ve OVMF, boş 74 GiB VirtIO disk ve sanal DVD kullanıldı. İlk terminal, UEFI ve disk sorguları, ana menü ve eksik ayarlara odaklanma gösterilir. `archinstall --offline --dry-run` ağ ön kontrollerini atlar. Kurulum başlatılmadı. Masaüstü ekranları eğitim için oluşturulmuş temsillerdir.

## Donanım ve paketler

15 Aralık 2026 tarihinde kontrol edilen teknik kaynaklar. Yeni bir görsel, yazı tipi veya yazılım kütüphanesi eklenmedi.

- Archinstall 4.5 için [görüntü sürücülerinin adları](https://github.com/archlinux/archinstall/blob/4.5/archinstall/lib/hardware.py) ve [KDE Plasma seçenekleri](https://github.com/archlinux/archinstall/blob/4.5/archinstall/default_profiles/desktops/plasma.py).
- ArchWiki’de [NVIDIA](https://wiki.archlinux.org/title/NVIDIA#Installation), [PRIME](https://wiki.archlinux.org/title/PRIME), [konsol klavye düzeni](https://wiki.archlinux.org/title/Installation_guide#Set_the_console_keyboard_layout_and_font) ve [NVIDIA sürücü desteği değişikliği](https://archlinux.org/news/nvidia-590-driver-drops-pascal-support-main-packages-switch-to-open-kernel-modules/).
- [Arch paket dizini](https://archlinux.org/packages/). Sanal terminaldeki paket sürümleri eğitim amaçlı örnektir.

## Uygulamalı provalar

- **UEFI ve Secure Boot** · [ArchWiki açılış yönergeleri](https://wiki.archlinux.org/title/Installation_guide#Boot_the_live_environment) ve [Microsoft BitLocker kurtarma](https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview).
- **NVIDIA ve siyah ekran** · [NVIDIA](https://wiki.archlinux.org/title/NVIDIA), [Nouveau](https://wiki.archlinux.org/title/Nouveau), [PRIME](https://wiki.archlinux.org/title/PRIME) ve [çekirdek parametreleri](https://wiki.archlinux.org/title/Kernel_parameters).
- **Windows’u koruyarak Arch kur** · [ArchWiki çift açılış](https://wiki.archlinux.org/title/Dual_boot_with_Windows), [EFI bölümü](https://wiki.archlinux.org/title/EFI_system_partition), [systemd-boot](https://wiki.archlinux.org/title/Systemd-boot), [Microsoft birim küçültme](https://learn.microsoft.com/en-us/windows-server/storage/disk-management/shrink-a-basic-volume) ve [BitLocker](https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/faq).
- **Dört masaüstünü dene** · [KDE Plasma](https://wiki.archlinux.org/title/KDE), [GNOME](https://wiki.archlinux.org/title/GNOME), [Xfce](https://wiki.archlinux.org/title/Xfce) ve [örnek Hyprland ayarları](https://github.com/hyprwm/Hyprland/blob/main/example/hyprland.lua).
- **Oyun, kayıt ve aygıtlar** · [Steam](https://wiki.archlinux.org/title/Steam), [Vulkan](https://wiki.archlinux.org/title/Vulkan), [OBS](https://wiki.archlinux.org/title/Open_Broadcaster_Software), [PipeWire](https://wiki.archlinux.org/title/PipeWire), [Bluetooth](https://wiki.archlinux.org/title/Bluetooth) ve [CUPS](https://wiki.archlinux.org/title/CUPS).
- **Güncelleme ve sistem onarımı** · [Pacman](https://wiki.archlinux.org/title/Pacman), [paketi geri alma](https://wiki.archlinux.org/title/Downgrading_packages), [chroot](https://wiki.archlinux.org/title/Chroot) ve [mkinitcpio](https://wiki.archlinux.org/title/Mkinitcpio).
- **Bağımsız kurulum sınavı** · [Arch kurulum kılavuzu](https://wiki.archlinux.org/title/Installation_guide), [Archinstall](https://archinstall.archlinux.page/) ve [ilk kurulumdan sonra](https://wiki.archlinux.org/title/General_recommendations).
- **Bilgisayar nasıl çalışır?** · [Arch Linux](https://wiki.archlinux.org/title/Arch_Linux), [açılış sırası](https://wiki.archlinux.org/title/Arch_boot_process) ve [çekirdek](https://wiki.archlinux.org/title/Kernel).
- **Kendi bilgisayarını oluştur** · [Arch için gereksinimler](https://wiki.archlinux.org/title/Installation_guide), [donanım](https://wiki.archlinux.org/title/Hardware) ve [kablosuz ağ](https://wiki.archlinux.org/title/Network_configuration/Wireless).
- **Anakart menüleri ve açılış sorunları** · [ASUS Secure Boot](https://www.asus.com/support/faq/1049829/), [ArchWiki USB ile açılış](https://wiki.archlinux.org/title/Installation_guide#Boot_the_live_environment) ve [kablosuz ağ](https://wiki.archlinux.org/title/Network_configuration/Wireless).
- **Diski böl ve dosyaları yerleştir** · [Bölümleme](https://wiki.archlinux.org/title/Partitioning), [dosya sistemleri](https://wiki.archlinux.org/title/File_systems), [dm-crypt](https://wiki.archlinux.org/title/Dm-crypt) ve [EFI bölümü](https://wiki.archlinux.org/title/EFI_system_partition).
- **Linux klasörlerini keşfet** · [Linux dosya hiyerarşisi](https://man.archlinux.org/man/file-hierarchy.7) ve [dosya izinleri](https://wiki.archlinux.org/title/File_permissions_and_attributes).
- **Terminalde çalış** · [Kabuk](https://wiki.archlinux.org/title/Command-line_shell), [systemd](https://wiki.archlinux.org/title/Systemd), [dosya izinleri](https://wiki.archlinux.org/title/File_permissions_and_attributes) ve [pacman](https://wiki.archlinux.org/title/Pacman).
- **Arch ile bir gün** · [Arch paketleri](https://archlinux.org/packages/), [yay](https://aur.archlinux.org/packages/yay), [Visual Studio Code](https://aur.archlinux.org/packages/visual-studio-code-bin), [Spotify Flatpak](https://github.com/flathub/com.spotify.Client/blob/master/com.spotify.Client.json), [Steam](https://wiki.archlinux.org/title/Steam) ve [Wine](https://wiki.archlinux.org/title/Wine).
- **Masaüstünü kişiselleştir** · [KDE](https://wiki.archlinux.org/title/KDE), [GNOME](https://wiki.archlinux.org/title/GNOME), [Hyprland Lua](https://github.com/hyprwm/Hyprland/blob/main/example/hyprland.lua), [Wayland](https://wiki.archlinux.org/title/Wayland), [otomatik başlatma](https://specifications.freedesktop.org/autostart-spec/latest/), [çekirdek](https://wiki.archlinux.org/title/Kernel) ve [zram](https://wiki.archlinux.org/title/Zram).
- **Arızanın nedenini bul** · [Genel sorun giderme](https://wiki.archlinux.org/title/General_troubleshooting), [DNS](https://wiki.archlinux.org/title/Domain_name_resolution), [pacman](https://wiki.archlinux.org/title/Pacman), [GDM](https://wiki.archlinux.org/title/GDM), [systemd-boot](https://wiki.archlinux.org/title/Systemd-boot), [NVIDIA](https://wiki.archlinux.org/title/NVIDIA/Troubleshooting) ve [sistem yedeği](https://wiki.archlinux.org/title/System_backup).
- **Ustalık sınavı ve sanal makine** · [Arch kurulum rehberi](https://wiki.archlinux.org/title/Installation_guide), [Archinstall](https://wiki.archlinux.org/title/Archinstall), [lsblk](https://man.archlinux.org/man/lsblk.8.en), [findmnt](https://man.archlinux.org/man/findmnt.8.en), [Arch Linux’u VirtualBox içinde çalıştırma](https://wiki.archlinux.org/title/VirtualBox/Install_Arch_Linux_as_a_guest) ve [VirtualBox](https://www.virtualbox.org/).
- **Mezuniyet** · [Arch sistem bakımı](https://wiki.archlinux.org/title/System_maintenance), [pacman](https://man.archlinux.org/man/pacman.8.en), [uname](https://man.archlinux.org/man/uname.1.en), [cp](https://man.archlinux.org/man/cp.1.en) ve [cmp](https://man.archlinux.org/man/cmp.1.en).

### Mezuniyet ekran kayıtları

15 Aralık 2026 tarihli [çekirdek](site/maintenance-kernel.png) ve [karşılaştırma](site/maintenance-compare.png) kayıtları bu ders için QEMU 10.0.13 ile alındı. Aynı imzası doğrulanmış Arch Linux 2026.12.01 x86-64 kalıbının SHA256 özeti yeniden kontrol edildi. OVMF, iki sanal işlemci, 3072 MiB bellek ve yeni 18 GiB disk kullanıldı. İki PNG de özgün 1280 × 800 ekranı içerir. [Karşılaştırma ve sınırlamalar](COVERAGE.md) bölümünde ayrıntılar var.
