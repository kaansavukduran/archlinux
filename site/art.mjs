// A small landscape drawn on an integer pixel grid. Each resize uses the same seed.
export function paint() {
  const canvas = document.querySelector("#wall"),
    g = canvas.getContext("2d");
  const w = (canvas.width = Math.round(
    Math.min(1100, Math.max(360, innerWidth * 0.62)),
  ));
  const h = (canvas.height = Math.round((w * innerHeight) / innerWidth));
  let seed = 313;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(color, x, y, width = 1, height = 1) {
    g.fillStyle = color;
    g.fillRect(
      Math.floor(x),
      Math.floor(y),
      Math.ceil(width),
      Math.ceil(height),
    );
  }
  function blend(top, bottom, colors) {
    const grad = g.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) =>
      grad.addColorStop(i / (colors.length - 1), color),
    );
    rect(grad, 0, top, w, bottom - top);
  }
  const water = Math.floor(h * 0.693),
    sun = w * 0.842;
  blend(0, water, [
    "#254b9a",
    "#468ccd",
    "#74c3e1",
    "#abdfec",
    "#ffe8bc",
    "#ffb98b",
  ]);
  for (let i = 0; i < 110; i++) {
    let x = rand() * w,
      y = rand() * h * 0.23;
    rect("#e8fcff88", x, y);
    if (i % 10 === 0) {
      rect("#ffffffc0", x - 1, y, 3);
      rect("#ffffffc0", x, y - 1, 1, 3);
    }
  }
  const r = Math.min(w * 0.06, h * 0.052);
  for (let dr = 3; dr > 0; dr--)
    for (let i = -r * dr; i <= r * dr; i++) {
      const l = Math.sqrt((r * dr) ** 2 - i * i);
      rect(dr === 1 ? "#fffee0" : "#fffbb419", sun - l, h * 0.275 + i, 2 * l);
    }
  for (let i = 0; i < 26; i++) {
    const x = rand() * w,
      y = h * (0.12 + rand() * 0.33),
      l = (0.03 + rand() * 0.13) * w;
    for (let j = 0; j < 23; j++) {
      const q = rand(),
        z = rand() * 0.13 * l * Math.sin(q * Math.PI);
      rect("#fff6df70", x + q * l, y - z * 0.5, l * 0.26, z * 0.42 + 1);
      rect("#ffead480", x + q * l, y + rand() * 5, l * 0.24, 1);
    }
  }
  function ridge(points, shade, lit, snow, rough = 1) {
    const line = Array(w),
      pitch = Math.min(w, h);
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [x, y] = points[i];
      let acc = 0;
      for (let j = Math.floor(w * a); j < Math.floor(w * x); j++) {
        const t = (j / w - a) / (x - a);
        acc = acc * 0.91 + (rand() - 0.5) * rough * 2;
        line[j] = Math.floor(
          (b + (y - b) * t) * h +
            acc +
            rough * (2 * Math.sin(j * 0.19) + 3 * Math.sin(j * 0.08)),
        );
      }
    }
    for (let x = 0; x < w; x++) {
      const y = line[x],
        bright = line[Math.max(0, x - 9)] < y === x < sun;
      rect(bright ? lit : shade, x, y, 1, Math.max(0, water - y));
      if (snow) {
        const len = Math.max(
          0,
          (h * 0.44 - y) * (0.5 + rand() * 0.1 + 0.22 * Math.sin(x * 0.14)) +
            Math.sin(x * 0.4) * 3,
        );
        if (len > 0) rect(bright ? "#fff7db" : "#bbdff3", x, y, 1, len);
        for (let j = 0; j < 4; j++)
          rect("#e3eeff29", x, y + rand() * pitch * 0.13, 1, rand() * 6);
      }
    }
    return line;
  }
  ridge(
    [
      [0, 0.44],
      [0.12, 0.33],
      [0.18, 0.41],
      [0.32, 0.24],
      [0.47, 0.42],
      [0.61, 0.31],
      [0.72, 0.43],
      [0.82, 0.34],
      [0.9, 0.46],
      [1, 0.36],
    ],
    "#709bc7",
    "#90b8d9",
    true,
  );
  ridge(
    [
      [0, 0.39],
      [0.06, 0.32],
      [0.1, 0.36],
      [0.165, 0.245],
      [0.25, 0.424],
      [0.35, 0.39],
      [0.55, 0.57],
      [0.725, 0.45],
      [0.76, 0.36],
      [0.81, 0.454],
      [0.878, 0.403],
      [0.944, 0.275],
      [1, 0.366],
    ],
    "#3566a1",
    "#6094bf",
    true,
    1.45,
  );
  ridge(
    [
      [0, 0.38],
      [0.1, 0.505],
      [0.18, 0.46],
      [0.26, 0.56],
      [0.53, 0.68],
      [0.72, 0.57],
      [0.8, 0.52],
      [0.87, 0.56],
      [1, 0.395],
    ],
    "#265985",
    "#347698",
    false,
  );
  function pine(x, y, size, col, light) {
    rect(col, x - size * 0.017, y - size, size * 0.035, size);
    for (let j = 1; j < 10; j++) {
      const len = size * (0.025 + j * 0.014);
      for (let i = -len; i <= len; i++) {
        let d = Math.abs(i / len);
        rect(
          i < 0 || !light ? col : light,
          x + i,
          y - size + size * (j * 0.087 - 0.08 + d * 0.13),
          1,
          (1 - d * 0.74) * size * 0.147 + rand() * size * 0.05,
        );
      }
    }
  }
  for (let n = 0; n < 3; n++) {
    const col = ["#24607a", "#144964", "#0d354e"][n];
    for (let x = 0; x < w; x++) {
      const y =
        water -
        h *
          ((Math.abs(x / w - 0.52) * 0.42 - 0.047 * n) *
            (1 + 0.14 * Math.sin(x * 0.032)) -
            0.02);
      if (y < water) {
        rect(col, x, y, 1, water - y);
        if (rand() < 0.47) pine(x, y + 1, rand() * h * 0.054, col);
      }
    }
  }
  blend(water, h, ["#91e3e5", "#389fbc", "#1a608f", "#12395d"]);
  g.save();
  g.translate(0, water * 2);
  g.scale(1, -1);
  g.globalAlpha = 0.34;
  g.drawImage(canvas, 0, 0);
  g.restore();
  for (let i = 0; i < w * 1.3; i++) {
    const y = water + rand() * (h - water),
      x = rand() * w;
    rect(
      Math.abs(sun - x) < rand() * w * 0.074 ? "#ffedbbac" : "#9af0ff56",
      x,
      y,
      rand() * w * 0.026,
    );
  }
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < w * 0.32; i++) {
      const x = side ? w - i : i;
      const y =
        h *
        (0.74 + (i / w) * 0.75 + Math.sin(i * 0.064) * 0.013 + side * 0.028);
      rect("#092a40", x, y, 1, h - y);
      if (rand() < 0.15)
        pine(
          x,
          y + 4,
          h * (rand() * 0.26 + 0.07) * (1 - (i / w) * 2.9),
          "#08283c",
          "#103d52",
        );
    }
  }
  for (const [x, y, size] of [
    [0.008, 0.94, 0.51],
    [0.075, 0.97, 0.31],
    [0.97, 0.94, 0.46],
    [0.898, 0.91, 0.25],
    [0.995, 0.96, 0.57],
    [0.12, 0.98, 0.21],
  ])
    pine(x * w, y * h, size * h, "#081d32", "#0b253c");
}
const pictures = {
  guide:
    '<path fill="#378be1" d="M6 7h36v35H6z"/><path fill="#d6edff" d="M9 5q8-3 15 2q7-5 15-2v31q-8-2-15 3q-7-5-15-3z"/><path d="M24 8v29M13 13h7m-7 6h7m8-6h7m-7 6h7" fill="none"/>',
  files:
    '<path fill="#eb9926" d="M3 12q0-4 4-4h11l5 5h18q4 0 4 4v19H3z"/><path fill="#fff6db" d="M7 16h34v18H7z"/><path fill="#ffd06b" d="M2 20h44l-3 18q0 3-4 3H9q-4 0-4-3z"/>',
  pc: '<rect x="11" y="39" width="26" height="4" rx="2" fill="#e1eeff"/><path d="M19 30h10v9H19z" fill="#94b4d4"/><rect x="3" y="5" width="42" height="29" rx="4" fill="#dceaff"/><path fill="#48a9eb" d="M7 9h34v20H7z"/><path fill="#d2f4ff" stroke="none" d="M8 28l11-12 6 7 5-4 10 9z"/>',
  term: '<rect x="3" y="6" width="42" height="36" rx="5" fill="#17263e" stroke="#8ca1b9"/><path d="M5 13h38" stroke="#8ca1b9"/><path d="M11 20l7 6-7 6m10 0h12" fill="none" stroke="#83f3d5" stroke-width="3"/>',
  note: '<rect fill="#fff7d4" x="7" y="6" width="33" height="38" rx="3"/><path d="M7 15h32V6H7z" fill="#ff9967"/><path d="M14 3v6m10-6v6m10-6v6M13 22h20m-20 6h20m-20 6h12"/>',
  install:
    '<rect x="4" y="26" width="40" height="16" fill="#a5c5de" rx="4"/><path d="M19 4h10v14h9L24 31 10 18h9z" fill="#62e5bf"/><path d="M33 36h5"/>',
  settings:
    '<path fill="#98afe5" d="M19 3h10l1 5 5 2 5-1 5 9-5 4v5l4 4-5 8-6-1-4 2-1 5h-9l-2-6-4-2-5 1-5-8 5-4v-5l-5-4 5-8 6 1 4-2z"/><circle cx="24" cy="24" r="9" fill="#ecf6ff"/>',
  wifi: '<path d="M4 17q20-18 40 0M11 25q13-12 26 0M18 32q6-6 12 0" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="39" r="2" stroke="currentColor" fill="currentColor"/>',
  power:
    '<path d="M24 5v19M14 10a18 18 0 1 0 20 0" fill="none" stroke="currentColor" stroke-width="4"/>',
  menu: '<path fill="#78d4ff" stroke="none" d="M3 42 23 4 33 24 23 19 12 39zM17 42l7-14 11 5 6 10-17-5z"/>',
  list: '<path stroke="currentColor" stroke-width="3" d="M7 11h3m7 0h24M7 24h3m7 0h24M7 37h3m7 0h24"/>',
};
export function icon(key) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#1b3652" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">' +
    (pictures[key] || pictures.guide) +
    "</svg>"
  );
}
