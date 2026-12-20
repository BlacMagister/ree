export type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const gate = { x: 240, y: 57 };
export const zones = [
  {
    name: "Benteng",
    tiles: ["#34304e", "#383553", "#302e49", "#403958"],
    accent: "#ac294c",
    pools: [
      [100, 150],
      [380, 150],
    ],
  },
  {
    name: "Rawa",
    tiles: ["#174343", "#245049", "#193d3e", "#265254"],
    accent: "#37ae88",
    pools: [
      [130, 95],
      [350, 205],
      [200, 130],
    ],
  },
  {
    name: "Kaldera",
    tiles: ["#582c38", "#572939", "#442434", "#633538"],
    accent: "#ed652d",
    pools: [
      [100, 195],
      [380, 195],
      [240, 115],
    ],
  },
  {
    name: "Gletser",
    tiles: ["#264268", "#315781", "#254e73", "#294569"],
    accent: "#59cdef",
    pools: [
      [150, 185],
      [330, 185],
      [100, 100],
      [380, 100],
    ],
  },
  {
    name: "Senja",
    tiles: ["#683849", "#693845", "#703d47", "#804555"],
    accent: "#ffb952",
    pools: [
      [70, 90],
      [410, 90],
      [160, 165],
      [320, 165],
    ],
  },
  {
    name: "Astral",
    tiles: ["#282053", "#242047", "#292254", "#352363"],
    accent: "#b38dff",
    pools: [
      [120, 170],
      [360, 170],
      [240, 90],
      [240, 225],
    ],
  },
];
export const tiers = [
  "Bronze",
  "Bronze+",
  "Bronze++",
  "Silver",
  "Silver+",
  "Silver++",
  "Gold",
  "Gold+",
  "Gold++",
  "Platinum",
  "Platinum+",
  "Platinum++",
  "Diamond",
  "Diamond+",
  "Diamond++",
  "Gerhana",
  "Nebula",
  "Void",
  "Serafim",
  "Takdir",
];
export const weapons = ["Pedang", "Tombak", "Tongkat"];
const monsters = [
  { name: "Arwah", speed: 1, life: 0, hit: 15 },
  { name: "Kelelawar", speed: 1.42, life: -1, hit: 10 },
  { name: "Golem", speed: 0.74, life: 2, hit: 22 },
  { name: "Penyihir", speed: 1, life: 0, hit: 12 },
  { name: "Raja Bara", speed: 1, life: 9, hit: 30 },
  { name: "Ratu Es", speed: 1.22, life: 12, hit: 24 },
  { name: "Titan", speed: 0.78, life: 20, hit: 36 },
];
export const items = [
  "Ramuan",
  "Pedang",
  "Zirah",
  "Cincin",
  "Sepatu",
  "Kristal",
] as const;
export type Item = (typeof items)[number];
export function level(floor = 1, hp = 100, random = Math.random) {
  const enemies = Array.from({ length: Math.min(3 + floor, 10) }, (_, i) => {
    const angle = (i * 2 * Math.PI) / Math.min(3 + floor, 10) + random() * 0.4;
    const boss = floor % 3 === 0 && i === 0;
    const kind = boss
      ? 4 + ((floor / 3 - 1) % 3)
      : (floor - 1 + i) % (floor === 1 ? 3 : 4);
    const m = monsters[kind];
    const maxHp =
      2 +
      Math.floor(floor / 4) +
      m.life +
      Math.max(0, floor - 3) * (boss ? 5 : 2);
    return {
      ...m,
      kind,
      boss,
      maxHp,
      hp: maxHp,
      flash: 0,
      cast: 2 + i * 0.2,
      x: 240 + Math.cos(angle) * (120 + random() * 45),
      y: 147 + Math.sin(angle) * 73,
      loot: boss
        ? ("Kristal" as const)
        : i === 0 || random() < 0.4
          ? items[Math.floor(random() * 5)]
          : null,
    };
  });
  return {
    floor,
    hp,
    enemies,
    weapon: 0,
    seals: 0,
    found: false,
    rune: { x: floor % 2 ? 62 : 418, y: floor % 4 < 2 ? 215 : 80 },
    zone: zones[(floor - 1) % zones.length],
    hero: { x: 240, y: 185 },
    xp: 0,
    nova: 0,
    cool: 0,
    hurt: 0,
    face: 1,
    active: false,
    ranks: { blade: 0, nova: 0, vitality: 0 },
    bag: { Ramuan: 0, Pedang: 0, Zirah: 0, Cincin: 0, Sepatu: 0, Kristal: 0 },
    drops: [] as (Point & { item: Item })[],
    effects: [] as (Point & { text: string; color: string; time: number })[],
    warnings: [] as (Point & { radius: number; time: number; hit: number })[],
  };
}
export type State = ReturnType<typeof level>;
export function stats(s: State) {
  const { blade, nova, vitality } = s.ranks;
  const tier = Math.min(s.floor, 15 + s.seals);
  const lvl = Math.floor(s.xp / 100);
  return {
    points: lvl + s.bag.Kristal - blade - nova - vitality,
    tier,
    range: s.weapon === 1 ? 61 : 42,
    speed: 100 + Math.min(40, s.bag.Sepatu * 5),
    attack: Math.max(
      1,
      tier +
        lvl +
        blade +
        Math.min(10, s.bag.Pedang) -
        (s.weapon === 0 ? 0 : Math.ceil(tier / 3)),
    ),
    magic: 4 + nova * 3 + s.bag.Cincin * 2 + (s.weapon === 2 ? tier * 2 : 0),
    armor: Math.min(20, s.bag.Zirah * 2),
    max: 100 + 25 * vitality,
  };
}
export function upgrade(s: State, key: keyof State["ranks"]) {
  if (!s.hp || stats(s).points < 1) return;
  s.ranks[key]++;
  if (key === "vitality") s.hp += 25;
}
function note(s: State, p: Point, text: string, color: string) {
  s.effects.push({ x: p.x, y: p.y, text, color, time: 0.85 });
}
function hurt(s: State, hit: number) {
  if (s.hurt || !s.hp) return;
  const amount = Math.min(s.hp, Math.max(1, hit - stats(s).armor));
  s.hp -= amount;
  s.hurt = 0.85;
  note(s, s.hero, "−" + amount, "#ff6976");
}
export function drink(s: State) {
  const gain = Math.min(30, stats(s).max - s.hp);
  if (!s.hp || gain <= 0 || !s.bag.Ramuan) return false;
  s.bag.Ramuan--;
  s.hp += gain;
  note(s, s.hero, "+" + gain + " HP", "#72ffbf");
  return true;
}
function collect(s: State, item: Item) {
  s.bag[item]++;
  note(s, { x: s.hero.x, y: s.hero.y + 24 }, "+" + item, "#ffd577");
}
export function tick(
  s: State,
  dt: number,
  x: number,
  y: number,
  attack: boolean,
  skill = false,
) {
  if (!s.hp) return;
  if (x || y || attack || skill) s.active = true;
  if (!s.active) return;
  const lifeBefore = s.hp,
    potionsBefore = s.bag.Ramuan;
  const p = s.hero;
  s.effects = s.effects.filter((f) => (f.time -= dt) > 0);
  const slow = s.zone.pools.some(([a, b]) => Math.hypot(p.x - a, p.y - b) < 24);
  const step =
    (dt * (stats(s).speed * (slow ? 0.62 : 1))) / Math.max(1, Math.hypot(x, y));
  p.x = Math.max(35, Math.min(445, p.x + x * step));
  p.y = Math.max(58, Math.min(246, p.y + y * step));
  if (x) s.face = Math.sign(x);
  s.cool = Math.max(0, s.cool - dt);
  s.hurt = Math.max(0, s.hurt - dt);
  s.nova = Math.max(0, s.nova - dt);
  const blast = skill && !s.nova,
    swing = attack && !s.cool;
  if (blast) s.nova = 5;
  if (swing) s.cool = 0.43;
  const { attack: damage, magic } = stats(s);
  s.warnings = s.warnings.filter((w) => {
    if ((w.time -= dt) > 0) return true;
    if (distance(w, p) <= w.radius) hurt(s, w.hit);
    return false;
  });
  if (!s.hp) return;
  for (const e of s.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    const d = distance(e, p);
    const dealt = Math.min(
      e.hp,
      (blast && d < 95 ? magic : 0) +
        (swing && d < stats(s).range ? damage : 0),
    );
    if (dealt) {
      e.hp -= dealt;
      e.flash = 0.16;
      note(s, e, String(dealt), "#ffe682");
      if (!e.hp) {
        s.xp += e.boss ? 60 : 10;
        if (e.loot) s.drops.push({ x: e.x, y: e.y, item: e.loot });
        continue;
      }
    } else if (d < 15 && !e.flash) hurt(s, e.hit);
    if (!s.hp) return;
    if (e.kind >= 3 && (e.cast -= dt) <= 0) {
      e.cast = e.boss ? 2.6 : 3.8;
      const radius = [19, 34, 23, 51][e.kind - 3];
      const center = e.kind === 6 ? e : p;
      for (const offset of e.kind === 5 ? [-48, 0, 48] : [0])
        s.warnings.push({
          x: center.x + offset,
          y: center.y,
          radius,
          time: 0.95,
          hit: e.hit,
        });
    }
    if (d > 12 || e.flash) {
      const speed =
        ((e.flash ? -65 : Math.min(78, (24 + s.floor * 4) * e.speed)) * dt) /
        Math.max(1, d);
      e.x = Math.max(35, Math.min(445, e.x + (p.x - e.x) * speed));
      e.y = Math.max(58, Math.min(246, e.y + (p.y - e.y) * speed));
    }
  }
  s.enemies = s.enemies.filter((e) => e.hp > 0);
  if (!s.enemies.length) s.warnings = [];
  if (
    !s.enemies.length &&
    !s.found &&
    s.seals < 5 &&
    distance(p, s.rune) < 19 &&
    blast
  ) {
    s.found = true;
    s.seals++;
    note(s, p, "Segel " + s.seals + "/5", "#fff398");
  }
  const exit = y < 0 && !s.enemies.length && distance(p, gate) < 22;
  s.drops = s.drops.filter((drop) => {
    const d = distance(drop, p);
    if (!exit && d > 10 + dt * 260) {
      drop.x += ((p.x - drop.x) * dt * 260) / d;
      drop.y += ((p.y - drop.y) * dt * 260) / d;
      return true;
    }
    collect(s, drop.item);
    return false;
  });
  if (
    (lifeBefore > s.hp || s.bag.Ramuan > potionsBefore) &&
    s.hp <= stats(s).max * 0.35
  )
    drink(s);
  if (exit)
    Object.assign(s, level(s.floor + 1, Math.min(stats(s).max, s.hp + 25)), {
      xp: s.xp,
      weapon: s.weapon,
      seals: s.seals,
      bag: s.bag,
      ranks: s.ranks,
    });
}
