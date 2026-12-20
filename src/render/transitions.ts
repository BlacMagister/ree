import { label } from "./font";
import { box, gold, mint } from "./core";
import type { State } from "../game";
export function overlay(s: State, paused: boolean) {
  if (!s.hp || paused) {
    box(0, 0, 480, 270, "#0b071ccc");
    label(240, 126, paused ? "Jeda" : "Kamu gugur", gold, 2);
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
      2,
    );
  }
  if (!s.active && !paused && s.hp) {
    box(94, 246, 292, 22, "#120e24ee");
    label(
      240,
      264,
      s.floor === 1
        ? "Gerak / tebas untuk main"
        : "Lantai " + s.floor + " · " + s.zone.name,
      gold,
      2,
    );
  }
}
