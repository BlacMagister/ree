import { render } from "./render/scene";
import { impact, reduceMotion } from "./render/camera";
import { burst } from "./render/particles";
import { menu } from "./menu";
import { tone, music } from "./sound";
import { icon } from "./icons";
import { load, save } from "./save";
import { level, tick, drink } from "./game";

const el = (id: string) => document.getElementById(id)!;
el("attack").innerHTML = icon("Pedang") + "Tebas";
el("nova").innerHTML = icon("Nova") + '<div id="timer">Nova</div>';
const saved = load();
const s = saved ?? level();
let paused = !!saved && s.active;
let lastSave = performance.now();
function persist() {
  lastSave = performance.now();
  el("saveError").hidden = save(s);
}
addEventListener("pagehide", persist);

const keys = new Set<string>();
const keyboard = new Set<string>();
const fingers = new Map<number, string[]>();
const buttons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-key]"),
);
const pad = el("pad");
const aliases: Record<string, string> = {
  arrowup: "w",
  arrowdown: "s",
  arrowleft: "a",
  arrowright: "d",
};
const taps = new Set<string>();
function sync() {
  keys.clear();
  for (const key of keyboard) keys.add(aliases[key] ?? key);
  for (const directions of fingers.values())
    for (const key of directions) keys.add(key);
  for (const b of buttons) b.classList.toggle("down", keys.has(b.dataset.key!));
}
function clearInput() {
  keyboard.clear();
  fingers.clear();
  taps.clear();
  sync();
}
const sheet = el("sheet") as HTMLDialogElement;
function reset() {
  clearInput();
  Object.assign(s, level());
  paused = false;
  persist();
}
const showMenu = menu(s, reset, persist);
function openBag(i = 0) {
  clearInput();
  persist();
  showMenu(i);
}
el("skills").onclick = () => openBag();
el("character").innerHTML = icon("Zirah") + "Status";
el("talents").innerHTML = icon("Kristal") + '<div id="available"></div>';
el("potion").innerHTML = icon("Ramuan") + '<div id="stock"></div>';
el("character").onclick = () => openBag(1);
el("talents").onclick = () => openBag(2);
el("potion").onclick = () => {
  if (drink(s)) {
    tone(400, 660);
    persist();
  }
};
sheet.onclose = () => {
  clearInput();
  el("skills").blur();
};
function toggle() {
  clearInput();
  if (!s.hp) {
    reset();
  } else paused = !paused;
}
el("pause").onclick = () => {
  toggle();
  el("pause").blur();
};
onkeydown = (e) => {
  if (sheet.open) return;
  const k = e.key.toLowerCase();
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === "i" || k === "k" || k === "c")
    return openBag(k === "i" ? 0 : k === "c" ? 1 : 2);
  if (!paused && k === "q") {
    if (drink(s)) persist();
    return;
  }
  if (k === "p" || (!s.hp && k === "r")) return toggle();
  if (paused || !s.hp) return;
  keyboard.add(k);
  taps.add(aliases[k] ?? k);
  sync();
};
onkeyup = (e) => {
  keyboard.delete(e.key.toLowerCase());
  sync();
};
function suspend() {
  persist();
  clearInput();
  if (s.active && s.hp) paused = true;
}
onblur = suspend;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
function direction(e: PointerEvent) {
  const r = pad.getBoundingClientRect();
  const x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2;
  const result: string[] = [];
  if (Math.hypot(x, y) < 12) return result;
  if (Math.abs(x) > 0.42 * Math.abs(y)) result.push(x > 0 ? "d" : "a");
  if (Math.abs(y) > 0.42 * Math.abs(x)) result.push(y > 0 ? "s" : "w");
  return result;
}
for (const control of [pad, el("attack"), el("nova"), el("dash")]) {
  control.oncontextmenu = (e) => e.preventDefault();
  control.onpointerdown = (e) => {
    if (paused || !s.hp || e.button !== 0) return;
    e.preventDefault();
    control.setPointerCapture(e.pointerId);
    const values = control === pad ? direction(e) : [control.dataset.key!];
    fingers.set(e.pointerId, values);
    values.forEach((k) => taps.add(k));
    sync();
  };
  control.onpointermove = (e) => {
    if (control === pad && fingers.has(e.pointerId)) {
      fingers.set(e.pointerId, direction(e));
      sync();
    }
  };
  const release = (e: PointerEvent) => {
    fingers.delete(e.pointerId);
    sync();
  };
  control.onpointerup = control.onlostpointercapture = release;
  control.onpointercancel = (e) => {
    fingers.get(e.pointerId)?.forEach((k) => taps.delete(k));
    release(e);
  };
}
let last = performance.now(),
  stopUntil = 0;
function draw(now: number) {
  const previousFloor = s.floor;
  const playing = s.active && s.hp && !paused && !sheet.open;
  const before = s.enemies;
  const previousHurt = s.hurt;
  const oldDash = s.dash;
  const frozen = now < stopUntil;
  const oldCount = s.enemies.length;
  const oldLife = s.hp;
  const oldDrops = s.drops.length,
    oldCool = s.cool,
    oldNova = s.nova,
    oldSeals = s.seals;
  const held = (a: string) => Number(keys.has(a) || taps.has(a));
  if (!paused && !sheet.open && !frozen)
    tick(
      s,
      Math.min(0.05, (now - last) / 1000),
      held("d") - held("a"),
      held("s") - held("w"),
      held(" ") > 0,
      held("e") > 0,
      taps.has("shift"),
    );
  if (!frozen) taps.clear();
  const defeated = before.filter((e) => e.hp <= 0);
  if (
    !frozen &&
    playing &&
    (defeated.length ||
      s.hurt > previousHurt ||
      before.some((e) => e.flash === 0.16))
  ) {
    stopUntil = now + 40;
    impact(now, !!defeated.length || s.hurt > previousHurt);
    if (!reduceMotion.matches) for (const e of defeated) burst(e, now);
  }
  music(s.floor - 1, Boolean(playing && s.hp));
  if (oldLife && !s.hp) tone(392, 49, 1.2, "triangle");
  else if (s.dash > oldDash) tone(680, 110, 0.16);
  else if (defeated.length) tone(260, 70, 0.18, "triangle");
  else if (
    !frozen &&
    playing &&
    s.effects.some((f) => f.time === 0.85 && f.text.endsWith("!"))
  )
    tone(900, 1500, 0.18);
  if (previousFloor !== s.floor) clearInput();
  if (previousFloor !== s.floor || oldSeals !== s.seals) tone(392, 1046, 0.4);
  else if (oldLife > s.hp) tone(145, 43, 0.22, "triangle");
  else if (oldDrops > s.drops.length) tone(960, 1320, 0.14);
  else if (s.nova > oldNova) tone(300, 1000, 0.35);
  else if (s.cool > oldCool) tone(400, 75, 0.11, "triangle");
  if (
    oldDrops !== s.drops.length ||
    oldSeals !== s.seals ||
    oldLife !== s.hp ||
    oldCount !== s.enemies.length ||
    previousFloor !== s.floor ||
    (playing && now - lastSave >= 1500)
  )
    persist();
  last = now;
  render(s, now, paused);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
