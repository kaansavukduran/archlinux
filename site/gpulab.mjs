// These are prerecorded, shortened examples. No typed input is executed or saved.
const pci = "lspci -k -d ::03xx";
const entries = {
  rtx: ["RTX 4060", "Eksik modül", "NVIDIA#Installation"],
  gtx: ["GTX 1060", "Açılış ayarı", "Nouveau"],
  hybrid: ["Çift kart", "PRIME", "PRIME#PRIME_render_offload"],
};
const prompt = "[ada@arch ~]$ ";
const output = (cmd, value) => prompt + cmd + "\n" + value;
const task = (title, help, output, action, kind = "tty") => ({
  title,
  help,
  output,
  kind,
  ...(typeof action === "string" ? { command: action } : { choices: action }),
});
const rtxCard =
  "01:00.0 VGA compatible controller: NVIDIA Corporation AD107 [GeForce RTX 4060]";
const gtxCard =
  "01:00.0 VGA compatible controller: NVIDIA Corporation GP106 [GeForce GTX 1060]";
const readCard = (name, driver) =>
  output(pci, name + (driver ? "\n    Kernel driver in use: " + driver : ""));
const check = "pacman -Q linux nvidia-open nvidia-utils";
const install = "sudo pacman -Syu nvidia-open nvidia-utils";
const params = "cat /proc/cmdline";
const root = "root=UUID=2c1094aa-3208-41a5-9aa3-2fa27b567d82 rw";
const resolution =
  "Giriş ekranında örnek ada hesabına girdin. Terminali açarak etkin sürücüyü sorgula. Gerçek parola yazma.";
