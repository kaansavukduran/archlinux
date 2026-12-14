// Coordinates refer to the original 1280 × 800 QEMU screen, never to a device.
const slides = [
  {
    id: "welcome",
    tab: "İlk ekran",
    title: "Bilgisayar benden ne bekliyor?",
    intro:
      "Kurulum dosyası açıldı. Yazılar durunca son satıra bak. Bu siyah ekranda komut yazarak bilgisayara ne yapacağını söylersin.",
    caption:
      "Arch Linux 7.3.6-arch1-2 (tty1)\narchiso login: root (automatic login)\n[…]\nroot@archiso ~ #",
    clue: "Sondaki #, burada yönetici olarak komut verebildiğini gösterir. root bu hesabın, archiso ise geçici sistemin adı. Tüm bu kısmı bilgisayar yazar. ~, hesabın kendi klasörü demek.",
    zones: [
      ["Komut satırı", 0, 230, 345, 70],
      ["Oturum", 0, 0, 354, 80],
      ["Bağlantı yardımı", 0, 115, 596, 112],
    ],
    alt: "Arch kurulum ortamında ilk konsol. Otomatik oturum ve komut bekleyen satır görünüyor.",
    ask: "lsblk komutu bağlı diskleri listeler. Bu satıra hangi kısmı yazarsın?",
    choices: [
      [
        "root@archiso ~ # lsblk",
        "Satırın başındaki renkli yazıyı bilgisayar zaten yazdı. Yalnızca yapmasını istediğin işi yaz.",
      ],
      [
        "lsblk",
        "Doğru. lsblk yazıp Enter’a bastığında diskleri listeler. Hiçbirini değiştirmez.",
      ],
      [
        "Windows parolamı",
        "automatic login, oturumun kendiliğinden açıldığı anlamına gelir. Burada parola istenmiyor.",
      ],
    ],
    correct: 1,
  },
  {
    id: "lsblk",
    tab: "Diskler",
    title: "Sanal diski nasıl bulurum?",
    intro:
      "Bu kez kurulum dosyası sanal DVD’de. Örnekte bilgisayara tek bir boş 74 GB sanal disk bağladık. Her bilgisayarın listesi farklı olabilir.",
    caption:
      "root@archiso ~ # cat /sys/firmware/efi/fw_platform_size\n64\nroot@archiso ~ # lsblk -o NAME,SIZE,MODEL\nNAME   SIZE  MODEL\nloop0    1G\nsr0    1.2G  QEMU DVD-ROM\nvda     74G",
    clue: "64, açılış yazılımının bit sayısı. Disk boyutu SIZE sütununda. loop0 bir dosyayı disk gibi gösterir. sr0 sanal DVD. vda, bu makinenin sanal diski. MODEL boş olabilir. Gerçekte diskin boşluğunu yalnız ad ve boyuta bakarak anlayamazsın.",
    zones: [
      ["Disk satırları", 0, 285, 350, 107],
      ["UEFI sonucu", 0, 248, 459, 50],
    ],
    alt: "UEFI sorgusu ve lsblk çıktısı. Üç aygıtın adı, boyutu ve varsa modeli gösteriliyor.",
    ask: "Hangi satır bu örnekte bağladığımız 74 GB diske ait?",
    choices: [
      [
        "loop0 · 1G",
        "Bu bir dosyayı disk gibi gösteren aygıt. Boyutu 1G. Aradığımız diskin boyutu 74G.",
      ],
      [
        "sr0 · 1.2G",
        "QEMU DVD-ROM, kurulum dosyasını taşıyan sanal DVD. Onu kurulum hedefi olarak seçmeyiz.",
      ],
      [
        "vda · 74G",
        "Evet. vda adı ve 74G boyutu bu örnekteki sanal diski tanımlıyor. Emin olmadığın gerçek diske hiçbir şey yazma.",
      ],
    ],
    correct: 2,
  },
  {
    id: "menu",
    tab: "Menü",
    title: "Seçimimi nerede göreceğim?",
    intro:
      "archinstall, ayarlarını soran kurulum programı. Solda ok tuşlarıyla bir satıra gelirsin. Sağda o ayarın özeti görünür. Enter seçeneği açar. Altta kullanabileceğin tuşlar yazar.",
    caption:
      "Archlinux\nArchinstall language   │ Language: English (100%)\nLocales\nMirrors and repositories\nDisk configuration\n[…]\nSave configuration\nInstall\nAbort\n\n↑ Up   ↓ Down   ^c Reset   esc Cancel\n/ Search   ^q Quit   f1 Show/Hide help",
    clue: "Archinstall language kurucunun dili, Locales kurulacak sistemin dil ve bölge ayarlarıdır. En altta Search arama, Show/Hide help yardımı açma ve kapatma demek. ^q, Ctrl ile Q tuşlarına birlikte basmak anlamına gelir.",
    zones: [
      ["Seçilen ayar", 0, 27, 461, 93],
      ["Menü listesi", 0, 36, 246, 355],
      ["Kısayollar", 435, 742, 210, 58],
    ],
    alt: "Archinstall ana menüsü. Solda Archinstall language, sağda English seçimi ve altta tuş yardımı görünüyor.",
    ask: "Kısayollar bölümünü incele. Kurucudan çıkmadan yardım panelini hangi tuşla açarsın?",
    choices: [
      [
        "F1",
        "Doğru. F1 sağ tarafta tuşların görevlerini gösterir. Tekrar F1 ile paneli kapatabilirsin.",
      ],
      [
        "Ctrl + Q",
        "Quit, kurucudan çıkmak anlamına gelir. En altta Show/Hide help yazısının yanına bak.",
      ],
      [
        "/",
        "Bu tuş arama yapar. Yardım için Show/Hide help satırındaki tuşa bak.",
      ],
    ],
    correct: 0,
  },
  {
    id: "missing",
    tab: "Uyarılar",
    title: "Kuruluma hazır mıyım?",
    intro:
      "Install satırına geldik. Henüz onay vermedik. Eksik ayarlar ve uyarılar sağ tarafta göründü. Önce başlıkları, sonra altlarındaki satırları oku.",
    caption:
      "Missing configurations:\n- Disk configuration\n- Either root-password or at least 1 user with sudo privileges must be specified\n\nWarnings:\n- No network configuration selected. Network will need to be set up manually on the installed system.",
    clue: "Missing configurations başlığı zorunlu eksikleri gösterir. Hedef disk ve yönetici erişimi eksik. Bu ders için ada hesabına yönetici izni vereceğiz. Warnings altındaki ağ uyarısı, kurulumdan sonra bağlantıyı kendin ayarlaman gerekebileceğini söyler.",
    zones: [
      ["Eksikler", 241, 34, 381, 69],
      ["Ağ uyarısı", 241, 100, 448, 54],
      ["Install satırı", 0, 313, 256, 82],
    ],
    alt: "Install seçildiğinde çıkan özet. Eksik disk ve yönetici yapılandırması, ayrıca yeni sistemin ağ ayarı hakkında uyarı var.",
    ask: "Bu ekranda önce hangi iki eksiği gidermelisin?",
    choices: [
      [
        "Menü dili ve saat",
        "Bunlar değiştirilebilir ayarlar. Zorunlu olanlar Missing configurations başlığının altında.",
      ],
      [
        "Disk seçimi ve yönetici erişimi",
        "Doğru. Disk configuration ve Authentication bölümlerine dön. İlk oturumda internete bağlanmak için Network configuration ayarını da gözden geçir.",
      ],
      [
        "Yalnızca ağ bağlantısı",
        "Ağ satırı Warnings başlığında. Ağ ayarını yapmak üstteki iki zorunlu eksiği çözmez.",
      ],
    ],
    correct: 1,
  },
];
export function mountReal(container, { state, save, exit, complete }) {
  const from = slides.findIndex((x) => x.id === state.startAt);
  delete state.startAt;
  state.index =
    from >= 0
      ? from
      : Number.isInteger(state.index) && slides[state.index]
        ? state.index
        : 0;
  state.passed = slides.map((_, i) => state.passed?.[i] === true);
  const count = () => state.passed.filter(Boolean).length;
  function render() {
    const i = state.index,
      d = slides[i],
      solved = state.passed[i];
    const total = count();
    container.innerHTML = `<section class="reallab" aria-label="Gerçek Arch ekranları">
   <div class="realbar"><button data-exit>← Geri dön</button><b>Gerçek Arch ekranları</b><span>${total} / 4 doğru</span></div>
   <nav aria-label="İncelenecek ekranlar">${slides.map((entry, n) => `<button data-tab="${n}" ${n === i ? 'aria-current="step"' : ""}>${state.passed[n] ? "✓" : n + 1} · ${entry.tab}</button>`).join("")}</nav>
   <div class="realbody">
   <div class="realintro"><h1 tabindex="-1">${d.title}</h1><p>${d.intro}</p></div>
   <div class="realframe">
   <div class="realtools" role="group" aria-label="Görüntüde incele">${d.zones.map(([label], n) => `<button data-zone="${n}">${label}</button>`).join("")}<button data-zone="-1">Tüm ekran</button></div>
   <div class="realview" tabindex="0" role="region" aria-label="Ekran görüntüsü. Kaydırmak için ok tuşlarını kullan."><img width="1280" height="800" alt="${d.alt}" src="${new URL("./real-" + d.id + ".png", import.meta.url).href}"></div>
   <div class="realzoom"><span>Görüntüyü kaydırabilirsin.</span><button data-scale="-1" aria-label="Görüntüyü küçült">−</button><output></output><button data-scale="1" aria-label="Görüntüyü büyüt">+</button></div>
   <details><summary>İlgili satırları metin olarak oku</summary><pre>${d.caption}</pre></details>
   </div>
   <div class="realquiz"><h2>${d.ask}</h2>${d.choices.map(([label], n) => `<button data-choice="${n}" ${solved && d.correct === n ? 'class="realok"' : ""}>${solved && d.correct === n ? "✓ " : ""}${label}</button>`).join("")}
   <p class="realfeedback" role="status">${solved ? d.choices[d.correct][1] : ""}</p>
   <details><summary>Bu satırlar ne anlatıyor?</summary><p>${d.clue}</p></details>
   <button class="realnext" ${solved ? "" : "hidden"}>${total === 4 ? "4 ekranı da çözdün · Geri dön" : "Sıradaki soruya geç →"}</button></div>
   <div class="realsource">Arch Linux 2026.12.01 · Archinstall 4.5-1 <details><summary>Bu görüntüler nasıl alındı?</summary><p>QEMU, bilgisayarın içinde ayrı bir bilgisayar çalıştırır. Resmî Arch Linux kurulum dosyasını bu sanal bilgisayarda açtık. Bunlar o ekrandan alınan görüntüler. Kurucuyu çevrimdışı deneme kipinde açtık. Diske kurulum yapmadık. Gerçek bilgisayarında aygıt adları ve seçenekler değişebilir.</p></details></div>
   </div></section>`;
    const el = (sel) => container.querySelector(sel);
    const all = (sel) => container.querySelectorAll(sel);
    const view = el(".realview"),
      img = el(".realview img");
    let zoom = 1,
      zone = 0;
    function position(n, dir = 0) {
      const width = view.clientWidth;
      const [_, x, y, w, h] = d.zones[n] || ["", 0, 0, 1280, 800];
      zone = n;
      const min = Math.min(1, width / 1280);
      zoom = dir
        ? Math.max(min, Math.min(3, zoom + dir * 0.5))
        : n === -1
          ? min
          : Math.max(1.25, Math.min(2, width / w));
      img.style.width = 1280 * zoom + "px";
      view.style.height =
        (n === -1
          ? Math.min(500, 800 * zoom)
          : Math.max(110, Math.min(380, h * zoom))) + "px";
      view.scrollLeft = x * zoom;
      view.scrollTop = y * zoom;
      el("output").textContent = Math.round(zoom * 100) + "%";
      all("[data-zone]").forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          b.dataset.zone === String(n) ? "true" : "false",
        ),
      );
      all("[data-scale]").forEach(
        (b) =>
          (b.disabled =
            Number(b.dataset.scale) > 0 ? zoom === 3 : zoom === min),
      );
    }
    position(0);
    img.onerror = () => {
      el(".realframe details").open = true;
      el(".realzoom span").textContent =
        "Görüntü açılamadı. Metni aşağıda okuyabilirsin.";
    };
    all("[data-zone]").forEach(
      (b) => (b.onclick = () => position(+b.dataset.zone)),
    );
    all("[data-scale]").forEach(
      (b) => (b.onclick = () => position(zone, +b.dataset.scale)),
    );
    el("[data-exit]").onclick = exit;
    all("[data-tab]").forEach(
      (b) =>
        (b.onclick = () => {
          state.index = +b.dataset.tab;
          render();
        }),
    );
    el(".realnext").onclick = () => {
      if (count() === slides.length) return exit();
      state.index = slides
        .map((_, n) => (i + 1 + n) % slides.length)
        .find((n) => !state.passed[n]);
      render();
    };
    all("[data-choice]").forEach(
      (b) =>
        (b.onclick = () => {
          const a = Number(b.dataset.choice);
          const correct = d.correct === a;
          const feedback = el(".realfeedback");
          feedback.textContent = d.choices[a][1];
          feedback.classList.toggle("retry", !correct);
          if (correct && !state.passed[i]) {
            state.passed[i] = true;
            b.classList.add("realok");
            b.textContent = "✓ " + d.choices[a][0];
            el(".realbar span").textContent = count() + " / 4 doğru";
            el('[aria-current="step"]').textContent = "✓ · " + d.tab;
            el(".realnext").hidden = false;
            if (count() === 4) {
              el(".realnext").textContent = "4 ekranı da çözdün · Geri dön";
              complete("real");
            }
            save();
          }
          feedback.scrollIntoView({ block: "nearest" });
        }),
    );
    save();
    el("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  render();
}
