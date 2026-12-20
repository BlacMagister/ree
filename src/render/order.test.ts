import { expect, test } from "vitest";
import { depthOrder, slot, facingFrame } from "./order";
test("depth sorting keeps the simulation order and draws hero last on ties", () => {
  const list = [{ y: 42 }, { y: 18 }, { y: 31 }],
    hero = { y: 31 };
  expect(depthOrder(list, hero)).toEqual([list[1], list[2], hero, list[0]]);
  expect(depthOrder(list, hero)[2]).toBe(hero);
  expect(list.map((e) => e.y)).toEqual([42, 18, 31]);
});
test("the particle ring wraps and never exceeds its capacity", () => {
  const ids = Array.from({ length: 1024 }, (_, i) => slot(i, 96));
  expect(Math.max(...ids)).toBe(95);
  expect(ids[96]).toBe(0);
});
test("weapon atlas wraps negative angles and both full turns", () => {
  expect(facingFrame(-Math.PI / 2, 32)).toBe(24);
  expect(facingFrame(2 * Math.PI, 32)).toBe(0);
  expect(facingFrame(-2 * Math.PI, 32)).toBe(0);
  expect(facingFrame(Math.PI / 4, 32)).toBe(4);
});
