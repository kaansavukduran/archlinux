import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  run,
  save,
  boot,
  lessons,
  canRead,
  promptPath,
  writeEditor,
} from "../site/model.mjs";

test("Kök, ev ve boşluklu klasörlere farklı yollardan ulaşılır", () => {
  const s = fresh();
  assert.equal(run(s, "cd /"), "");
  assert.equal(promptPath(s), "/");
  assert.match(run(s, "ls -la /"), /home/);
  assert.match(run(s, "cat etc/os-release"), /Arch Linux/);
  assert.match(run(s, "mkdir /etc/deneme"), /izin|Permission/i);
  assert.equal(run(s, "cd /home/ada"), "");
  assert.equal(promptPath(s), "~");
  assert.equal(run(s, 'mkdir -p "Benim Belgelerim/İlk  taslak"'), "");
  assert.equal(run(s, "cd Benim\\ Belgelerim"), "");
  assert.equal(run(s, "cd 'İlk  taslak'"), "");
  assert.equal(run(s, "pwd"), "/home/ada/Benim Belgelerim/İlk  taslak");
  assert.equal(run(s, "cd ../.."), "");
  assert.equal(run(s, "pwd"), "/home/ada");
  assert.equal(run(s, "cd Belgeler/oku.txt").includes("klasör"), true);
  assert.match(run(s, "ls Belgeler/oku.txt"), /oku.txt/);
  assert.match(run(s, "cp notum.txt Belgeler/"), /3\. ders/);
});
test("İzinler masaüstündeki dosya, nano ve terminalde ortaktır", () => {
  const s = fresh();
  save(s, "İlk");
  assert.match(run(s, "nano notum.txt"), /kurulu değil/);
  run(s, "sudo pacman -S nano");
  run(s, "y");
  run(s, "nano notum.txt");
  assert.equal(s.editor.text, "İlk");
  assert.equal(s.editor.path, "notum.txt");
  writeEditor(s, "İkinci");
  assert.equal(s.draft, "İkinci");
  s.editor = null;
  assert.equal(run(s, "cat notum.txt"), "İkinci");
  assert.equal(run(s, "chmod 000 notum.txt"), "");
  assert.equal(canRead(s, "notum.txt"), false);
  assert.match(run(s, "cat notum.txt"), /Permission denied/);
  assert.equal(save(s, "Yeni"), false);
  assert.equal(run(s, "chmod u+rw notum.txt"), "");
  assert.match(run(s, "ls -l"), /-rw-------/);
  assert.equal(canRead(s, "notum.txt"), true);
  assert.equal(run(s, "cat notum.txt"), "İkinci");
  assert.match(run(s, "nano /etc/os-release"), /izin|Permission/i);
  assert.equal(s.editor, null);
  run(s, 'nano "A B.txt"');
  writeEditor(s, "Kalıcı");
  boot(s);
  assert.equal(s.editor, null);
  assert.equal(run(s, 'cat "A B.txt"'), "Kalıcı");
});
test("Paket arama yetki istemez, kurulum onay ve ağ gerektirir", () => {
  const s = fresh();
  assert.match(run(s, "pacman -Ss firefox"), /extra\/firefox/);
  assert.match(run(s, "pacman -Si firefox"), /firefox/);
  assert.match(run(s, "pacman -Q firefox"), /not found/);
  assert.match(run(s, "pacman -S firefox"), /root/);
  run(s, "sudo pacman -S firefox");
  s.online = false;
  run(s, "y");
  assert.equal(s.packages.includes("firefox"), false);
  s.online = true;
  run(s, "sudo pacman -S firefox");
  run(s, "y");
  assert.match(run(s, "pacman -Q firefox"), /^firefox /);
  assert.match(run(s, "pacman -Qi firefox"), /firefox/);
  assert.match(run(s, "pacman -Qs firefox"), /local\/firefox/);
  assert.match(run(s, "firefox --version"), /Firefox/);
  run(s, "sudo pacman -R firefox");
  run(s, "n");
  assert.ok(s.packages.includes("firefox"));
  run(s, "sudo pacman -R firefox");
  run(s, "y");
  assert.equal(s.packages.includes("firefox"), false);
  assert.match(run(s, "pacman -Ss olmayan"), /örnek|prova/);
  assert.equal(s.pending, null);
});
test("Önce kontrol sonra güncelleme ve sırayla arama, yükleme, doğrulama", () => {
  const s = fresh();
  run(s, "sudo pacman -Syu");
  run(s, "y");
  assert.ok(s.updated);
  s.review = true;
  assert.ok(!lessons[6].done(s));
  run(s, "sudo pacman -Syu");
  assert.ok(lessons[6].done(s));
  for (const line of [
    "sudo pacman -S tree",
    "y",
    "pacman -Q tree",
    "pacman -Ss tree",
  ])
    run(s, line);
  assert.ok(!lessons[7].done(s));
  for (const line of ["sudo pacman -S tree", "y", "pacman -Q tree"])
    run(s, line);
  assert.ok(lessons[7].done(s));
});
test("Kurulumdaki sorgular masaüstünde aynı diski ve ağ durumunu gösterir", () => {
  const s = { ...fresh(), installed: true, booted: true, interface: "wlan0" };
  assert.match(run(s, "lsblk -o NAME,SIZE,MODEL"), /nvme0n1\s+128G\s+BOS-SSD/);
  assert.doesNotMatch(run(s, "lsblk"), /sdb/);
  assert.match(run(s, "lsblk -f"), /ext4/);
  assert.match(run(s, "cat /sys/firmware/efi/fw_platform_size"), /^64/);
  assert.match(run(s, "timedatectl"), /synchronized: yes/);
  assert.match(run(s, "ping -c 3 archlinux.org"), /3 received/);
  assert.match(run(s, "ip addr"), /wlan0/);
  assert.match(run(s, "nmcli device status"), /connected/);
  s.online = false;
  assert.match(run(s, "ip link"), /DOWN/);
  assert.match(run(s, "nmcli device status"), /disconnected/);
  assert.match(run(s, "ping -c 3 archlinux.org"), /bağlantı/i);
});
test("lspci kurulumdaki kartı, sürücüyü ve hibrit sistemde iki aygıtı gösterir", () => {
  const cmd = "lspci -k -d ::03xx";
  const s = fresh();
  assert.ok(run(s, "help").includes(cmd));
  assert.match(run(s, "man lspci"), /örnek/i);
  assert.doesNotMatch(run(s, cmd), /NVIDIA|Intel|AMD/);
  assert.doesNotMatch(run(s, "lscpu"), /Intel|AMD/);
  s.cpu = "Intel x86-64";
  s.gpu = "Intel";
  assert.match(run(s, cmd), /Intel.*UHD.*\n\s*Kernel driver in use: i915/);
  s.gpu = "AMD";
  assert.match(run(s, cmd), /Radeon.*\n\s*Kernel driver in use: amdgpu/);
  s.gpu = "NVIDIA";
  assert.match(run(s, cmd), /NVIDIA/);
  assert.doesNotMatch(run(s, cmd), /RTX|GTX|Kernel driver/);
  s.gpu = "Hibrit";
  assert.match(run(s, cmd), /Intel[\s\S]+NVIDIA/);
  s.gpu = "Intel";
  s.configuration = {
    hardware: "amd",
    graphics: "nvidia",
    family: "demo",
    gpu: "nvidia",
  };
  assert.match(run(s, "lscpu"), /AuthenticAMD/);
  assert.match(run(s, cmd), /RTX 4060.*\n\s*Kernel driver in use: nvidia/);
  assert.doesNotMatch(run(s, cmd), /Radeon|Intel/);
  s.configuration.graphics = "intel";
  assert.match(run(s, cmd), /Intel.*Arc/);
  s.configuration.graphics = "hybrid";
  s.configuration.family = "recent";
  const hybrid = run(s, cmd);
  assert.match(hybrid, /Radeon/);
  assert.match(hybrid, /RTX 4060/);
  assert.equal(hybrid.match(/Kernel driver in use:/g).length, 2);
  s.configuration.hardware = "intel";
  s.configuration.family = "older";
  s.configuration.gpu = "nouveau";
  const older = run(s, cmd);
  assert.match(older, /Intel/);
  assert.match(older, /GTX 1060.*\n\s*Kernel driver in use: nouveau/);
  assert.doesNotMatch(older, /Radeon|RTX 4060/);
});
test("Ekran kartı, lspci ve zip paketleri yalnızca kuruluysa sorgulanabilir", () => {
  const s = fresh();
  const packages = ["nvidia-open", "nvidia-utils", "mesa", "pciutils", "zip"];
  for (const pkg of packages) {
    assert.match(run(s, "pacman -Q " + pkg), /not found/);
    s.packages.push(pkg);
    assert.ok(run(s, "pacman -Q " + pkg).startsWith(pkg + " "));
  }
  assert.match(run(s, "pacman -Qo /usr/bin/lspci"), /owned by pciutils /);
  assert.match(run(s, "pacman -Qo /usr/bin/zip"), /owned by zip 3\.0-14/);
});
test("Yorumlanmayan kabuk ifadeleri, hatalı yollar ve alıntılar veri değiştirmez", () => {
  const s = fresh();
  save(s, "metin");
  for (const c of [
    "mkdir 'yarım",
    "cp notum.txt /etc",
    "mkdir .",
    "mkdir __proto__",
    "mkdir x && ls",
    "mkdir ../kim",
    "touch ../../etc/fstab",
    "mkdir :",
    "sudo pacman -S olmayan",
    "cp notum.txt notum.txt",
    "cp notum.txt Projeler/",
  ]) {
    const old = structuredClone(s);
    assert.ok(run(s, c), c);
    assert.deepEqual(old, s, c);
  }
});

