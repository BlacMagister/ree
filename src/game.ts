export type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const gate = { x: 240, y: 57 };
export function level(floor = 1, hp = 100, random = Math.random) {
  const enemies = Array.from({ length: Math.min(3 + floor, 10) }, (_, i) => {
    const angle = (i * 2 * Math.PI) / Math.min(3 + floor, 10) + random() * 0.4;
    const boss = floor % 3 === 0 && i === 0;
    const maxHp = 2 + Math.floor(floor / 4) + (boss ? 9 : 0);
    return {
      boss,
      maxHp,
      x: 240 + Math.cos(angle) * (120 + random() * 45),
      y: 147 + Math.sin(angle) * 73,
      hp: maxHp,
      flash: 0,
    };
  });
  return {
    floor,
    hp,
    enemies,
    hero: { x: 240, y: 185 },
    xp: 0,
    nova: 0,
    cool: 0,
    hurt: 0,
    face: 1,
    active: false,
  };
}
export function tick(
  s: ReturnType<typeof level>,
  dt: number,
  x: number,
  y: number,
  attack: boolean,
  skill = false,
) {
  if (!s.hp) return;
  if (x || y || attack || skill) s.active = true;
  if (!s.active) return;
  const p = s.hero;
  const step = (dt * 100) / Math.max(1, Math.hypot(x, y));
  p.x = Math.max(35, Math.min(445, p.x + x * step));
  p.y = Math.max(58, Math.min(246, p.y + y * step));
  if (x) s.face = Math.sign(x);
  s.cool = Math.max(0, s.cool - dt);
  s.hurt = Math.max(0, s.hurt - dt);
  s.nova = Math.max(0, s.nova - dt);
  const blast = skill && !s.nova;
  if (blast) s.nova = 5;
  const damage = 1 + Math.floor(s.xp / 100);
  const swing = attack && !s.cool;
  if (swing) s.cool = 0.43;
  for (const e of s.enemies) {
    e.flash = Math.max(0, e.flash - dt);
    const d = distance(e, p);
    const speed =
      ((e.flash ? -65 : Math.min(75, 24 + s.floor * 4)) * dt) / Math.max(1, d);
    if ((swing && d < 42) || (blast && d < 95)) {
      e.hp -= (blast ? 4 : 0) + (swing && d < 42 ? damage : 0);
      if (e.hp <= 0) s.xp += e.boss ? 60 : 10;
      e.flash = 0.16;
    } else if (d < 15 && !s.hurt && !e.flash) {
      s.hp = Math.max(0, s.hp - (e.boss ? 30 : 15));
      s.hurt = 0.85;
    }
    if (d > 12 || e.flash) {
      e.x += (p.x - e.x) * speed;
      e.y += (p.y - e.y) * speed;
    }
  }
  s.enemies = s.enemies.filter((e) => e.hp > 0);
  if (!s.enemies.length && distance(p, gate) < 22)
    Object.assign(s, level(s.floor + 1, Math.min(100, s.hp + 25)), {
      xp: s.xp,
    });
}
