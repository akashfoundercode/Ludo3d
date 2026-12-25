import { preloadSounds, SOUND_COUNT } from './sounds.js';

import bgImg from '../assets/images/bg.webp';
import ludoLogo from '../assets/images/Glossy 3D Ludo Board Game Logo.webp';
import onlineBtnImg from '../assets/images/Glossy Online Multiplayer Button.webp';
import passBtnImg from '../assets/images/Person to Person Versus Banner.webp';
import computerBtnImg from '../assets/images/VS Computer Game Banner (1).webp';
import pedestalImg from '../assets/images/Glossy Blue Gold Game Button Pedestal.webp';
import playerBadgeImg from '../assets/images/player.webp';
import walletBadgeImg from '../assets/images/Glossy Gold Coin Wallet UI Badge.webp';
import settingsBtnImg from '../assets/images/Glossy Blue Settings Gear Button.webp';

const IMAGE_URLS = [
  bgImg,
  ludoLogo,
  onlineBtnImg,
  passBtnImg,
  computerBtnImg,
  pedestalImg,
  playerBadgeImg,
  walletBadgeImg,
  settingsBtnImg,
];

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, 8000);
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;
  });
}

function waitForDocumentLoad() {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => resolve();
    window.addEventListener('load', finish, { once: true });
    setTimeout(finish, 8000);
  });
}

export async function preloadAllAssets(onProgress) {
  // Total steps: all images + all sounds + fonts/document ready
  const total = IMAGE_URLS.length + SOUND_COUNT + 1;
  let done = 0;

  const tick = (label) => {
    done += 1;
    const pct = Math.min(100, Math.round((done / total) * 100));
    onProgress?.(pct, label);
  };

  onProgress?.(0, 'Loading game assets...');

  const imagePromise = Promise.all(
    IMAGE_URLS.map((src) => preloadImage(src).then(() => tick('Loading graphics...'))),
  );

  const soundPromise = preloadSounds(() => tick('Loading audio...'));

  const docPromise = Promise.all([
    waitForDocumentLoad(),
    document.fonts?.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
  ]).then(() => tick('Finalizing...'));

  await Promise.all([imagePromise, soundPromise, docPromise]);
  onProgress?.(100, 'Ready!');
}
