import { menu } from "./menu";
import { tone, music } from "./sound";
import { art, icon } from "./icons";
import { load, save } from "./save";
import { level, tick, stats, drink } from "./game";
const c = document.querySelector("canvas")!.getContext("2d")!;
const el = (id: string) => document.getElementById(id)!;
el("attack").innerHTML = icon("Pedang") + "Tebas";
el("nova").innerHTML = icon("Nova") + '<div id="timer">Nova</div>';
const saved = load();
const s = saved ?? level();
let paused = !!saved && s.active;
let lastSave = performance.now();
function persist() {
  lastSave = performance.now();
  el("saveError").hidden = save(s);
}
addEventListener("pagehide", persist);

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
const sheet = el("sheet") as HTMLDialogElement;
function reset() {
  clearInput();
  Object.assign(s, level());
  paused = false;
  persist();
}
const showMenu = menu(s, reset, persist);
function openBag(i = 0) {
  clearInput();
  persist();
  showMenu(i);
}
el("skills").onclick = () => openBag();
el("character").innerHTML = icon("Zirah") + "Status";
el("talents").innerHTML = icon("Kristal") + '<div id="available"></div>';
el("potion").innerHTML = icon("Ramuan") + '<div id="stock"></div>';
el("character").onclick = () => openBag(1);
el("talents").onclick = () => openBag(2);
el("potion").onclick = () => {
  if (drink(s)) {
    tone(400, 660);
    persist();
  }
};
sheet.onclose = () => {
  clearInput();
  el("skills").blur();
};
function toggle() {
  clearInput();
  if (!s.hp) {
    reset();
  } else paused = !paused;
}
el("pause").onclick = () => {
  toggle();
  el("pause").blur();
};
onkeydown = (e) => {
  if (sheet.open) return;
  const k = e.key.toLowerCase();
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === "i" || k === "k" || k === "c")
    return openBag(k === "i" ? 0 : k === "c" ? 1 : 2);
  if (!paused && k === "q") {
    if (drink(s)) persist();
    return;
  }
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
  persist();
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
for (const control of [pad, el("attack"), el("nova"), el("dash")]) {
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
const bat = [
  "p             p",
  "pp  r     r  pp",
  "ppp pp   pp ppp",
  " ppppppppppppp ",
  " ppbbwbbbwbbpp ",
  "  pppgrrrgppp  ",
  "  p pwwwwwp p  ",
  "     pp pp     ",
];
const rock = [
  "   sssss   ",
  "  sssssss  ",
  "  sbrrrbs  ",
  "  sbbbbbs  ",
  "sssgggggsss",
  "ssssspsssss",
  "sssspwpssss",
  "ssssspsssss",
  "ggsssssssgg",
  "sssgggggsss",
  "ss sssss ss",
  "   ss ss   ",
  "  sss sss  ",
];
const mage = [
  "     m     ",
  "    mpp    ",
  "   mpppp   ",
  "  mpppppp  ",
  " ppbbbbbpp ",
  " pbmmbmmbp ",
  "  pbbbbbp  ",
  "   ggggg   ",
  "  ppmmppp  ",
  " ppmmmmppp ",
  "mpppmmppppm",
  "  ppmmppp  ",
  " pppmmpppp ",
  "mmmmmmmmmmm",
];
const forms = [
  ghost,
  bat,
  rock,
  mage,
  ghost.map((r) => r.replaceAll("p", "r")),
  mage.map((r) => r.replaceAll("p", "s")),
  rock.map((r) => r.replaceAll("s", "g")),
];
function label(x: number, y: number, text: string, color: string) {
  c.save();
  c.font = text.endsWith("!") ? "bold 15px monospace" : "bold 10px monospace";
  c.textAlign = "center";
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.strokeText(text, x, y);
  c.fillStyle = color;
  c.fillText(text, x, y);
  c.restore();
}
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
      box(x, y, 23, 15, s.zone.tiles[n % 4]);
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
    box(x - 11, 0, 22, 41, s.zone.accent);
    for (let j = -8; j <= 8; j++)
      box(x - 6 + Math.abs(j) * 0.75, j + 19, 13 - Math.abs(j) * 1.5, 1, gold);
    box(x - 1, 14, 3, 11, ink);
  }
  const sunset = s.zone.name === "Senja";
  if (sunset || s.zone.name === "Astral") {
    for (let i = 0; i < 48; i++)
      box(
        0,
        i,
        480,
        1,
        sunset
          ? ["#55254e", "#913557", "#e15d53", "#ffae64"][i >> 4]
          : "#110d31",
      );
    for (let i = 0; i < 75; i++)
      box((i * 83) % 480, (i * i * 13) % 47, 1, 1, "#fff2db");
    for (const x of [0, 456])
      box(x, 48, 24, 222, sunset ? "#73304b" : "#140f31");
    const moon = sunset ? 112 : 368;
    glow(moon, 23, 55, s.zone.accent + "88");
    for (let i = -17; i <= 17; i++) {
      const r = Math.round(Math.sqrt(289 - i * i));
      box(moon - r, 23 + i, r * 2, 1, sunset ? "#ffe598" : "#dccbfc");
      if (!sunset) box(moon - r + 7, 20 + i, r * 2, 1, "#110d31");
    }
    for (let i = 0; i < 60; i++) {
      const h = 5 + ((i * 37) % 19);
      box(i * 8, 48 - h, 8, h, ink);
      if (i % 3 === 0) box(i * 8 + 3, 44 - h, 2, 5, ink);
      box(i * 8 + 3, 51 - h, 2, 3, s.zone.accent);
    }
    if (!sunset)
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = "#7560be";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(240, 150, 60 + i * 28, 36 + i * 16, 0, 0, Math.PI * 2);
        c.stroke();
      }
  }
  if (s.zone.name !== "Benteng")
    for (let i = 0; i < 44; i++) {
      const x = (i * 103 + Math.sin(t + i) * 6 + 480) % 480;
      const y =
        (i * 61 +
          (sunset || s.zone.name === "Kaldera" ? -1 : 1) * ((t * 20) % 270) +
          270) %
        270;
      box(x, y, 2, 2, s.zone.name === "Gletser" ? "#c5efff" : s.zone.accent);
    }
  for (const [x, y] of s.zone.pools) {
    glow(x, y, 36, s.zone.accent + "aa");
    for (let j = -11; j <= 11; j++) {
      const w = Math.floor(Math.sqrt(121 - j * j)) * 2;
      box(
        x - w,
        y + j * 2,
        w * 2,
        2,
        Math.abs(j) > 9 ? s.zone.accent : "#151631",
      );
      if (j % 3 === 0)
        box(x + Math.sin(t + j) * w * 0.6 - 2, y + j * 2, 5, 1, s.zone.accent);
    }
  }
  const open = !s.enemies.length;
  if (open && !s.found && s.seals < 5) {
    glow(s.rune.x, s.rune.y, 16 + Math.sin(t * 4) * 5, "#ffda6b99");
    label(s.rune.x, s.rune.y + 4, "✦", gold);
  }
  if (s.found || s.seals === 5) {
    const catX = 272 + Math.round(Math.sin(t) * 5);
    box(catX, 28, 16, 12, ink);
    box(catX, 25, 4, 5, ink);
    box(catX + 12, 25, 4, 5, ink);
    box(catX + 3, 32, 3, 2, gold);
    box(catX + 10, 32, 3, 2, gold);
    box(catX + 2, 39, 12, 2, mint);
    label(catX + 9, 19, "Miau!", gold);
  }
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
let last = performance.now(),
  stopUntil = 0,
  shakeUntil = 0;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let fragments: {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
}[] = [];