test("Güncelleme, kurulu ve çalışan çekirdek sürümlerini farklı zamanlarda değiştirir", () => {
  const s = fresh();
  s.review = true;
  const initial = run(s, "uname -r");
  const oldPackage = run(s, "pacman -Q linux");
  run(s, "sudo pacman -Syu");
  const restored = JSON.parse(JSON.stringify(s));
  run(restored, "");
  assert.equal(run(restored, "uname -r"), initial);
  assert.notEqual(run(restored, "pacman -Q linux"), oldPackage);
  boot(restored);
  assert.notEqual(run(restored, "uname -r"), initial);
  assert.match(
    run(restored, "systemctl status NetworkManager.service"),
    /active \(running\)/,
  );
  assert.match(run(restored, "journalctl -b"), /NetworkManager/);
  assert.match(run(restored, "findmnt /"), /nvme0n1p2/);
});
test("İpuçları ve aygıtlar seçilen profile uyar, eski bekleyen paket işlemi açılır", () => {
  const s = {
    ...fresh(),
    cpu: "AMD x86-64",
    pending: "install",
    interface: "enp1s0",
  };
  run(s, "yes");
  assert.ok(s.packages.includes("tree"));
  assert.match(run(s, "lscpu"), /AuthenticAMD/);
  assert.match(run(s, "nmcli device status"), /ethernet/);
  assert.match(run(s, "ping -c 1 archlinux.org"), /1 received/);
  assert.match(run(s, "man chmod"), /okuma/);
  assert.match(run(s, "ls --help"), /gizli/);
});

