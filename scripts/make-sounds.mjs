// Generates the game's sound effects as small WAV files (no downloads needed).
// Run again after editing: node scripts/make-sounds.mjs
import { writeFileSync } from 'node:fs';

const RATE = 22050;

function save(name, seconds, sample) {
  const length = Math.floor(RATE * seconds);
  const buf = Buffer.alloc(44 + length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + length * 2, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) {
    const value = Math.max(-1, Math.min(1, sample(i / RATE)));
    buf.writeInt16LE(Math.round(value * 32000), 44 + i * 2);
  }
  writeFileSync(new URL(`../src/assets/sounds/${name}.wav`, import.meta.url), buf);
}

const sine = (f, t) => Math.sin(2 * Math.PI * f * t);
const decay = (t, k) => Math.exp(-t * k);
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const notes = (list, step, t, k) =>
  list.reduce((sum, f, i) => (t >= i * step ? sum + sine(f, t - i * step) * decay(t - i * step, k) : sum), 0);

// Dice: a run of clicks that slows down.
const hits = [0, 0.08, 0.15, 0.23, 0.32, 0.43, 0.56, 0.7];
save('roll', 0.85, (t) =>
  hits.reduce((sum, h) => (t >= h ? sum + (noise() * 0.5 + sine(900, t - h) * 0.4) * decay(t - h, 70) : sum), 0) * 0.8);
save('move', 0.12, (t) => sine(520 - t * 1500, t) * decay(t, 35) * 0.6);
save('click', 0.07, (t) => sine(1100, t) * decay(t, 60) * 0.5);
save('enter', 0.35, (t) => notes([440, 660], 0.09, t, 14) * 0.4);
save('capture', 0.5, (t) => (sine(380 - t * 560, t) * 0.7 + noise() * 0.3 * decay(t, 18)) * decay(t, 6));
save('home', 0.6, (t) => notes([523, 659, 784], 0.1, t, 8) * 0.35);
save('win', 1.8, (t) => notes([523, 659, 784, 1047, 784, 1047, 1319], 0.16, t, 4) * 0.25);
