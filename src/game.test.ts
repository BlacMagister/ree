import { expect, test } from "vitest";
import { level, tick } from "./game";
test("guards wait for input and eventually kill an idle hero", () => {
  const s = level();
  tick(s, 0.05, 0, 0, false);
  expect(s.active).toBe(false);
  s.active = true;
  for (let i = 0; i < 500; i++) tick(s, 0.05, 0, 0, false);
  expect(s.hp).toBe(0);
});
test("locked stairs open after combat and heal on ascent", () => {
  const s = level(1, 70, () => 0.5);
  s.hero.y = 59;
  tick(s, 0.02, 0, -1, false);
  expect(s.floor).toBe(1);
  s.hero.y = 185;
  for (let i = 0; i < 600 && s.enemies.length; i++) tick(s, 0.02, 0, 0, true);
  expect(s.enemies).toHaveLength(0);
  const hp = s.hp;
  for (let i = 0; i < 60; i++) tick(s, 0.02, 0, -1, false);
  expect(s.floor).toBe(2);
  expect(s.hp).toBe(Math.min(100, hp + 25));
});
test("nova hits once per cooldown and carries XP to the next floor", () => {
  const s = level(3);
  expect(s.enemies[0].boss).toBe(true);
  s.enemies = s.enemies.slice(0, 1);
  Object.assign(s.enemies[0], { x: 250, y: 185 });
  tick(s, 0.02, 0, 0, false, true);
  tick(s, 0.02, 0, 0, false, true);
  expect(s.enemies[0].hp).toBe(7);
  s.hero.y = 58;
  s.enemies[0].y = 58;
  s.enemies[0].hp = 1;
  tick(s, 0.02, 0, 0, true);
  expect([s.floor, s.xp]).toEqual([4, 60]);
});
test("diagonal speed is capped", () => {
  const s = level();
  tick(s, 0.05, 1, -1, false);
  expect(Math.hypot(s.hero.x - 240, s.hero.y - 185)).toBeCloseTo(5);
});