function draw(now: number) {
  const t = now / 1000;
  const previousFloor = s.floor;
  const playing = s.active && s.hp && !paused && !sheet.open;
  const before = s.enemies;
  const previousHurt = s.hurt;
  const oldDash = s.dash;
  const frozen = now < stopUntil;
  const oldCount = s.enemies.length;
  const oldLife = s.hp;
  const oldDrops = s.drops.length,
    oldCool = s.cool,
    oldNova = s.nova,
    oldSeals = s.seals;
  const held = (a: string) => Number(keys.has(a) || taps.has(a));
  if (!paused && !sheet.open && !frozen)
    tick(
      s,
      Math.min(0.05, (now - last) / 1000),
      held("d") - held("a"),
      held("s") - held("w"),
      held(" ") > 0,
      held("e") > 0,
      taps.has("shift"),
    );
  if (!frozen) taps.clear();
  const defeated = before.filter((e) => e.hp <= 0);
  if (
    !frozen &&
    playing &&
    (defeated.length ||
      s.hurt > previousHurt ||
      before.some((e) => e.flash === 0.16))
  ) {
    stopUntil = now + 40;
    shakeUntil = now + (defeated.length || s.hurt > previousHurt ? 135 : 65);
    for (const e of defeated)
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6;
        fragments.push({
          x: e.x,
          y: e.y - 10,
          vx: Math.cos(angle) * (65 + i * 4),
          vy: Math.sin(angle) * 90 - 55,
          born: now,
        });
      }
  }
  music(s.floor - 1, Boolean(playing && s.hp));
  if (oldLife && !s.hp) tone(392, 49, 1.2, "triangle");
  else if (s.dash > oldDash) tone(680, 110, 0.16);
  else if (defeated.length) tone(260, 70, 0.18, "triangle");
  else if (
    !frozen &&
    playing &&
    s.effects.some((f) => f.time === 0.85 && f.text.endsWith("!"))
  )
    tone(900, 1500, 0.18);
  if (previousFloor !== s.floor) clearInput();
  if (previousFloor !== s.floor || oldSeals !== s.seals) tone(392, 1046, 0.4);
  else if (oldLife > s.hp) tone(145, 43, 0.22, "triangle");
  else if (oldDrops > s.drops.length) tone(960, 1320, 0.14);
  else if (s.nova > oldNova) tone(300, 1000, 0.35);
  else if (s.cool > oldCool) tone(400, 75, 0.11, "triangle");
  if (
    oldDrops !== s.drops.length ||
    oldSeals !== s.seals ||
    oldLife !== s.hp ||
    oldCount !== s.enemies.length ||
    previousFloor !== s.floor ||
    (playing && now - lastSave >= 1500)
  )
    persist();
  last = now;
  c.save();
  if (!reduceMotion.matches && now < shakeUntil) {
    box(0, 0, 480, 270, ink);
    const strength = (shakeUntil - now) / 40;
    c.translate(
      Math.round(Math.cos(now) * strength),
      Math.round(Math.sin(now * 0.74) * strength),
    );
  }
  arena(t);
  for (const w of s.warnings) {
    c.beginPath();
    c.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    c.fillStyle = "#fe193958";
    c.fill();
    c.strokeStyle = "#ff7575";
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.arc(w.x, w.y, w.radius * (1 - w.time), 0, Math.PI * 2);
    c.stroke();
  }
  for (const drop of s.drops) {
    glow(drop.x, drop.y, 16, "#ffcf7999");
    c.imageSmoothingEnabled = false;
    c.drawImage(
      art.get(drop.item)!,
      Math.round(drop.x) - 9,
      Math.round(drop.y) - 9,
      18,
      18,
    );
  }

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
    sprite(
      forms[e.kind],
      e.x,
      e.y - 4 + Math.sin(t * 4 + e.x) * 2,
      e.flash > 0,
    );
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
  if (s.dash)
    for (let i = 1; i <= 5; i++)
      glow(x - i * s.dx * 7, y - 12 - i * s.dy * 7, 14, "#aa8cff66");
  glow(x, y - 10, 32, "#58ffe54d");
  box(x - 13, y, 26, 4, ink);
  sprite(knight, x, y, s.hurt > 0.64, s.face);
  c.save();
  c.translate(x, y - 9);
  const angle = s.cool > 0.15 ? (0.43 - s.cool) * 23 : 0.7;
  c.rotate(angle * s.face);
  if (s.weapon === 1) {
    box(-1, -52, 3, 52, gold);
    box(-3, -54, 7, 9, mint);
  } else if (s.weapon === 2) {
    box(-2, -35, 4, 35, gold);
    glow(0, -35, 13, "#e980ffcc");
    box(-4, -39, 8, 8, "#ffa8ff");
  } else {
    box(-2, -33, 4, 21, mint);
    box(-1, -34, 2, 19, "white");
    box(-6, -14, 12, 3, gold);
  }
  if (s.cool > 0.15) {
    c.beginPath();
    c.arc(
      0,
      0,
      s.weapon === 1 ? 54 : 35,
      -Math.PI / 2 - s.face * 2.5,
      -Math.PI / 2,
      s.face < 0,
    );
    c.strokeStyle = mint;
    c.lineWidth = 4;
    c.stroke();
  }
  c.restore();
  fragments = fragments.filter((f) => now - f.born < 460);
  if (!reduceMotion.matches)
    for (const [i, f] of fragments.entries()) {
      const age = (now - f.born) / 1000;
      box(
        f.x + age * f.vx,
        f.y + age * f.vy + 230 * age * age,
        age > 0.26 ? 2 : 3,
        2,
        [gold, mint, "#ef6792"][i % 3],
      );
    }
  c.restore();
  for (const f of s.effects)
    label(
      Math.max(32, Math.min(448, f.x)),
      Math.max(12, f.y - 28 - (0.85 - f.time) * 32),
      f.text,
      f.color,
    );
  if (s.effects.some((f) => f.text.endsWith("!") && f.time > 0.35))
    label(51, 37, "KRITIS", gold);
  if (s.combo) {
    label(52, 19, "KOMBO ×" + s.combo, gold);
    box(10, 24, (84 * s.chain) / 2.5, 2, mint);
  }
  const boss = s.enemies.find((e) => e.boss);
  if (boss) {
    box(170, 4, 140, 16, ink);
    box(170, 18, (140 * boss.hp) / boss.maxHp, 3, "#ff5269");
    label(240, 15, boss.name + "  " + boss.hp + "/" + boss.maxHp, gold);
  }
  if (!s.hp || paused) {
    box(0, 0, 480, 270, "#0b071ccc");
    c.fillStyle = gold;
    c.textAlign = "center";
    c.font = "bold 22px Georgia";
    c.fillText(paused ? "Jeda" : "Kamu gugur", 240, 126);
    label(
      240,
      149,
      "Lantai " +
        s.floor +
        "  ·  " +
        s.zone.name +
        "  ·  Lv " +
        (1 + Math.floor(s.xp / 100)),
      mint,
    );
    label(
      240,
      171,
      paused ? "Tekan Lanjut untuk bermain" : "Main lagi dari lantai 1",
      gold,
    );
  }
  if (!s.active && !paused && s.hp) {
    box(128, 249, 224, 17, "#120e24ee");
    label(
      240,
      261,
      s.floor === 1
        ? "Bergerak atau tebas untuk mulai"
        : "Lantai " + s.floor + " · " + s.zone.name,
      gold,
    );
  }
  el("nova").style.setProperty("--charge", 100 - s.nova * 20 + "%");
  el("dash").textContent = s.charges ? "Dash" : s.dashCD.toFixed(1);
  el("dash").style.setProperty("--charge", 100 * (1 - s.dashCD / 1.2) + "%");
  el("timer").textContent = s.nova ? Math.ceil(s.nova) + " dtk" : "Nova";
  el("xp").textContent =
    "Lv " + (1 + Math.floor(s.xp / 100)) + " · " + (s.xp % 100) + "/100 XP";
  const a = stats(s);
  el("stock").textContent = "×" + s.bag.Ramuan;
  el("available").textContent = a.points ? "Skill +" + a.points : "Skill";
  (el("potion") as HTMLButtonElement).disabled =
    !s.hp || !s.bag.Ramuan || s.hp >= a.max || paused;
  el("skills").textContent = a.points ? "Tas ◆" + a.points : "Tas";
  el("xp").style.setProperty("--xp", (s.xp % 100) + "%");
  el("skills").classList.toggle("ready", a.points > 0);
  el("hp").style.setProperty("--life", (s.hp / a.max) * 100 + "%");
  el("hp").textContent = "♥ " + s.hp + "/" + a.max;
  el("floor").textContent = "LANTAI " + s.floor + " · " + s.zone.name;
  el("status").textContent = s.enemies.length
    ? "☠ " +
      s.enemies.length +
      (s.enemies.some((e) => e.boss) ? " · Boss" : " penjaga")
    : "↑ Naik tangga";
  el("pause").textContent = !s.hp ? "Main lagi" : paused ? "Lanjut" : "Jeda";
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