test("Paket dosyası, sahibi ve dizin içeriği kurulumla birlikte değişir", () => {
  const s = fresh();
  assert.match(run(s, "pacman -Qo /usr/bin/pacman"), /owned by pacman /);
  assert.match(run(s, "pacman -Ql tree"), /not found/);
  assert.match(run(s, "pacman -Qo /usr/bin/tree"), /No package/);
  run(s, "sudo pacman -S tree");
  run(s, "y");
  assert.match(run(s, "pacman -Ql tree"), /tree \/usr\/bin\/tree/);
  assert.match(run(s, "pacman -Qo /usr/bin/tree"), /owned by tree /);
  assert.match(run(s, "ls /usr/bin"), /tree/);
  run(s, "sudo pacman -R tree");
  run(s, "y");
  assert.doesNotMatch(run(s, "ls /usr/bin"), /tree/);
  assert.match(run(s, "pacman -Qo /usr/bin/tree"), /No package/);
  assert.match(run(s, "pacman -Qo Belgeler/oku.txt"), /No package/);
});

test("Taşımada içerik ve izin korunur, silmek tek dosya ve açık onay gerektirir", () => {
  const s = fresh();
  save(s, "Korunur");
  run(s, 'cp notum.txt "A B.txt"');
  run(s, 'chmod 600 "A B.txt"');
  assert.equal(run(s, 'mv "A B.txt" Belgeler/'), "");
  assert.equal(run(s, 'cat "Belgeler/A B.txt"'), "Korunur");
  assert.match(run(s, "ls -l Belgeler"), /-rw-------/);
  assert.match(run(s, 'rm "Belgeler/A B.txt"'), /y\/N/);
  run(s, "");
  assert.equal(run(s, 'cat "Belgeler/A B.txt"'), "Korunur");
  run(s, 'rm "Belgeler/A B.txt"');
  run(s, "n");
  assert.equal(run(s, 'mv "Belgeler/A B.txt" son.txt'), "");
  for (const cmd of [
    "rm notum.txt",
    "rm Belgeler",
    "rm son.txt notum.txt",
    "rm -r Belgeler",
    "rm /etc/fstab",
    "rm *",
    "rm son.txt/",
    "rm son.txt/.",
    "rm olmayan/../son.txt",
    "mv son.txt notum.txt",
    "mv notum.txt başka",
    "mv son.txt /etc/deneme",
    "mv Belgeler /tmp",
    "rm ../ada/notum.txt",
  ]) {
    const old = structuredClone(s);
    assert.ok(run(s, cmd), cmd);
    assert.deepEqual(s, old, cmd);
  }
  run(s, "rm son.txt");
  assert.ok(run(s, "ls"));
  assert.ok(s.pending);
  run(s, "y");
  assert.ok(!Object.hasOwn(s.files, "son.txt"));
  assert.ok(!Object.hasOwn(s.modes, "son.txt"));
  assert.equal(s.files["notum.txt"], "Korunur");
});

