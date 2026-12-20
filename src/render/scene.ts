import { c, mint } from "./core";
import { glow } from "./lighting";
import { begin, reduceMotion } from "./camera";
import { fragments } from "./particles";
import { arena } from "./arena";
import { hud } from "./hud";
import { drawActors } from "./sprites";
import { art } from "../icons";
import type { State } from "../game";
export function render(s: State, now: number, paused: boolean) {
  const t = now / 1000;
  begin(now);
  arena(s, t);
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

  drawActors(s, t);
  if (!reduceMotion.matches) fragments(now);
  c.restore();
  hud(s, paused);
}
