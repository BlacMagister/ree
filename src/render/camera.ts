import { c, box, ink } from "./core";
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let until = 0;
export function impact(now: number, heavy: boolean) {
  until = now + (heavy ? 135 : 65);
}
export function begin(now: number) {
  c.save();
  if (!reduceMotion.matches && now < until) {
    box(0, 0, 480, 270, ink);
    const strength = (until - now) / 40;
    c.translate(
      Math.round(Math.cos(now) * strength),
      Math.round(Math.sin(now * 0.74) * strength),
    );
  }
}