const startup = [
  task(
    "Görüntü gelmiyor",
    "Örnek bilgisayar açıldı ama giriş ekranı siyah. Kabloyu ve monitör girişini kontrol ettin. Önce Ctrl + Alt + F3 ile metin ekranına geçmeyi dene. Buna TTY denir. Bu provada aşağıdaki düğmeyi kullan.",
    "▁",
    [
      ["tty", "Ctrl + Alt + F3"],
      [
        "format",
        "Kurulumu baştan başlat",
        "Dur. Yeniden kurmak verilerini silebilir. Siyah ekranın nedenini henüz öğrenmedik.",
      ],
    ],
    "black",
  ),
  task(
    "Yazıyla oturum aç",
    "TTY açıldı. Linux çalışıyor. Gerçekte login satırına kullanıcı adını, ardından parolanı yazarsın. Parolan ekranda görünmez. Burada tek dokunuşla örnek oturumu aç.",
    "Arch Linux 7.3.8-arch1-1 (tty3)\n\narch login: ▌",
    [["login", "ada ile örnek giriş yap"]],
  ),
  task(
    "Linux kartı görüyor mu?",
    "lspci bilgisayardaki aygıtları listeler. -d ::03xx görüntü aygıtlarını seçer. -k etkin sürücüyü gösterir. Komuta dokunup Çalıştır’ı seç veya satıra kendin yaz.",
    "arch login: ada\nPassword:\nLast login: Mon Dec 14 18:12:08 on tty3",
    pci,
  ),
];
function scenes(s) {
  if (s.active === "rtx")
    return [
      ...startup,
      task(
        "Çekirdeği tanı",
        "Kart görünüyor. Kernel driver in use satırı çıkmadı. Bu kartı kullanan bir sürücü görünmüyor. Çekirdek, Linux’un donanımı yöneten parçası. Sürümünü öğren.",
        readCard(rtxCard),
        "uname -r",
      ),
      task(
        "Sürücü dosyası var mı?",
        "Burada standart linux çekirdeği çalışıyor. Modül, çekirdeğin sonradan yükleyebildiği bir parçadır. modinfo ile NVIDIA modülünün bu çekirdek için bulunup bulunmadığına bak.",
        output("uname -r", "7.3.8-arch1-1"),
        "modinfo nvidia",
      ),
      task(
        "Hangi paket eksik?",
        "Module not found, modül dosyasının bulunamadığını söylüyor. pacman -Q kurulu paketleri sorgular. Sürücü modülünün ve yardımcı programların paketlerini karşılaştır.",
        output("modinfo nvidia", "modinfo: ERROR: Module nvidia not found."),
        check,
      ),
      task(
        "Kanıtı değerlendir",
        "linux yüklü, çalışan sürümle eşleşiyor. nvidia-utils yardımcı programları içerir. Bu örnekte RTX 4060 için gereken çekirdek modülünü hangi paket sağlar?",
        output(
          check,
          "linux 7.3.8.arch1-1\nerror: package 'nvidia-open' was not found\nnvidia-utils 620.85.02-1",
        ),
        [
          [
            "legacy",
            "nvidia-open-lts",
            "Bu paket linux-lts içindir. Kullandığın çekirdeğin paket adı linux.",
          ],
          ["module", "nvidia-open"],
          [
            "helpers",
            "Yalnız nvidia-utils",
            "Yardımcılar zaten kurulu. Listeye tekrar bak. Hangi paketin yanında was not found yazıyor?",
          ],
        ],
      ),
      task(
        "Birlikte güncelle",
        "Bu sanal makinede ağ, disk alanı ve Arch duyuruları kontrol edildi. sudo yönetici izni ister. pacman -Syu tüm sistemi günceller ve belirtilen paketleri kurar. Bu seçim yalnızca bu örneğin kartı ve çekirdeği içindir.",
        "RTX 4060 · linux\nnvidia-open    —\nnvidia-utils   620.85.02-1",
        install,
      ),
      task(
        "İşlemi onayla",
        "Kurulum listesini oku. Y, yes yani evet demek. Gerçekte beklemediğin bir paket veya çakışma varsa iptal edip araştır.",
        output(
          install,
          ":: Synchronizing package databases...\n:: Starting full system upgrade...\nPackages (2) nvidia-open-620.85.02-3\n             nvidia-utils-620.85.02-1\n\n:: Proceed with installation? [Y/n]",
        ),
        [
          ["approve", "Y · Kur"],
          ["cancel", "n · İptal et"],
        ],
      ),
      task(
        "Yeni sürücüyü yükle",
        "Paket işlemi hatasız bitti. Gerçek bilgisayarda açık dosyalarını kaydedip diğer oturumları kontrol et. Bu örnekte başka oturum yok. Sanal bilgisayarı yeniden başlat.",
        "(1/2) reinstalling nvidia-utils\n(2/2) installing nvidia-open\n:: Running post-transaction hooks...\n(1/1) Updating module dependencies...",
        "systemctl reboot",
      ),
      task(
        "Giriş ekranı geldi",
        "Siyah ekranın yerinde artık kullanıcı seçimi var. Masaüstüne geç. Etkin sürücüyü de kontrol edeceğiz.",
        "ada",
        [["open", "Oturum aç"]],
        "login",
      ),
      task("Sürücüyü doğrula", resolution, "", pci, "desktop"),
      task(
        "Hangi satır kanıt?",
        "Paket kurulmuş olsa bile bilgisayar o sürücüyü kullanmayabilir. Hangi bilgi bu kartın şu anda kullandığı sürücüyü gösteriyor?",
        readCard(rtxCard, "nvidia"),
        [
          [
            "package",
            "nvidia-open kurulu",
            "Paket bilgisayarda bulunabilir. Etkin sürücüyü öğrenmek için Kernel driver in use satırına bak.",
          ],
          ["driver", "Kernel driver in use: nvidia"],
        ],
        "desktop",
      ),
    ];
  if (s.active === "gtx")
    return [
      ...startup,
      task(
        "Eski kartı tanı",
        "GTX 1060, Pascal neslinden. Turing+ için olan nvidia-open bu kartı desteklemez. Bu bilgisayarda açık kaynaklı Nouveau ve Mesa kullanılıyordu. Son açılışta hangi ayarların verildiğini oku.",
        readCard(gtxCard),
        params,
      ),
      task(
        "Görüntü neden kesildi?",
        "nomodeset, çekirdeğin görüntü ayarı yapmasını engeller. Nouveau bu özelliğe ihtiyaç duyar. Arkadaşın geçen sefer açılışa nomodeset eklemiş. Önce tek açılış için neyi denersin?",
        output(params, root + " nomodeset"),
        [
          ["kms", "nomodeset olmadan başlat"],
          [
            "new",
            "nvidia-open kur",
            "Kartın Pascal neslinden. Turing+ sürücüsü bu kartı desteklemez. Önce son değişikliği geri al.",
          ],
        ],
      ),
      task(
        "Açılış menüsünü yakala",
        "Bu örnekte systemd-boot adlı açılış programı ve düzenlenebilir bir menü var. Açılış sırasında Boşluk tuşunu basılı tutmak menüyü gösterir. Diğer bilgisayarlarda yöntem değişebilir.",
        "systemd-boot · arch.conf\nEditor enabled",
        [["menu", "Yeniden başlat ve Boşluk’a bas"]],
      ),
      task(
        "Bu açılışı düzenle",
        "Arch Linux satırındayken e tuşu geçici düzenlemeyi açar. Bu işlem tek başına diskteki dosyayı değiştirmez.",
        "▸ Arch Linux\n  Reboot Into Firmware Interface",
        [["edit", "e · Satırı düzenle"]],
        "boot",
      ),
      task(
        "Sadece bir sözcüğü kaldır",
        "Gerçek menüde yön tuşları ve silme tuşuyla düzenlersin. Burada kaldıracağın parçayı seç. root= Linux’un hangi bölümde olduğunu bildirir.",
        root + " nomodeset▌",
        [
          [
            "root",
            "root=UUID=…",
            "Bu adresi çıkarırsan sistem kendi dosyalarını bulamayabilir. Örneği değiştirmedik. Yalnızca görüntü ayarını kaldır.",
          ],
          ["remove", "nomodeset"],
        ],
        "boot",
      ),
      task(
        "Değişikliği dene",
        "Adres ve rw kaldı. Enter ile bu kez yeni satırı kullan. Bu değişiklik yalnızca bir açılış boyunca geçerli.",
        root + "▌",
        [["boot", "Enter · Başlat"]],
        "boot",
      ),
      task("Masaüstü geri geldi", resolution, "", pci, "desktop"),
      task(
        "Değişiklik kalıcı mı?",
        "nouveau artık etkin. Menüdeki tek seferlik değişiklik bir sonraki açılışta kaybolur. Kalıcı kaydın örnek kopyasını incele.",
        readCard(gtxCard, "nouveau"),
        [
          [
            "stop",
            "Böyle bırak",
            "Bir sonraki açılışta eski satır kullanılır. Aynı sorun tekrar yaşanabilir.",
          ],
          ["persist", "Açılış kaydını incele"],
        ],
        "desktop",
      ),
      task(
        "Kalıcı ayarı düzelt",
        "Bu örnekte EFI bölümü /boot altında, ayarlar arch.conf içinde. Dosyanın önceki kopyası saklandı. Gerçek cihazlarda konum ve yöntem değişebilir. Hangi değişiklik çalıştığını doğruladığın satırla eşleşiyor?",
        "/boot/loader/entries/arch.conf\n\ntitle   Arch Linux\nlinux   /vmlinuz-linux\ninitrd  /initramfs-linux.img\noptions " +
          root +
          " nomodeset",
        [
          ["save", "options satırından yalnızca nomodeset’i çıkar ve kaydet"],
          [
            "drop",
            "options satırını kaldır",
            "Tüm satır giderse kök bölümün adresi de gider. Yalnızca nomodeset sözcüğünü çıkar.",
          ],
        ],
        "desktop",
      ),
      task(
        "Dosyadan yeniden başlat",
        "Örnek dosya kaydedildi. Bu kez menüye müdahale etmeden açılmasını bekle.",
        "options " + root,
        [["check", "Tekrar başlat ve oturum aç"]],
        "desktop",
      ),
      task(
        "Sonucu sınayalım",
        "Masaüstü tekrar açıldı. Bu açılıştaki ayarları da oku.",
        "",
        params,
        "desktop",
      ),
      task(
        "Neyi doğruladın?",
        "Bu açılışta menüyü düzenlemedin. Yeni satırı öncekiyle karşılaştır.",
        output(params, root),
        [
          ["clear", "nomodeset artık yok, bölüm adresi duruyor"],
          [
            "lost",
            "Bölüm adresini kaybettik",
            "root=UUID= ile başlayan bölüm hâlâ satırda.",
          ],
        ],
        "desktop",
      ),
    ];
  const amd = s.cpu === "amd";
  const onboard = amd ? "AMD Radeon Graphics" : "Intel UHD Graphics";
  const both =
    "00:02.0 VGA compatible controller: " +
    onboard +
    "\n    Kernel driver in use: " +
    (amd ? "amdgpu" : "i915") +
    "\n01:00.0 3D controller: NVIDIA Corporation AD107M [GeForce RTX 4060 Laptop GPU]\n    Kernel driver in use: nvidia";
  return [
    task(
      "Oyun hangi kartta çalışıyor?",
      "Bu örnek dizüstünde iki kart var. Masaüstü açık ama deneme uygulaması yavaş. Terminalde önce hangi kartların hangi sürücülerle çalıştığını gör. Komuta dokunup Çalıştır’ı seçebilirsin.",
      "",
      pci,
      "desktop",
    ),
    task(
      "Çizimi kimin yaptığını bul",
      "İki kartın da sürücüsü etkin. Bu, uygulamanın hangisini kullandığını göstermez. Bu örnekte mesa-utils kurulu. glxinfo -B ile örnek OpenGL programının görüntüyü hangi kartta çizdiğini öğren.",
      output(pci, both),
      "glxinfo -B",
      "desktop",
    ),
    task(
      "Renderer satırını oku",
      "Renderer, görüntüyü çizen parça demek. Normal başlattığın bu program hangi kartı kullandı?",
      output(
        "glxinfo -B",
        "direct rendering: Yes\nOpenGL renderer string: Mesa " + onboard,
      ),
      [
        [
          "dedicated",
          "NVIDIA",
          "NVIDIA bilgisayarda var. Fakat bu çalıştırmada renderer satırında hangi ad yazıyor?",
        ],
        ["integrated", onboard + " · Dahili kart"],
      ],
      "desktop",
    ),
    task(
      "Bu uygulamayı NVIDIA ile aç",
      "PRIME bir uygulamayı diğer kartta çalıştırabilir. nvidia-prime paketi bu denemede hazır. Aynı glxinfo komutunun önüne prime-run ekleyerek sonucu karşılaştır.",
      output("glxinfo -B", "OpenGL renderer string: Mesa " + onboard),
      "prime-run glxinfo -B",
      "desktop",
    ),
    task(
      "Kart değişti mi?",
      "Bu testte çizim NVIDIA’ya geçti. Pilin daha uzun dayanmasını istiyorsan hızlı karta sadece gereken uygulamalarda başvurabilirsin. prime-run hangi işlemi etkiledi?",
      output(
        "prime-run glxinfo -B",
        "direct rendering: Yes\nOpenGL renderer string: NVIDIA GeForce RTX 4060 Laptop GPU/PCIe/SSE2",
      ),
      [
        [
          "always",
          "Bütün masaüstünü kalıcı olarak taşıdı",
          "Masaüstü aynı kartta çalışıyor. Yalnızca prime-run ile başlattığın uygulama yeni kartı kullandı.",
        ],
        ["app", "Yalnızca başlattığım uygulamayı"],
      ],
      "desktop",
    ),
  ];
}
const explanations = {
  rtx: "Bu makinede eksik çekirdek modülünü kurdun. Yeniden açıldıktan sonra nvidia sürücüsünün etkin olduğunu kartın kendi satırından doğruladın. Siyah ekranın başka sebepleri de olabilir.",
  gtx: "Nouveau için gereken görüntü ayarını önce tek açılışta sınadın. Sonra kalıcı kaydı düzeltip yeniden başlattın. Gerçek kartın ve açılış düzeninin desteğini ayrıca araştır.",
  hybrid:
    "İki kart çalışırken bir uygulamanın hangi kartı kullandığını karşılaştırdın. Bu çıktı yalnızca o programı gösterir. Diğer uygulamaları da ayrı kontrol etmek gerekir.",
};
export function initGpuLab(s, answers = {}) {
  if (!Object.hasOwn(entries, s.active)) {
    s.active =
      ["hybrid", "nvidia"].includes(answers.graphics) &&
      answers.family === "older"
        ? "gtx"
        : answers.graphics === "hybrid"
          ? "hybrid"
          : "rtx";
    s.cpu = answers.hardware === "amd" ? "amd" : "intel";
    s.steps = { rtx: 0, gtx: 0, hybrid: 0 };
    s.passed = {};
  }
  return s;
}
export function gpuView(s) {
  const list = scenes(s);
  return { ...list[s.steps[s.active]], total: list.length };
}
export function gpuAction(s, key) {
  if (key.startsWith("case-") && Object.hasOwn(entries, key.slice(5))) {
    s.active = key.slice(5);
    return "";
  }
  if (key === "replay") {
    s.steps[s.active] = 0;
    return "";
  }
  const scene = gpuView(s);
  if (!scene.title) return "";
  if (scene.command) {
    if (key.trim().replace(/\s+/g, " ") !== scene.command)
      return "Komut eşleşmedi. Sadece örnekteki komutu dene. İstersen Satıra aktar düğmesine dokun.";
  } else {
    const match = scene.choices.find(([id]) => id === key);
    if (!match) return "Ekrandaki seçeneklerden birini seç.";
    if (match[2]) return match[2];
    if (key === "cancel") {
      s.steps[s.active]--;
      return "İptal ettin. Paketler değişmedi. Komutu tekrar çalıştırabilirsin.";
    }
  }
  s.steps[s.active]++;
  if (s.steps[s.active] === scene.total) {
    s.passed[s.active] = true;
    if (Object.keys(entries).every((k) => s.passed[k]) && !s.finished) {
      s.finished = true;
      return "gpulab";
    }
  }
  return "";
}
const button = (id, text, extra = "") =>
  `<button type="button" data-gpu="${id}" ${extra}>${text}</button>`;
