import { profileParts } from "./machine.mjs";
// All identifiers belong to fictional computers, and remain stable through reloads.
export const part = (disk, n) => disk + (/\d$/.test(disk) ? "p" : "") + n;
const pick = (items, random) => items[Math.floor(random() * items.length)];
const shuffle = (items, random) => {
  for (let i = items.length - 1; i; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};

export function drawCase(profile, random = Math.random, lastDisk = "") {
  const take = (items) => pick(items, random);
  const laptop = profile === "laptop";
  const names = take([
    ["sda", "sdb", "sdc"],
    ["sda", "nvme0n1", "sdb"],
    ["nvme0n1", "nvme1n1", "sda"],
  ]);
  const safe = take(names.slice(0, 2).filter((k) => k !== lastDisk));
  const archived = names.find((name) => name !== safe);
  const size = take([240, 480, 960]);
  const model =
    take(["Orion", "Delta", "Poyraz"]) + " " + take(["P3", "P7", "X2"]);
  const code = 1000 + Math.floor(random() * 8000);
  const ids = shuffle(["AT-" + code, "AT-" + (code + 1)], random);
  const target = { name: safe, size, model, serial: ids[0] };
  const reserve = { name: archived, size, model, serial: ids[1] };
  const usb = {
    name: names[2],
    size: take([8, 16, 32]),
    model: "ATOLYE USB",
    serial: "USB-" + code,
  };
  const order = shuffle([target.name, reserve.name, usb.name], random);
  const hardware = take(["amd", "intel"]);
  const graphics = take(["amd", "intel", "nvidia", "hybrid"]);
  const family = take(["recent", "older"]);
  const desktop = take(["Plasma", "GNOME", "Xfce"]);
  return {
    ...equipment(hardware, graphics, family, laptop),
    desktop,
    login: {
      Plasma: "plasma-login-manager",
      GNOME: "gdm",
      Xfce: "lightdm-gtk-greeter",
    }[desktop],
    storage: { target, reserve, usb, order },
    ram: take([8, 16, 32]),
    nic: laptop
      ? take(["wlan0", "wlan1", "wlan2"])
      : take(["enp1s0", "enp3s0", "eno1"]),
    ssid: laptop ? take(["Kutuphane", "Kampus", "Kiyi"]) + (code % 100) : "",
    fault: laptop ? take(["ntp", "wifi"]) : take(["ntp", "cable"]),
    file: take(["Atolye", "Arsiv", "Deneme"]) + (code % 100) + "/not.txt",
  };
}

function equipment(hardware, graphics, family, wireless, parts = {}) {
  const nv = graphics === "hybrid" || graphics === "nvidia";
  const gpu = nv ? (family === "older" ? "nouveau" : "nvidia") : "open";
  const model = family === "older" ? "GeForce GTX 1060" : "GeForce RTX 4060";
  const card =
    parts.gpuName ||
    {
      amd: "Radeon RX 6600",
      intel: hardware === "amd" ? "Intel Arc A380" : "Intel UHD 730",
      nvidia: model,
      hybrid: "Dahili grafik + " + model,
    }[graphics];
  return {
    hardware,
    graphics,
    ...(nv ? { family } : {}),
    gpu,
    network: wireless ? "wifi" : "wired",
    equipment:
      (parts.cpuName || (hardware === "amd" ? "AMD Ryzen" : "Intel Core")) +
      " · " +
      card +
      (wireless ? " · Wi-Fi" : " · Ethernet"),
    driver: nv
      ? gpu === "nvidia"
        ? "NVIDIA’nın açık çekirdek modülü (Turing+)"
        : "Bu eski GeForce için Nouveau"
      : card + " için açık kaynaklı sürücü",
  };
}

// A profile is an optional practice example only. The host computer is never read.
export function practicePC(machine) {
  if (
    !["intel", "amd"].includes(machine?.hardware) ||
    !["amd", "intel", "nvidia", "hybrid"].includes(machine?.graphics)
  )
    return;
  const parts = profileParts(machine);
  const wireless = machine.wifi
    ? machine.wifi !== "none"
    : machine.kind === "laptop";
  return {
    ...equipment(
      machine.hardware,
      machine.graphics,
      ["older", "demo"].includes(machine.family) ? machine.family : "recent",
      wireless,
      parts,
    ),
    ...parts,
  };
}

const records = (storage) =>
  storage.order.map((k) =>
    [storage.target, storage.reserve, storage.usb].find((d) => d.name === k),
  );
export function diskMenu(storage) {
  const { target, reserve } = storage;
  return records(storage).map((d) => [
    "/dev/" + d.name,
    d.model + " · " + d.size + " GiB · " + d.serial,
    "Serial  " +
      d.serial +
      "\n" +
      (d.name === target.name
        ? "No partitions"
        : d.name === reserve.name
          ? part(d.name, 1) + "   ntfs   ARSIV"
          : part(d.name, 1) +
            "   iso9660   ARCH_USB\n" +
            part(d.name, 2) +
            "   vfat"),
  ]);
}

const columns = [
  "NAME",
  "SIZE",
  "MODEL",
  "SERIAL",
  "TYPE",
  "FSTYPE",
  "LABEL",
  "MOUNTPOINTS",
];
export function diskReport(storage, cmd, installed = false) {
  const selected =
    cmd === "lsblk -f"
      ? ["NAME", "FSTYPE", "LABEL", "MOUNTPOINTS"]
      : cmd === "lsblk"
        ? ["NAME", "SIZE", "TYPE", "MOUNTPOINTS"]
        : cmd.split(" ").at(-1).toUpperCase().split(",");
  if (selected.some((col) => !columns.includes(col)))
    return "Sütunlar · " + columns.join(",");
  const { usb, target, reserve } = storage;
  const rows = [columns];
  for (const disk of records(storage)) {
    const { name, size, model, serial } = disk;
    if (name === usb.name && installed) continue;
    rows.push([name, size + "G", model, serial, "disk", "", "", ""]);
    const partition = (n, fs, label, mount, amount, last = true) =>
      rows.push([
        (last ? "└─" : "├─") + part(name, n),
        amount,
        "",
        "",
        "part",
        fs,
        label,
        mount,
      ]);
    if (name === reserve.name) partition(1, "ntfs", "ARSIV", "", size + "G");
    if (name === usb.name) {
      partition(
        1,
        "iso9660",
        "ARCH_USB",
        "/run/archiso/bootmnt",
        "1.5G",
        false,
      );
      partition(2, "vfat", "ARCHISO_EFI", "", "256M");
    }
    if (name === target.name && installed) {
      partition(1, "vfat", "", "/boot", "1G", false);
      partition(2, "ext4", "", "/", size - 1 + "G");
    }
  }
  const fields = selected.map((k) => columns.indexOf(k));
  const widths = columns.map((_, i) =>
    Math.max(...rows.map((r) => r[i].length)),
  );
  return rows
    .map((r) =>
      fields
        .map((i) => r[i].padEnd(widths[i]))
        .join("  ")
        .trimEnd(),
    )
    .join("\n");
}
export function mountReport(storage, cmd) {
  const { name, size } = storage.target;
  const root = "/dev/" + part(name, 2),
    boot = "/dev/" + part(name, 1);
  if (cmd.startsWith("lsblk")) return diskReport(storage, cmd, true);
  if (cmd === "findmnt -no SOURCE /") return root;
  if (cmd === "df -h")
    return (
      "Filesystem         Size   Used  Avail  Use%  Mounted on\n" +
      root.padEnd(19) +
      (size - 8) +
      "G   12G   " +
      (size - 20) +
      "G   " +
      Math.ceil(1200 / (size - 8)) +
      "%   /\n" +
      boot.padEnd(19) +
      "1022M  128M  894M   13%   /boot"
    );
  return "TARGET  SOURCE           FSTYPE\n/       " + root.padEnd(17) + "ext4";
}

export const vmSteps = [
  [
    "Önce sınırı belirle",
    "Bu isteğe bağlı dış çalışma, x86-64 işlemcili bir bilgisayarda VirtualBox içindir. ARM veya Apple Silicon kullanıyorsan bu yolda dur. Sanal makine kendi belleği ve diski olan ayrı bir deneme bilgisayarıdır. Buradaki işaretleri sen kaydedersin. Atölye, VirtualBox’a erişemez.",
    "Ana bilgisayarım uygun ve bu çalışmayı ayrı bir sanal makinede yapıyorum.",
  ],
  [
    "VirtualBox’ta boş bir bilgisayar oluştur",
    "VirtualBox’ı yalnızca resmî sitesinden edin. Arch indirme sayfasından güncel x86_64 ISO kalıbını indir ve imzasını kontrol et. VirtualBox → New ile Linux ve Arch Linux (64-bit) seç. Otomatik kurulumu atla. Ana bilgisayarda yeterli kaynak varsa örnek olarak 4 GiB bellek ve 2 işlemci ayır. Sanallaştırma kullanılamıyorsa dur.",
    "ISO’yu doğruladım ve otomatik kurulum kapalı.",
  ],
  [
    "Depolama listesini kontrol et",
    "Create a Virtual Hard Disk Now ile 40 GiB yeni bir VDI oluştur. Settings → Storage içinde yalnız bu boş disk ve doğruladığın ISO takılı sanal optik sürücü olsun. Fiziksel disk, kişisel dosya, ortak klasör ve USB geçişi kullanma. Settings → System içinde EFI aç, Network içinde NAT seç. Kapalı halde bir anlık görüntü al.",
    "Yalnız boş VDI ile ISO bağlı. EFI ve NAT hazır.",
  ],
  [
    "Canlı ortamdan doğrula",
    "Sanal makineyi başlat. Arch Linux install medium satırını seç. cat /sys/firmware/efi/fw_platform_size için 64 bekle. lsblk -o NAME,SIZE,MODEL,TYPE ile 40G boş sanal diski optik sürücüden ayır. ping -c 3 archlinux.org ve timedatectl ile ağı ve saati kontrol et. Çıktı farklıysa dur ve nedenini araştır.",
    "Tek boş sanal diski, açılış biçimini, ağı ve saati doğruladım.",
  ],
  [
    "Yazmadan önce önizle",
    "archinstall --dry-run ile menüleri incele. Gerçek kurulum için sanal makinede archinstall aç. Disk configuration içinde yalnız boş VDI’yı seç. ext4 ve Systemd-boot ile başlayabilirsin. Authentication altında sudo yetkili kullanıcı oluştur. Özel parola kullan ve buraya yazma. Profile → Type → Desktop → KDE Plasma seç. Sanal ekran kartına uygun VirtualBox sürücüsünü, NetworkManager’ı ve saat dilimini kontrol et.",
    "Kurulumun hedefi yalnız boş VDI. Bilmediğim seçenek kalmadı.",
  ],
  [
    "Sanal diske kur ve ISO’yu ayır",
    "Install özetinde önce No ile dön. Disk adı, modeli ve boyutunu tekrar karşılaştır. Tek hedef yeni VDI ise kurulumu onayla. Başarıdan sonra Exit ile canlı ortama dön ve poweroff yaz. VirtualBox → Settings → Storage içinde yalnız optik sürücüden ISO’yu çıkar. VDI bağlı kalsın.",
    "Kurulum bitti. Optik sürücü boş ve sanal disk bağlı.",
  ],
  [
    "İlk açılışı sına",
    "Start ile sanal diski başlat. Kendi hesabınla oturum aç. Terminalde whoami ve findmnt / ile hesabı ve kök aygıtı kontrol et. ping -c 3 archlinux.org ile ağ yanıtını, pacman -Q linux ile kurulu paketi denetle. touch ~/ilk-acilis.txt ile boş bir dosya oluştur ve yeniden başlat.",
    "ISO olmadan açtım ve dosyayı oluşturdum.",
  ],
  [
    "İkinci açılışta kalıcılığı kanıtla",
    "Tekrar oturum açıp ls -l ~/ilk-acilis.txt ile dosyanı bul. findmnt / ile aynı sanal diskten açıldığını denetle. Eksikse bir önceki adıma dön. Sanal makinedeki ağ ve görüntü gerçek bilgisayarının donanım uyumluluğunu kanıtlamaz.",
    "İkinci açılışta dosyamı aynı sanal diskte gördüm.",
  ],
];
