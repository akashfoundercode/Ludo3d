import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Smartphone } from 'lucide-react';
import GameLoader from '../components/ui/GameLoader.jsx';

function BackgroundArt() {
  return (
    <svg viewBox="0 0 956 1645" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="bgBlue" cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#1b6ee8" />
          <stop offset="0.55" stopColor="#0a3fb8" />
          <stop offset="1" stopColor="#061a68" />
        </radialGradient>
        {/* Subtle printed Ludo pattern: dice, player tokens, and stars */}
        <pattern id="ludoPrint" width="220" height="220" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
          {/* Printed 3D-style die outline */}
          <g transform="translate(26, 26)" opacity="0.1" fill="none" stroke="#bfdbfe" strokeWidth="4">
            <rect x="0" y="0" width="56" height="56" rx="12" />
            <circle cx="17" cy="17" r="4" fill="#bfdbfe" />
            <circle cx="39" cy="17" r="4" fill="#bfdbfe" />
            <circle cx="28" cy="28" r="4" fill="#bfdbfe" />
            <circle cx="17" cy="39" r="4" fill="#bfdbfe" />
            <circle cx="39" cy="39" r="4" fill="#bfdbfe" />
          </g>
          {/* Printed Ludo player token silhouette */}
          <g transform="translate(132, 22)" opacity="0.1" fill="#bfdbfe">
            <circle cx="22" cy="16" r="12" />
            <path d="M22,26 C14,38 9,50 8,62 H36 C35,50 30,38 22,26 Z" />
            <ellipse cx="22" cy="65" rx="18" ry="6" />
          </g>
          {/* Printed Ludo safe star */}
          <polygon
            points="54,132 60,145 74,147 64,157 66,171 54,164 42,171 44,157 34,147 48,145"
            fill="none"
            stroke="#bfdbfe"
            strokeWidth="3.5"
            strokeLinejoin="round"
            opacity="0.09"
          />
          {/* Second printed die (face 3) */}
          <g transform="translate(136, 130) rotate(15)" opacity="0.09" fill="none" stroke="#bfdbfe" strokeWidth="4">
            <rect x="0" y="0" width="48" height="48" rx="10" />
            <circle cx="14" cy="14" r="3.5" fill="#bfdbfe" />
            <circle cx="24" cy="24" r="3.5" fill="#bfdbfe" />
            <circle cx="34" cy="34" r="3.5" fill="#bfdbfe" />
          </g>
        </pattern>
      </defs>
      <rect width="956" height="1645" fill="url(#bgBlue)" />
      <rect width="956" height="1645" fill="url(#ludoPrint)" />
    </svg>
  );
}

function useStageScale() {
  const [scale, setScale] = useState(() =>
    typeof window === 'undefined' ? 1 : Math.min(window.innerWidth / 956, window.innerHeight / 1645),
  );

  useEffect(() => {
    const update = () => {
      setScale(Math.min(window.innerWidth / 956, window.innerHeight / 1645));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return scale;
}

export default function MainLayout({
  screenRef,
  notice,
  showLoader,
  loadProgress,
  loadLabel,
  modals,
  children,
}) {
  const scale = useStageScale();

  return (
    <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#00113D]">
      <div
        ref={screenRef}
        style={{
          width: '956px',
          height: '1645px',
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0 overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
      >
        <BackgroundArt />
        {children}

        <AnimatePresence>
          {notice && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-16 top-32 z-40 rounded-2xl bg-black/85 p-5 text-center text-2xl font-bold text-white"
            >
              {notice}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLoader && <GameLoader progress={loadProgress} label={loadLabel} />}
        </AnimatePresence>
      </div>

      {modals}

      <div className="rotate-hint fixed inset-0 z-50 flex-col items-center justify-center gap-3 bg-[#00113D]">
        <Smartphone size={56} />
        <p className="font-bold">Turn your phone upright to play.</p>
      </div>
    </main>
  );
}
