import { overlay } from "./transitions";
import { box, gold, ink, mint } from "./core";
import { label } from "./font";
import { type State, stats } from "../game";
const el = (id: string) => document.getElementById(id)!;
function text(id: string, value: string) {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
}
export function hud(s: State, paused: boolean) {
  for (const f of s.effects)
    label(
      Math.max(32, Math.min(448, f.x)),
      Math.max(12, f.y - 28 - (0.85 - f.time) * 32),
      f.text,
      f.color,
      f.text.endsWith("!") ? 2 : 1,
    );
  if (s.effects.some((f) => f.text.endsWith("!") && f.time > 0.35))
    label(51, 37, "KRITIS", gold);
  if (s.combo) {
    label(52, 19, "KOMBO ×" + s.combo, gold);
    box(10, 24, (84 * s.chain) / 2.5, 2, mint);
  }
  const boss = s.enemies.find((e) => e.boss);
  if (boss) {
    box(133, 2, 214, 21, ink);
    box(133, 21, (214 * boss.hp) / boss.maxHp, 3, "#ff5269");
    const title = boss.name + " " + boss.hp + "/" + boss.maxHp;
    label(240, 19, title, gold, title.length <= 17 ? 2 : 1);
  }
  overlay(s, paused);
  el("nova").style.setProperty("--charge", 100 - s.nova * 20 + "%");
  text("dash", s.charges ? "Dash" : s.dashCD.toFixed(1));
  el("dash").style.setProperty("--charge", 100 * (1 - s.dashCD / 1.2) + "%");
  text("timer", s.nova ? Math.ceil(s.nova) + " dtk" : "Nova");
  text(
    "xp",
    "Lv " + (1 + Math.floor(s.xp / 100)) + " · " + (s.xp % 100) + "/100 XP",
  );
  const a = stats(s);
  text("stock", "×" + s.bag.Ramuan);
  text("available", a.points ? "Skill +" + a.points : "Skill");
  (el("potion") as HTMLButtonElement).disabled =
    !s.hp || !s.bag.Ramuan || s.hp >= a.max || paused;
  text("skills", a.points ? "Tas ◆" + a.points : "Tas");
  el("xp").style.setProperty("--xp", (s.xp % 100) + "%");
  el("skills").classList.toggle("ready", a.points > 0);
  el("hp").style.setProperty("--life", (s.hp / a.max) * 100 + "%");
  text("hp", "♥ " + s.hp + "/" + a.max);
  text("floor", "LANTAI " + s.floor + " · " + s.zone.name);
  text(
    "status",
    s.enemies.length
      ? "☠ " +
          s.enemies.length +
          (s.enemies.some((e) => e.boss) ? " · Boss" : " penjaga")
      : "↑ Naik tangga",
  );
  text("pause", !s.hp ? "Main lagi" : paused ? "Lanjut" : "Jeda");
}
