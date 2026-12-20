let audio: AudioContext | undefined;
let muted = false;
try {
  muted = localStorage.getItem("tower.mute") === "yes";
} catch {}
function unlock() {
  if (muted || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume().catch(() => {});
  } catch {}
}
addEventListener("pointerdown", unlock);
addEventListener("keydown", unlock);
export function tone(
  start: number,
  end: number,
  seconds = 0.1,
  wave: OscillatorType = "sine",
  volume = 0.055,
) {
  if (!audio || muted || audio.state !== "running") return;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  const now = audio.currentTime;
  osc.type = wave;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(now + seconds);
}
const button = document.getElementById("sound")!;
function paint() {
  button.textContent = muted ? "Suara mati" : "Suara aktif";
  button.setAttribute("aria-pressed", String(!muted));
}
button.onclick = () => {
  muted = !muted;
  try {
    localStorage.setItem("tower.mute", muted ? "yes" : "no");
  } catch {}
  unlock();
  tone(500, 800);
  paint();
};
paint();
// Root frequency, step length and a looping melody for each arena.
const themes: [number, number, number[]][] = [
  [110, 0.32, [0, 7, 12, 3, 7, 10, 5, 3]],
  [98, 0.39, [0, 3, 5, 10, 5, 7, 3, 5]],
  [123, 0.24, [0, 1, 7, 1, 0, 8, 7, 3]],
  [147, 0.42, [12, 7, 5, 0, 3, 7, 14, 10]],
  [131, 0.33, [0, 4, 7, 11, 12, 9, 7, 4]],
  [165, 0.37, [0, 7, 14, 15, 10, 5, 7, 12]],
];
let next = 0,
  beat = 0,
  zone = -1;
export function music(index: number, playing: boolean) {
  if (!audio || muted || !playing || audio.state !== "running") return;
  if (zone !== index) {
    zone = index;
    beat = 0;
    next = 0;
  }
  if (audio.currentTime < next) return;
  const [root, step, notes] = themes[index % themes.length];
  const pitch = root * 2 ** (notes[beat] / 12);
  tone(pitch * 2, pitch * 2, step * 1.7, "sine", 0.019);
  if (beat % 2 === 0) tone(root, root, step * 2, "triangle", 0.022);
  beat = (beat + 1) % notes.length;
  next = audio.currentTime + step;
}
