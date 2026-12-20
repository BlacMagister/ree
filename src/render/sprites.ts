import { forms, knight, colors } from "../art/actors";
import { c, ink, gold, mint, box, surface } from "./core";
import { glow } from "./lighting";
import { depthOrder, facingFrame } from "./order";
import type { State } from "../game";
const actors = [...forms, knight];
const atlas = surface(actors.length * 40, 80);
actors.forEach((rows, id) => {
  for (const edge of [true, false])
    rows.forEach((row, j) =>
      [...row].forEach((key, i) => {
        if (key === " ") return;
        const x = id * 40 + 20 + i * 2 - row.length,
          y = 5 + j * 2;
        atlas.fillStyle = edge ? ink : colors[key];
        if (edge) atlas.fillRect(x - 1, y - 1, 4, 4);
        else atlas.fillRect(x, y, 2, 2);
      }),
    );
});
atlas.drawImage(
  atlas.canvas,
  0,
  0,
  atlas.canvas.width,
  40,
  0,
  40,
  atlas.canvas.width,
  40,
);
atlas.globalCompositeOperation = "source-atop";
atlas.fillStyle = "#fff6daaf";
atlas.fillRect(0, 40, atlas.canvas.width, 40);
function sprite(id: number, x: number, y: number, flash: boolean, face = 1) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(face, 1);
  c.drawImage(atlas.canvas, id * 40, flash ? 40 : 0, 40, 40, -20, -30, 40, 40);
  c.restore();
}
const shadow = surface(32, 10);
shadow.fillStyle = "#08061999";
shadow.beginPath();
shadow.ellipse(16, 5, 15, 4, 0, 0, 2 * Math.PI);
shadow.fill();
export function drawActors(s: State, t: number) {
  const order = depthOrder(s.enemies, s.hero);
  for (const e of order)
    c.drawImage(shadow.canvas, Math.round(e.x) - 16, Math.round(e.y) - 4);
  for (const e of order) {
    if (!("kind" in e)) {
      hero(s);
      continue;
    }
    if (e.boss) {
      glow(e.x, e.y - 14, 36, "#ff344889");
      box(e.x - 9, e.y - 34, 18, 5, gold);
      for (const offset of [-9, -1, 7]) box(e.x + offset, e.y - 38, 3, 6, gold);
    }
    sprite(e.kind, e.x, e.y - 4 + Math.sin(t * 4 + e.x) * 2, e.flash > 0);
    box(e.x - 10, e.y - (e.boss ? 43 : 35), 20, 2, ink);
    box(
      e.x - 10,
      e.y - (e.boss ? 43 : 35),
      (20 * e.hp) / e.maxHp,
      2,
      "#ff527a",
    );
  }
}
function hero(s: State) {
  const { x, y } = s.hero;
  if (s.dash)
    for (let i = 1; i <= 5; i++)
      glow(x - i * s.dx * 7, y - 12 - i * s.dy * 7, 14, "#aa8cff66");
  glow(x, y - 10, 32, "#58ffe54d");

  sprite(forms.length, x, y, s.hurt > 0.64, s.face);
  weapon(s);
}
// Snap every rotation to the pixel grid once, then select a frame by angle.
const steps = 32,
  cell = 112;
const blades = surface(cell * steps, cell * 3);
for (let id = 0; id < 3; id++)
  for (let f = 0; f < steps; f++) {
    const a = (f * 2 * Math.PI) / steps,
      cs = Math.cos(a),
      sn = Math.sin(a);
    const length = [33, 54, 35][id];
    for (let y = -length; y < 0; y++)
      for (let x = -6; x < 7; x++) {
        let color = "";
        if (id === 0) {
          if (Math.abs(x) <= 1)
            color = y < -14 ? (x === -1 ? mint : "#fffbd5") : "#8f5133";
          if (y >= -14 && y < -11) color = gold;
        } else if (id === 1) {
          if (Math.abs(x) < 2) color = gold;
          if (y < -44 && Math.abs(x) <= (y < -51 ? 1 : 3)) color = mint;
        } else {
          if (Math.abs(x) < 2) color = gold;
          if (Math.abs(x) + Math.abs(y + 30) < 6)
            color = y < -30 ? "#ffddff" : "#ca76ff";
        }
        if (!color) continue;
        blades.fillStyle = color;
        blades.fillRect(
          f * cell + 56 + Math.round(x * cs - y * sn),
          id * cell + 56 + Math.round(x * sn + y * cs),
          2,
          2,
        );
      }
  }
function weapon(s: State) {
  const swing = s.cool > 0.15;
  const a = (swing ? (0.43 - s.cool) * 23 : 0.7) * s.face;
  const f = facingFrame(a, steps);
  const x = Math.round(s.hero.x),
    y = Math.round(s.hero.y) - 9;
  c.drawImage(
    blades.canvas,
    f * cell,
    s.weapon * cell,
    cell,
    cell,
    x - 56,
    y - 56,
    cell,
    cell,
  );
  if (swing) {
    const end = a - Math.PI / 2;
    c.beginPath();
    c.arc(x, y, s.weapon === 1 ? 54 : 35, end - s.face * 2.5, end, s.face < 0);
    c.strokeStyle = mint;
    c.lineWidth = 4;
    c.stroke();
  }
}
