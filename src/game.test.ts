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