function display(s, v) {
  const desktop = v.kind === "desktop",
    login = v.kind === "login",
    black = v.kind === "black";
  const label = desktop
    ? "Terminal"
    : v.kind === "boot"
      ? "systemd-boot"
      : black
        ? "Görüntü bekleniyor"
        : login
          ? "Oturum aç"
          : "Arch Linux · tty3";
  const command = v.command
    ? `<form><label for="gpu-line">[ada@arch ~]$</label><input id="gpu-line" aria-label="Sanal komut" maxlength="100" autocorrect="off" spellcheck="false" autocomplete="off" autocapitalize="off"><button type="submit">Çalıştır ↵</button></form>`
    : "";
  const status =
    s.active === "hybrid"
      ? "Dahili + RTX 4060"
      : "GeForce " + entries[s.active][0];
  return `<div class="gp-monitor">
  <div class="gp-bar"><span>${status}</span><span>${label}</span></div>
  <div class="gp-viewport gp-${v.kind}">
   ${
     login
       ? '<div class="gp-login-user"><span>A</span><strong>ada</strong><small>Örnek hesap</small></div>'
       : `<div class="gp-window">${desktop ? '<div class="gp-caption">ada@arch · Terminal</div>' : ""}<div class="gp-screen">
      ${v.output ? `<pre>${v.output}</pre>` : ""}${command}
     </div></div>`
   }
   ${desktop ? '<div class="gp-panel"><span>Uygulamalar</span><span>Terminal</span><time>18:12</time></div>' : ""}
  </div>
  ${v.command ? `<div class="gp-copy">${button("copy", "<span>Satıra aktar</span><code>" + v.command + "</code>")}</div>` : ""}
 </div>`;
}
export function mountGpulab(
  container,
  { state: s, save, exit, complete, answers },
) {
  initGpuLab(s, answers);
  function draw(message = "") {
    const v = gpuView(s),
      key = s.active,
      finished = !v.title,
      next = Object.keys(entries).find((id) => !s.passed[id]);
    const menu = Object.entries(entries)
      .map(([id, [name, topic]]) =>
        button(
          "case-" + id,
          (s.passed[id] ? "✓ " : "") + name + "<small>" + topic + "</small>",
          id === key ? 'aria-current="step"' : "",
        ),
      )
      .join("");
    const done = `<div class="gp-end"><strong>✓ ${entries[key][0]} · Deney tamamlandı</strong><p>${explanations[key]}</p>
     ${next ? button("case-" + next, entries[next][0] + " ile dene →") : button("exit", "Derse dön")}
     ${button("replay", "Bu deneyi tekrarla")}</div>`;
    container.innerHTML = `<section class="gpulab" aria-label="NVIDIA görüntü sorunları">
    <div class="gp-head">${button("exit", "← Derse dön")}<b>NVIDIA</b><span>${Object.keys(s.passed).length} / 3 çözüldü</span></div>
    <nav aria-label="Örnek bilgisayar">${menu}</nav>
    <div class="gp-content">
      <div class="gp-guide">
        <small>${finished ? "Sonuç" : "Adım " + (s.steps[key] + 1) + " / " + v.total}</small>
        <h1 tabindex="-1">${finished ? (next ? "Sorunu çözdün" : "Üç vakayı da çözdün") : v.title}</h1>
        <p>${finished ? "Sanal bilgisayardaki işlemler tamamlandı. Gerçek cihazda önce kart modelini, çekirdeğini ve günlükleri incele. Tek bir çözüm her bilgisayara uymaz." : v.help}</p>
        <a href="https://wiki.archlinux.org/title/${entries[key][2]}" target="_blank" rel="noopener">ArchWiki’de incele (yeni sekme)</a>
      </div>
      <div class="gp-machine">${finished ? done : display(s, v)}
       ${v.choices ? `<div class="gp-choices">${v.choices.map(([id, text]) => button(id, text)).join("")}</div>` : ""}
       <div role="alert"></div>
      </div>
    </div>
    <div class="gp-note">Sanal bilgisayar · Çıktılar kısaltılmış örneklerdir. Gerçek parola yazma.</div>
   </section>`;
    const shell = container.querySelector(".gpulab");
    const warn = (text) => {
      const el = shell.querySelector('[role="alert"]');
      el.textContent = text;
      el.scrollIntoView({ block: "nearest" });
    };
    function attempt(id) {
      if (id === "exit") return exit();
      const result = gpuAction(s, id);
      if (result === "gpulab") complete(result);
      save();
      const note = result === "gpulab" ? "" : result;
      if (note && id !== "cancel") return warn(note);
      draw(note);
    }
    const form = shell.querySelector("form");
    const input = shell.querySelector("input");
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault();
        if (!input.value.trim()) {
          warn("Komuta dokunarak satıra aktarabilir veya kendin yazabilirsin.");
          input.focus();
          return;
        }
        // The command field cannot issue navigation or control actions.
        if (input.value.trim().replace(/\s+/g, " ") !== v.command)
          return warn(
            "Komut eşleşmedi. Örneği satıra aktar ve tekrar çalıştır.",
          );
        attempt(v.command);
      };
    shell.onclick = (e) => {
      const b = e.target.closest("[data-gpu]");
      if (!b) return;
      const id = b.dataset.gpu;
      if (id === "copy") {
        input.value = v.command;
        shell.querySelector('[role="alert"]').textContent = "";
        input.focus();
        input.scrollIntoView({ block: "nearest" });
        return;
      }
      attempt(id);
    };
    shell.querySelector("h1").focus({ preventScroll: true });
    shell.scrollIntoView({
      block: shell.offsetHeight > window.innerHeight ? "start" : "nearest",
    });
    if (message) warn(message);
  }
  draw();
}
