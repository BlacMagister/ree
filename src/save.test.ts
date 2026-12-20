import { expect, test } from "vitest";
import { level, upgrade } from "./game";
import { restore } from "./save";
test("restore preserves equipment, skill points, enemies and unfinished loot", () => {
  const s = level(5, 70);
  s.xp = 120;
  s.weapon = 2;
  s.bag.Ramuan = 3;
  s.seals = 1;
  upgrade(s, "blade");
  s.drops.push({ x: 80, y: 112, item: "Kristal" });
  expect(restore(JSON.stringify(s))).toEqual(s);
});
test("unreadable, dead or invalid runs cannot resume", () => {
  for (const bad of [
    "{",
    "null",
    "{}",
    JSON.stringify(level(1, 0)),
    JSON.stringify({ ...level(), weapon: 7 }),
    JSON.stringify({ ...level(), bag: {} }),
  ])
    expect(restore(bad)).toBeNull();
});
test("dash and combo fields round-trip and out of range values are rejected", () => {
  const s = level();
  s.dash = 0.15;
  s.dashCD = 1.15;
  s.dx = 1;
  s.charges = 0;
  s.combo = 4;
  s.chain = 1.5;
  expect(restore(JSON.stringify(s))).toEqual(s);
  for (const bad of [
    { dash: 2 },
    { chain: 9 },
    { charges: -1 },
    { combo: -1 },
    { dx: 2 },
  ])
    expect(restore(JSON.stringify({ ...s, ...bad }))).toBeNull();
});
