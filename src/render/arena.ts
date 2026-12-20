import type { State } from "../game";
import { c, box, surface, brush, ink, gold, mint } from "./core";
import { glow, light } from "./lighting";
import { label } from "./font";
const background = surface(480, 270);
let key = "";
function bake(s: State) {
  const c = background,
    box = brush(c),
    glow = light(c);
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
    }
  }
}
export function arena(s: State, t: number) {
  const next = s.floor + ":" + s.zone.name;
  if (key !== next) {
    bake(s);
    key = next;
  }
  c.drawImage(background.canvas, 0, 0);
  const sunset = s.zone.name === "Senja";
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
  for (const [x, y] of s.zone.pools)
    for (let j = -9; j <= 9; j += 3) {
      const w = Math.floor(Math.sqrt(121 - j * j)) * 2;
      box(x + Math.sin(t + j) * w * 0.6 - 2, y + j * 2, 5, 1, s.zone.accent);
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
