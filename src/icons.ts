// One pixel per character. The inventory and world drops share the same art.
const designs = {
  Pedang: [
    "         ww",
    "        wmw",
    "       wms",
    "      wms",
    "     wms",
    " g  wms",
    " gg w s",
    "  gggs",
    "  oggg",
    " oo  gg",
    "g",
  ],
  Tombak: [
    "         wm",
    "        wmm",
    "       wmmw",
    "       mws",
    "      gg",
    "     oo",
    "    oo",
    "   go",
    "  oo",
    " oo",
    "g",
  ],
  Tongkat: [
    "       ppp",
    "      pwwvp",
    "     ppwvvv",
    "     gvvvv ",
    "      gggg",
    "     go g",
    "    oo",
    "   gg",
    "  oo",
    " oo",
    "g",
  ],
  Ramuan: [
    "   oooo",
    "   gggg",
    "   w  s",
    "  ww  ss",
    " ww    ss",
    " wrrrrrrs",
    " wrwwrrrs",
    " wrwwrdds",
    " srrrddds",
    "  sdddds",
    "   ssss",
  ],
  Zirah: [
    " gg     gg",
    "gmmg   gmmg",
    "mwwmgggmwwm",
    "mmwssssswmm",
    "ssmmgwgmmss",
    "  smmgmms",
    "  smmmmms",
    "  ssmwmss",
    "  ggggggg",
    "   sgggs",
    "    sss",
  ],
  Cincin: [
    "   pppp",
    "  pwwvvp",
    "  gpvvpgo",
    " gggooggo",
    "gg     ogg",
    "gw      og",
    "gw      og",
    "gg      og",
    " og    og",
    "  oggggo",
    "   oooo",
  ],
  Sepatu: [
    " gggggg",
    " gwgggg",
    "  oooo",
    "  ommo",
    "  oooo",
    "  ommoo",
    "  ooooogg",
    "  ogggoooo",
    "  oooooooo",
    "  sss ssss",
  ],
  Kristal: [
    "     w",
    "    wwp",
    "   wwppv",
    "  wppwpvv",
    " wpppwppvv",
    "  pppwppv",
    "  vppwpvv",
    "   vpwpv",
    "    vwv",
    "     v",
  ],
  Nova: [
    "     m",
    " m   w   m",
    "  m mmw m",
    "   mwwwm",
    "  mwwwwwm",
    "mwwwwwwwwwm",
    "  mwwwwwm",
    "   mwwwm",
    "  m mmw m",
    " m   w   m",
    "     m",
  ],
  Vitalitas: [
    " rr   rr",
    "rwwrrr rrr",
    "rwwrrrrrrd",
    "rrrrrrrrdd",
    " rrrrrrdd",
    "  rrrrdd",
    "   rrdd",
    "    rd",
  ],
} as const;
export type Icon = keyof typeof designs;
const palette: Record<string, string> = {
  w: "#fff6d9",
  s: "#8296c6",
  m: "#4fe5cc",
  g: "#ffce66",
  o: "#b96932",
  r: "#ff5070",
  d: "#a42659",
  p: "#df9bff",
  v: "#8851da",
};
export const art = new Map<Icon, HTMLCanvasElement>();
for (const name of Object.keys(designs) as Icon[]) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 13;
  const ctx = tile.getContext("2d")!;
  designs[name].forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (pixel === " ") return;
      ctx.fillStyle = palette[pixel];
      ctx.fillRect(x + 1, y + 1, 1, 1);
    }),
  );
  art.set(name, tile);
}
const images = new Map(
  [...art].map(([name, tile]) => [name, tile.toDataURL()]),
);
export function icon(name: Icon) {
  return '<img alt="" src="' + images.get(name) + '">';
}
