import { surface, c } from "./core";
const lights = new Map<string, HTMLCanvasElement>();
export function light(ctx: CanvasRenderingContext2D) {
  return (x: number, y: number, r: number, color: string) => {
    let sprite = lights.get(color);
    if (!sprite) {
      const g = surface(128, 128);
      const shade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      shade.addColorStop(0, color);
      shade.addColorStop(1, "transparent");
      g.fillStyle = shade;
      g.fillRect(0, 0, 128, 128);
      sprite = g.canvas;
      lights.set(color, sprite);
    }
    const radius = Math.round(r);
    ctx.drawImage(
      sprite,
      Math.round(x) - radius,
      Math.round(y) - radius,
      radius * 2,
      radius * 2,
    );
  };
}
export const glow = light(c);
