// Hardware belongs to the target computer. The "gpu" answer is the driver
// selected later in Archinstall, not the graphics card.
export const cpus = { intel: "Intel x86-64", amd: "AMD x86-64" };
export const cards = {
  nvidia: "NVIDIA GeForce",
  hybrid: "Dahili grafik + NVIDIA",
  amd: "AMD Radeon",
  intel: "Intel Graphics",
};
export const families = {
  recent: "RTX veya GTX 16 serisi",
  older: "GTX 10 serisi veya öncesi",
  demo: "Örnek RTX 4060",
};
export const drivers = {
  open: "All open-source",
  amd: "AMD / ATI (open-source)",
  intel: "Intel (open-source)",
  nvidia: "Nvidia (open kernel module for newer GPUs, Turing+)",
  nouveau: "Nvidia (open-source nouveau driver)",
  vm: "VirtualBox (open-source)",
};
export const hasNvidia = (a) => ["nvidia", "hybrid"].includes(a.graphics);
export function cardName(a) {
  if (!Object.hasOwn(cards, a.graphics)) return "Kart seçilmedi";
  if (!hasNvidia(a)) return cards[a.graphics];
  return (
    cards[a.graphics] +
    " · " +
    (Object.hasOwn(families, a.family) ? families[a.family] : "Model belirsiz")
  );
}
export function cardError(a) {
  if (!Object.hasOwn(cards, a.graphics))
    return "Ekran kartını seç. Bilmiyorsan örnek RTX 4060 ile dene.";
  if (hasNvidia(a) && !Object.hasOwn(families, a.family))
    return "NVIDIA kartının serisini seç. Emin değilsen örnek RTX 4060 ile dene.";
  return "";
}
export function driverHelp(a) {
  if (cardError(a)) return cardError(a);
  if (!hasNvidia(a))
    return (
      cards[a.graphics] +
      " için All open-source seçebilirsin. Yalnızca kartının markasını taşıyan açık sürücü de uygun."
    );
  const hybrid =
    a.graphics === "hybrid"
      ? " İki kartın var. Gerçek kurulumda dahili kartın desteğini de kontrol et."
      : "";
  if (a.family === "older")
    return (
      "GTX 10 serisi ve öncesi Turing+ sürücüsünü kullanamaz. Bu provada nouveau satırını seç. Gerçek kartta destek ve hız modele göre değişir." +
      hybrid
    );
  return (
    "NVIDIA kartın için Turing+ yazan satırı seç. Turing+ ifadesi GTX 16, RTX 20 ve daha yeni nesilleri kapsar." +
    hybrid
  );
}
// A guided task asks for a particular driver. Free practice also accepts
// Nouveau and the all-open bundle on NVIDIA machines.
export function driverError(a, key, guided = true) {
  if (cardError(a)) return cardError(a);
  if (!hasNvidia(a))
    return key === "open" || key === a.graphics
      ? ""
      : "Bu provada " +
          cards[a.graphics] +
          " seçtin. All open-source ile ilerle veya ekran kartını değiştir.";
  if (["intel", "amd", "vm"].includes(key))
    return (
      "Bu satır NVIDIA kartını çalıştırmaz. " +
      (a.family === "older"
        ? "Bu provada nouveau yazan satırı seç."
        : "Bu provada Nvidia ve Turing+ yazan satırı seç.")
    );
  if (key === "nvidia" && a.family === "older")
    return "Turing+ daha yeni kartlar için. Bu eski NVIDIA örneğinde nouveau satırını seç.";
  if (!guided && ["open", "nouveau"].includes(key)) return "";
  if (a.family === "older")
    return key === "nouveau"
      ? ""
      : "Bu örnekte açık kaynaklı Nvidia (open-source nouveau driver) seçeneğini dene.";
  return key === "nvidia"
    ? ""
    : "All open-source, Nouveau içerir. Bu derste NVIDIA’nın kendi sürücüsünü deniyoruz. Turing+ yazan satırı seç.";
}
export function driverChoices(a) {
  return Object.entries(drivers)
    .filter(([key]) => key !== "vm")
    .map(([key, name]) => [key, name, driverError(a, key)]);
}
