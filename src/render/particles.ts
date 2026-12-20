import { box, gold, mint } from "./core";
import type { Point } from "../game";
import { slot } from "./order";
const particles = Array.from({ length: 96 }, () => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  born: -Infinity,
}));
const colors = [gold, mint, "#ef6792"];
let next = 0;
export function burst(e: Point, now: number) {
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const f = particles[slot(next++, particles.length)];
    f.x = e.x;
    f.y = e.y - 10;
    f.vx = Math.cos(angle) * (65 + i * 4);
    f.vy = Math.sin(angle) * 90 - 55;
    f.born = now;
  }
}
export function fragments(now: number) {
  for (let i = 0; i < particles.length; i++) {
    const f = particles[i];
    const age = (now - f.born) / 1000;
    if (age < 0.46)
      box(
        f.x + age * f.vx,
        f.y + age * f.vy + 230 * age * age,
        age > 0.26 ? 2 : 3,
        2,
        colors[i % 3],
      );
  }
}
