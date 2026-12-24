import { Howl, Howler } from 'howler';
import roll from '../assets/sounds/audio/roll_the_dice.mp3';
import move from '../assets/sounds/audio/pawn_move.mp3';
import click from '../assets/sounds/audio/buttonsound.mp3';
import enter from '../assets/sounds/audio/move.wav';
import capture from '../assets/sounds/audio/laugh.mp3';
import safe from '../assets/sounds/audio/stop_sound.mp3';
import home from '../assets/sounds/audio/home_sound.mp3';
import win from '../assets/sounds/win.wav';
import bgmFile from '../assets/sounds/audio/ludu_king_music.mp3';

const files = { roll, move, click, enter, capture, safe, home, win };
const formats = {
  roll: 'mp3',
  move: 'mp3',
  click: 'mp3',
  enter: 'wav',
  capture: 'mp3',
  safe: 'mp3',
  home: 'mp3',
  win: 'wav',
};
const cache = {};
let bgm = null;
let musicEnabled = true;

export function unlockAudio() {
  try {
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore if AudioContext is not ready yet.
  }
}

export function playSound(name) {
  unlockAudio();
  cache[name] ??= new Howl({
    src: [files[name]],
    format: [formats[name]],
    volume: name === 'move' ? 0.85 : 0.7,
  });
  cache[name].play();
}

export function startMusic() {
  if (!musicEnabled) return;
  unlockAudio();
  bgm ??= new Howl({
    src: [bgmFile],
    format: ['mp3'],
    loop: true,
    volume: 0.22,
  });
  if (!bgm.playing()) bgm.play();
}

export function setMusicEnabled(enabled) {
  musicEnabled = enabled;
  if (!bgm) return;
  if (enabled) {
    if (!bgm.playing()) bgm.play();
  } else {
    bgm.pause();
  }
}

export function setMuted(muted) {
  Howler.mute(muted);
}

export const SOUND_COUNT = Object.keys(files).length + 1;

function waitForHowl(howl) {
  if (howl.state() === 'loaded') return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, 6000);
    howl.once('load', finish);
    howl.once('loaderror', finish);
  });
}

export async function preloadSounds(onItemDone) {
  const tasks = Object.keys(files).map((name) => {
    cache[name] ??= new Howl({
      src: [files[name]],
      format: [formats[name]],
      volume: name === 'move' ? 0.85 : 0.7,
      preload: true,
    });
    return waitForHowl(cache[name]).then(() => onItemDone?.());
  });

  bgm ??= new Howl({
    src: [bgmFile],
    format: ['mp3'],
    loop: true,
    volume: 0.22,
    preload: true,
  });
  tasks.push(waitForHowl(bgm).then(() => onItemDone?.()));

  await Promise.all(tasks);
}
