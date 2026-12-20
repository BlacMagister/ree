import { letters } from "../art/letters";
import { c, ink, surface } from "./core";
const glyphs = Object.keys(letters);
const index = new Map(glyphs.map((key, i) => [key, i]));
const cache = new Map<string, HTMLCanvasElement>();
function sheet(color: string) {
  const g = surface(glyphs.length * 8, 9);
  for (const outline of [true, false]) {
    g.fillStyle = outline ? ink : color;
    glyphs.forEach((key, i) =>
      letters[key].forEach((row, y) => {
        for (let x = 0; x < 5; x++)
          if (row & (16 >> x)) {
            const size = outline ? 3 : 1,
              pad = outline ? 0 : 1;
            g.fillRect(i * 8 + x + pad, y + pad, size, size);
          }
      }),
    );
  }
  cache.set(color, g.canvas);
  return g.canvas;
}
export function label(
  x: number,
  y: number,
  text: string,
  color: string,
  size = 1,
) {
  const atlas = cache.get(color) ?? sheet(color);
  const left = Math.round(x - ((text.length * 6 + 1) * size) / 2);
  for (const [i, key] of [...text.toUpperCase()].entries()) {
    const slot = index.get(key) ?? index.get("?")!;
    c.drawImage(
      atlas,
      slot * 8,
      0,
      7,
      9,
      left + i * 6 * size,
      Math.round(y) - 8 * size,
      7 * size,
      9 * size,
    );
  }
}
