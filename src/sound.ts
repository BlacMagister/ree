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
) {
  if (!audio || muted || audio.state !== "running") return;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  const now = audio.currentTime;
  osc.type = wave;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + seconds);
  gain.gain.setValueAtTime(0.055, now);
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
