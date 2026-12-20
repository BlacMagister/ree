export const ink = "#120e24",
  gold = "#ffc46c",
  mint = "#76ffdf";
export function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return ctx;
}
export function brush(ctx: CanvasRenderingContext2D) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
}
export const c = document.querySelector("canvas")!.getContext("2d")!;
c.imageSmoothingEnabled = false;
export const box = brush(c);
