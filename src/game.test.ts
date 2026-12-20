import { expect, test } from "vitest";
import { expectedDamage, level, tick, stats, upgrade, drink } from "./game";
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
  tick(s, 0.02, 0, 0, false, true, false, () => 0.9);
  tick(s, 0.02, 0, 0, false, true, false, () => 0.9);
  expect(s.enemies[0].hp).toBe(s.enemies[0].maxHp - 4);
  s.hero.y = 58;
  s.enemies[0].y = 58;
  s.enemies[0].hp = 1;
  tick(s, 0.02, 0, 0, true);
  expect(s.floor).toBe(3);
  tick(s, 0.02, 0, -1, false);
  expect([s.floor, s.xp]).toEqual([4, 60]);
});
test("diagonal speed is capped", () => {
  const s = level();
  tick(s, 0.05, 1, -1, false);
  expect(Math.hypot(s.hero.x - 240, s.hero.y - 185)).toBeCloseTo(5);
});
test("loot and upgrades survive ascent without duplicate credit", () => {
  const s = level(3, 60);
  s.enemies = s.enemies.slice(0, 1);
  Object.assign(s.enemies[0], { x: 240, y: 145, hp: 1 });
  tick(s, 0.02, 0, 0, true);
  expect(s.drops[0].item).toBe("Kristal");
  s.hero.y = 58;
  tick(s, 0.02, 0, -1, false);
  expect(stats(s).points).toBe(1);
  upgrade(s, "vitality");
  upgrade(s, "nova");
  expect(stats(s)).toMatchObject({ points: 0, max: 125, magic: 4 });
  expect(s.hp).toBe(110);
  expect(s.drops).toHaveLength(0);
});
test("gear, armor and potions respect caps", () => {
  const s = level(1, 95);
  for (const item of ["Ramuan", "Pedang", "Zirah"] as const)
    s.drops.push({ ...s.hero, item });
  tick(s, 0.01, 0, 0, true);
  expect(s.bag.Ramuan).toBe(1);
  expect(drink(s)).toBe(true);
  expect(s.hp).toBe(100);
  expect(stats(s)).toMatchObject({ attack: 2, armor: 2 });
  s.warnings.push({ ...s.hero, radius: 20, time: 0.01, hit: 15 });
  tick(s, 0.02, 0, 0, false);
  expect(s.hp).toBe(87);
});
test("boss patterns differ and victory clears pending hits", () => {
  for (const [index, floor] of [3, 6, 9].entries()) {
    const s = level(floor);
    s.enemies = s.enemies.slice(0, 1);
    const boss = s.enemies[0];
    boss.cast = 0;
    tick(s, 0.02, 0, 0, true);
    expect(s.warnings.length).toBe(index === 1 ? 3 : 1);
    expect(s.warnings[0].radius).toBe([34, 23, 51][index]);
    Object.assign(boss, { ...s.hero, hp: 1 });
    tick(s, 0.02, 0, 0, false, true, false, () => 0.9);
    expect(s.warnings).toHaveLength(0);
  }
});
test("knockback stays inside the room and awards each kill once", () => {
  const s = level();
  s.enemies = s.enemies.slice(0, 1);
  const e = s.enemies[0];
  s.hero.x = 48;
  Object.assign(e, { x: 35, y: 185, hp: 2 });
  tick(s, 0.05, 0, 0, true);
  for (let i = 0; i < 30; i++) tick(s, 0.05, 0, 0, true);
  expect(e.x).toBeGreaterThanOrEqual(35);
  expect(s.xp).toBe(10);
});
test("upgrades affect melee and magic and pools slow movement", () => {
  const s = level(1);
  s.xp = 200;
  upgrade(s, "blade");
  upgrade(s, "nova");
  expect(stats(s)).toMatchObject({ attack: 4, magic: 7, points: 0 });
  s.hero = { x: 100, y: 150 };
  tick(s, 0.05, 1, 0, false);
  expect(s.hero.x).toBeCloseTo(103.1);
});
test("twenty weapon tiers with five gated by discoveries", () => {
  for (let i = 1; i <= 21; i++) {
    const s = level(i);
    expect(stats(s).tier).toBe(Math.min(i, 15));
    s.seals = 5;
    expect(stats(s).tier).toBe(Math.min(i, 20));
  }
});
test("only a cleared room can reward one seal per floor", () => {
  const s = level();
  Object.assign(s.hero, s.rune);
  tick(s, 0.01, 0, 0, false, true);
  expect(s.seals).toBe(0);
  s.enemies = [];
  for (let i = 0; i < 2; i++) {
    s.nova = 0;
    tick(s, 0.01, 0, 0, false, true);
  }
  expect(s.seals).toBe(1);
  Object.assign(s.hero, { x: 240, y: 58 });
  tick(s, 0.01, 0, -1, false);
  expect(s.seals).toBe(1);
  expect(s.found).toBe(false);
});
test("weapon tradeoffs and item bonuses", () => {
  const s = level(5);
  const base = stats(s);
  s.weapon = 1;
  expect(stats(s).range).toBeGreaterThan(base.range);
  expect(stats(s).attack).toBeLessThan(base.attack);
  s.weapon = 2;
  s.bag.Sepatu = 1;
  s.bag.Cincin = 1;
  expect(stats(s).magic).toBe(base.magic + 12);
  expect(stats(s).speed).toBe(105);
});
test("loot follows a moving player from across the arena and credits once", () => {
  const s = level();
  s.enemies = [];
  s.drops.push({ x: 40, y: 80, item: "Pedang" });
  for (let i = 0; i < 100; i++) tick(s, 0.025, 1, 0, false);
  expect(s.bag.Pedang).toBe(1);
  expect(s.drops).toHaveLength(0);
});
test("full HP keeps potions and a low HP hit uses only one", () => {
  const s = level();
  s.enemies = [];
  s.drops.push({ ...s.hero, item: "Ramuan" });
  tick(s, 0.01, 0, 0, true);
  expect(drink(s)).toBe(false);
  expect(s.bag.Ramuan).toBe(1);
  s.bag.Ramuan = 4;
  s.ranks.vitality = 5;
  s.hp = 40;
  s.warnings.push({ ...s.hero, time: 0.01, radius: 15, hit: 20 });
  tick(s, 0.02, 0, 0, false);
  tick(s, 0.02, 0, 0, false);
  expect([s.hp, s.bag.Ramuan]).toEqual([50, 3]);
});
test("base attacks stay within hit budgets across floors", () => {
  for (let f = 1; f <= 100; f++)
    for (const e of level(f).enemies) {
      const hits = Math.ceil(e.maxHp / expectedDamage(f));
      expect(hits).toBeGreaterThanOrEqual(e.boss ? 15 : 2);
      expect(hits).toBeLessThanOrEqual(e.boss ? 25 : 4);
    }
});
test("dash evades hits for 200ms and cannot repeat before recharge", () => {
  const s = level();
  s.enemies = [];
  for (let i = 0; i < 6; i++) {
    s.warnings.push({ ...s.hero, hit: 10, radius: 60, time: 0.01 });
    tick(s, 0.05, 1, 0, false, false, true);
    if (i < 4) expect(s.hp).toBe(100);
  }
  expect(s.hp).toBe(90);
  expect(s.charges).toBe(0);
  for (let i = 0; i < 24; i++) tick(s, 0.05, 0, 0, false);
  expect(s.charges).toBe(1);
});
test("injected crit doubles damage and combo expires after inactivity", () => {
  const s = level();
  s.enemies = s.enemies.slice(0, 1);
  const e = s.enemies[0];
  Object.assign(e, s.hero);
  tick(s, 0.02, 0, 0, true, false, false, () => 0);
  expect(e.hp).toBe(1);
  expect(s.combo).toBe(1);
  for (let i = 0; i < 51; i++) tick(s, 0.05, 0, 0, false);
  expect(s.combo).toBe(0);
});
test("first input activates dash and idle frames leave guards untouched", () => {
  const s = level();
  const original = structuredClone(s.enemies);
  for (let i = 0; i < 60; i++) tick(s, 1 / 60, 0, 0, false);
  expect(s.enemies).toEqual(original);
  tick(s, 0.05, 0, -1, false, false, true);
  expect(s.hero.y).toBeLessThan(185);
  expect(s.dash).toBe(0.2);
});
test("entry power includes skill and equipment without inflating hit budgets", () => {
  for (let floor = 1; floor < 35; floor++) {
    const s = level(floor);
    s.enemies = [];
    s.hero = { x: 240, y: 58 };
    s.xp = floor * 140;
    s.ranks.blade = floor;
    s.bag.Pedang = floor;
    tick(s, 0.02, 0, -1, false, false, false, () => 0.5);
    for (const e of s.enemies) {
      const count = Math.ceil(e.hp / stats(s).attack);
      expect(count).toBeGreaterThanOrEqual(e.boss ? 15 : 2);
      expect(count).toBeLessThanOrEqual(e.boss ? 25 : 4);
    }
  }
});
