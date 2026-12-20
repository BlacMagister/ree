import { items, level, stats, type State } from "./game";

export const saveKey = "benteng-senja.run.v1";
const natural = (v: number) => Number.isSafeInteger(v) && v >= 0;
const point = (p: { x: number; y: number }) =>
  Number.isFinite(p.x) && Number.isFinite(p.y);

export function restore(raw: string | null): State | null {
  if (!raw) return null;
  try {
    const s: State = JSON.parse(raw);
    if (
      !natural(s.floor) ||
      !s.floor ||
      !natural(s.hp) ||
      !s.hp ||
      !point(s.hero) ||
      ![
        s.xp,
        s.seals,
        s.weapon,
        s.ranks.blade,
        s.ranks.nova,
        s.ranks.vitality,
        ...items.map((k) => s.bag[k]),
      ].every(natural) ||
      s.weapon > 2 ||
      s.seals > 5 ||
      ![s.nova, s.cool, s.hurt].every(Number.isFinite) ||
      ![1, -1].includes(s.face) ||
      stats(s).points < 0 ||
      s.hp > stats(s).max
    )
      return null;
    if (
      !s.enemies.every(
        (e) =>
          point(e) &&
          natural(e.kind) &&
          e.kind < 7 &&
          e.hp > 0 &&
          [e.hp, e.maxHp, e.hit, e.speed, e.flash, e.cast].every(
            Number.isFinite,
          ) &&
          (e.loot === null || items.includes(e.loot)),
      ) ||
      !s.drops.every((d) => point(d) && items.includes(d.item)) ||
      !s.warnings.every(
        (w) => point(w) && [w.radius, w.time, w.hit].every(Number.isFinite),
      )
    )
      return null;
    const { zone, rune } = level(s.floor);
    return { ...s, zone, rune, effects: [] };
  } catch {
    return null;
  }
}
export function load() {
  try {
    return restore(localStorage.getItem(saveKey));
  } catch {
    return null;
  }
}
export function save(s: State) {
  try {
    if (s.hp)
      localStorage.setItem(saveKey, JSON.stringify({ ...s, effects: [] }));
    else localStorage.removeItem(saveKey);
    return true;
  } catch {
    return false;
  }
}
