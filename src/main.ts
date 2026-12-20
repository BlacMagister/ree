import { level, tick } from "./game";
const c = document.querySelector("canvas")!.getContext("2d")!;
const el = (id: string) => document.getElementById(id)!;
const s = level();
const keys = new Set<string>();
const keyboard = new Set<string>();
const fingers = new Map<number, string[]>();
const buttons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-key]"),
);
const pad = el("pad");
const aliases: Record<string, string> = {
  arrowup: "w",
  arrowdown: "s",
  arrowleft: "a",
  arrowright: "d",
};
const taps = new Set<string>();
function sync() {
  keys.clear();
  for (const key of keyboard) keys.add(aliases[key] ?? key);
  for (const directions of fingers.values())
    for (const key of directions) keys.add(key);
  for (const b of buttons) b.classList.toggle("down", keys.has(b.dataset.key!));
}
function clearInput() {
  keyboard.clear();
  fingers.clear();
  taps.clear();
  sync();
}
let paused = false;
function toggle() {
  clearInput();
  if (!s.hp) {
    Object.assign(s, level());
    paused = false;
  } else paused = !paused;
}
el("pause").onclick = () => {
  toggle();
  el("pause").blur();
};
onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  if (e.repeat) return;
  if (k === "p" || (!s.hp && k === "r")) return toggle();
  if (paused || !s.hp) return;
  keyboard.add(k);
  taps.add(aliases[k] ?? k);
  sync();
};
onkeyup = (e) => {
  keyboard.delete(e.key.toLowerCase());
  sync();
};
function suspend() {
  clearInput();
  if (s.active && s.hp) paused = true;
}
onblur = suspend;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
function direction(e: PointerEvent) {
  const r = pad.getBoundingClientRect();
  const x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2;
  const result: string[] = [];
  if (Math.hypot(x, y) < 12) return result;
  if (Math.abs(x) > 0.42 * Math.abs(y)) result.push(x > 0 ? "d" : "a");
  if (Math.abs(y) > 0.42 * Math.abs(x)) result.push(y > 0 ? "s" : "w");
  return result;
}
for (const control of [pad, el("attack"), el("nova")]) {
  control.oncontextmenu = (e) => e.preventDefault();
  control.onpointerdown = (e) => {
    if (paused || !s.hp || e.button !== 0) return;
    e.preventDefault();
    control.setPointerCapture(e.pointerId);
    const values = control === pad ? direction(e) : [control.dataset.key!];
    fingers.set(e.pointerId, values);
    values.forEach((k) => taps.add(k));
    sync();
  };
  control.onpointermove = (e) => {
    if (control === pad && fingers.has(e.pointerId)) {
      fingers.set(e.pointerId, direction(e));
      sync();
    }
  };
  const release = (e: PointerEvent) => {
    fingers.delete(e.pointerId);
    sync();
  };
  control.onpointerup = control.onlostpointercapture = release;
  control.onpointercancel = (e) => {
    fingers.get(e.pointerId)?.forEach((k) => taps.delete(k));
    release(e);
  };
}
function box(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function glow(x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
const ink = "#120e24",
  gold = "#ffc46c",
  mint = "#76ffdf";
const knight = [
  "      rr     ",
  "    rrrr     ",
  "   rrr       ",
  "   wwwww     ",
  "  wwwwsss    ",
  "  wswssss    ",
  "  ssbbbbb    ",
  "  ssbmmmb    ",
  "  sssssss    ",
  " rrggggg     ",
  "rrwsssssw    ",
  "rrssswsss    ",
  "rrsgggggs    ",
  "r ss   ss    ",
];
const ghost = [
  "w         w",
  "sw       ws",
  " sspppppss ",
  "  ppppppp  ",
  " pwwwwwwwp ",
  " pwwwwwwwp ",
  " pwbbwbbwp ",
  " pwrrwrrwp ",
  "  swwwwws  ",
  "   swsws   ",
  "  ppprppp  ",
  " ppppppppp ",
  " pp ppp pp ",
  " p   p   p ",
];
const colors: Record<string, string> = {
  r: "#ff405e",
  p: "#8851bc",
  w: "#fff3d6",
  s: "#959bd0",
  b: ink,
  g: gold,
  m: mint,
};
function sprite(
  rows: string[],
  x: number,
  y: number,
  flash: boolean,
  face = 1,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(face, 1);
  for (const outline of [true, false])
    rows.forEach((row, j) =>
      [...row].forEach((k, i) => {
        if (k === " ") return;
        const a = i * 2 - row.length,
          b = j * 2 - 25;
        if (outline) box(a - 1, b - 1, 4, 4, ink);
        else box(a, b, 2, 2, flash ? "white" : colors[k]);
      }),
    );
  c.restore();
}
function arena(t: number) {
  box(0, 0, 480, 270, ink);
  for (let j = 3; j < 16; j++)
    for (let i = 1; i < 19; i++) {
      const x = i * 24,
        y = j * 16,
        n = Math.abs(Math.sin(i * 19 + j * 83 + s.floor) * 999) | 0;
      box(x, y, 23, 15, ["#34304e", "#383553", "#302e49", "#403958"][n % 4]);
      box(x, y, 23, 1, "#514964");
      box(x + (n % 17), y + 4 + (n % 9), 4, 1, "#28253f");
      if (n % 7 === 0)
        for (let k = 0; k < 4; k++) box(x + k * 2, y + k * 2, 3, 2, ink);
    }
  for (let j = 0; j < 4; j++)
    for (let i = -1; i < 16; i++) {
      const x = i * 32 + (j % 2) * 16;
      box(x, j * 12, 31, 11, j % 2 ? "#453956" : "#392f4e");
      box(x, j * 12, 31, 2, "#625273");
    }
  for (const x of [0, 456])
    for (let y = 48; y < 270; y += 16) {
      box(x, y, 23, 15, "#342c49");
      box(x, y, 23, 3, "#645476");
    }
  for (const x of [36, 153, 201, 279, 327, 444]) {
    box(x - 9, 0, 18, 52, ink);
    box(x - 6, 0, 12, 49, "#564865");
    for (const y of [2, 39, 46]) {
      box(x - 10, y, 20, 6, "#796989");
      box(x - 10, y + 2, 20, 4, "#423551");
    }
  }
  for (const x of [94, 386]) {
    box(x - 15, 0, 30, 37, "#741c47");
    box(x - 11, 0, 22, 41, "#ac294c");
    for (let j = -8; j <= 8; j++)
      box(x - 6 + Math.abs(j) * 0.75, j + 19, 13 - Math.abs(j) * 1.5, 1, gold);
    box(x - 1, 14, 3, 11, ink);
  }
  const open = !s.enemies.length;
  box(214, 8, 52, 40, ink);
  box(220, 3, 40, 8, ink);
  for (let i = 0; i < 6; i++)
    box(219 - i, 30 + i * 5, 42 + i * 2, 3, open ? mint : "#5d516f");
  if (!open) for (let x = 219; x < 266; x += 8) box(x, 8, 4, 39, "#81748c");
  else glow(240, 34, 57, "#41ffdaeb");
  for (const x of [19, 461, 161, 319])
    for (const y of x === 19 || x === 461 ? [101, 211] : [34]) {
      const h = 13 + Math.sin(t * 9 + x) * 3;
      box(x - 3, y, 6, 12, ink);
      box(x - 6, y, 12, 4, gold);
      glow(x, y - 6, 57, "#ff7423ad");
      box(x - 4, y - 9, 9, 10, "#ff6833");
      box(x - 2, y - h, 5, h, gold);
      box(x - 1, y - 6, 3, 7, "#fffbd2");
    }
}
let last = performance.now();
function draw(now: number) {
  const t = now / 1000;
  const held = (a: string) => Number(keys.has(a) || taps.has(a));
  if (!paused)
    tick(
      s,
      Math.min(0.05, (now - last) / 1000),
      held("d") - held("a"),
      held("s") - held("w"),
      held(" ") > 0,
      held("e") > 0,
    );
  taps.clear();
  last = now;
  arena(t);
  if (s.nova > 4.6) {
    c.beginPath();
    c.arc(s.hero.x, s.hero.y, (95 * (5 - s.nova)) / 0.4, 0, Math.PI * 2);
    c.lineWidth = 4;
    c.strokeStyle = mint;
    c.stroke();
  }

  for (const e of s.enemies) {
    box(e.x - 11, e.y, 22, 4, "#18152c");
    if (e.boss) {
      glow(e.x, e.y - 14, 36, "#ff344889");
      box(e.x - 9, e.y - 34, 18, 5, gold);
      for (const offset of [-9, -1, 7]) box(e.x + offset, e.y - 38, 3, 6, gold);
    }
    sprite(ghost, e.x, e.y - 4 + Math.sin(t * 4 + e.x) * 2, e.flash > 0);
    box(e.x - 10, e.y - (e.boss ? 43 : 35), 20, 2, ink);
    box(
      e.x - 10,
      e.y - (e.boss ? 43 : 35),
      (20 * e.hp) / e.maxHp,
      2,
      "#ff527a",
    );
  }
  const { x, y } = s.hero;
  glow(x, y - 10, 32, "#58ffe54d");
  box(x - 13, y, 26, 4, ink);
  sprite(knight, x, y, s.hurt > 0.64, s.face);
  c.save();
  c.translate(x, y - 9);
  const angle = s.cool > 0.15 ? (0.43 - s.cool) * 23 : 0.7;
  c.rotate(angle * s.face);
  box(-2, -33, 4, 21, mint);
  box(-1, -34, 2, 19, "white");
  box(-6, -14, 12, 3, gold);
  if (s.cool > 0.15) {
    c.beginPath();
    c.arc(0, 0, 35, -Math.PI / 2 - s.face * 2.5, -Math.PI / 2, s.face < 0);
    c.strokeStyle = mint;
    c.lineWidth = 4;
    c.stroke();
  }
  c.restore();
  if (!s.hp || paused) {
    box(0, 0, 480, 270, "#0b071ccc");
    c.fillStyle = gold;
    c.textAlign = "center";
    c.font = "bold 22px Georgia";
    c.fillText(paused ? "Jeda" : "Kamu gugur", 240, 135);
  }
  el("nova").textContent = s.nova ? Math.ceil(s.nova) + " dtk" : "Nova";
  el("xp").textContent =
    "Lv " + (1 + Math.floor(s.xp / 100)) + " · " + (s.xp % 100) + "/100 XP";
  el("hp").textContent = "♥ " + s.hp + " / 100";
  el("floor").textContent = "LANTAI " + s.floor;
  el("status").textContent = s.enemies.length
    ? "☠ " +
      s.enemies.length +
      (s.enemies.some((e) => e.boss) ? " · Boss" : " penjaga")
    : "↑ Naik tangga";
  el("pause").textContent = !s.hp ? "Main lagi" : paused ? "Lanjut" : "Jeda";
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