test("less salt okunur, q ile çıkılır. Sistem örnekleri okunabilir", () => {
  const s = fresh();
  save(s, "A\nB");
  run(s, "less notum.txt");
  assert.deepEqual(s.pager, { path: "/home/ada/notum.txt", text: "A\nB" });
  run(s, "mkdir kapalı");
  assert.ok(!s.dirs.includes("kapalı"));
  run(s, "q");
  assert.equal(s.pager, null);
  run(s, "chmod u-r notum.txt");
  assert.match(run(s, "less notum.txt"), /Permission denied/);
  assert.equal(s.pager, null);
  assert.match(run(s, "ps aux"), /PID/);
  assert.match(run(s, "top"), /CPU/);
  assert.match(run(s, "free -h"), /available/);
});

test("Güncelleme ve paket kurulumu tek onay bekler, vazgeçince ikisi de geri kalır", () => {
  const s = { ...fresh(), review: true };
  assert.match(run(s, "sudo pacman -Syu tree"), /tree/);
  run(s, "n");
  assert.ok(!s.updated && !s.packages.includes("tree"));
  run(s, "sudo pacman -Syu tree");
  const output = run(s, "y");
  assert.match(output, /upgrading linux/);
  assert.match(output, /installing tree/);
  assert.ok(lessons[6].done(s) && s.packages.includes("tree"));
  run(s, "sudo pacman -Syu nano");
  assert.doesNotMatch(run(s, "y"), /upgrading linux/);
  assert.ok(s.packages.includes("nano"));
  assert.equal(run(s, "findmnt -no SOURCE /"), "/dev/nvme0n1p2");
});
