import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check, Coins, Crown, Globe, Loader2, Smile, Star, Undo2, User, Wallet, Wifi, X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { PLAYER_IDS, PLAYERS, SEAT_TYPES } from '../../game/constants.js';
import { loadSetting, saveSetting } from '../../utils/helpers.js';
import ludoLogo from '../../assets/images/Glossy 3D Ludo Board Game Logo.webp';
import onlineBtnImg from '../../assets/images/Glossy Online Multiplayer Button.webp';
import passBtnImg from '../../assets/images/Person to Person Versus Banner.webp';
import computerBtnImg from '../../assets/images/VS Computer Game Banner (1).webp';
import pedestalImg from '../../assets/images/Glossy Blue Gold Game Button Pedestal.webp';
import playerBadgeImg from '../../assets/images/player.webp';
import walletBadgeImg from '../../assets/images/Glossy Gold Coin Wallet UI Badge.webp';
import settingsBtnImg from '../../assets/images/Glossy Blue Settings Gear Button.webp';

// Opposite corner pairs for 2-player matches: Red<->Yellow, Green<->Blue
const OPPOSITE = { red: 'yellow', yellow: 'red', green: 'blue', blue: 'green' };

const SPARKLES = [
  { left: '8%', top: '18%', size: 18, color: '#ffe45c', dur: 2.2, delay: 0.1 },
  { left: '86%', top: '20%', size: 22, color: '#ffe45c', dur: 2.6, delay: 0.7 },
  { left: '14%', top: '34%', size: 14, color: '#7dd3fc', dur: 1.9, delay: 0.4 },
  { left: '88%', top: '37%', size: 16, color: '#ffe45c', dur: 2.4, delay: 1.1 },
  { left: '6%', top: '52%', size: 20, color: '#ffe45c', dur: 2.8, delay: 0.3 },
  { left: '91%', top: '54%', size: 15, color: '#7dd3fc', dur: 2.1, delay: 0.9 },
  { left: '9%', top: '69%', size: 16, color: '#ffe45c', dur: 2.5, delay: 1.4 },
  { left: '87%', top: '71%', size: 20, color: '#ffe45c', dur: 2.3, delay: 0.5 },
  { left: '22%', top: '84%', size: 14, color: '#7dd3fc', dur: 2.7, delay: 0.8 },
  { left: '76%', top: '85%', size: 18, color: '#ffe45c', dur: 2.0, delay: 1.2 },
  { left: '48%', top: '14%', size: 15, color: '#ffffff', dur: 2.4, delay: 0.6 },
  { left: '30%', top: '26%', size: 12, color: '#ffe45c', dur: 1.8, delay: 1.5 },
  { left: '70%', top: '27%', size: 13, color: '#7dd3fc', dur: 2.2, delay: 0.2 },
];

function SparkleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {SPARKLES.map((s, i) => (
        <motion.svg
          key={i}
          width={s.size}
          height={s.size}
          viewBox="0 0 24 24"
          style={{ left: s.left, top: s.top, position: 'absolute', filter: `drop-shadow(0 0 6px ${s.color})` }}
          animate={{
            opacity: [0.15, 1, 0.15],
            scale: [0.45, 1.2, 0.45],
            rotate: [0, 45, 90],
          }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M12 0 L14.8 9.2 L24 12 L14.8 14.8 L12 24 L9.2 14.8 L0 12 L9.2 9.2 Z"
            fill={s.color}
          />
        </motion.svg>
      ))}
    </div>
  );
}

function buildPresetSeats(mode, count, myColor) {
  const seats = { red: 'off', green: 'off', yellow: 'off', blue: 'off' };
  const idx = PLAYER_IDS.indexOf(myColor);

  if (count === 2) {
    const opp = OPPOSITE[myColor];
    seats[myColor] = 'human';
    seats[opp] = mode === 'computer' ? 'bot' : 'human';
  } else if (count === 3) {
    for (let i = 0; i < 3; i += 1) {
      const p = PLAYER_IDS[(idx + i) % 4];
      seats[p] = i === 0 || mode === 'pass' ? 'human' : 'bot';
    }
  } else {
    for (const p of PLAYER_IDS) {
      seats[p] = p === myColor || mode === 'pass' ? 'human' : 'bot';
    }
  }
  return seats;
}

const AVATARS = [
  { id: 'user', Icon: User, bg: 'from-[#eef2f7] to-[#94a3b8]', color: 'text-slate-700' },
  { id: 'crown', Icon: Crown, bg: 'from-[#fef08a] to-[#eab308]', color: 'text-amber-900' },
  { id: 'smile', Icon: Smile, bg: 'from-[#bae6fd] to-[#38bdf8]', color: 'text-sky-900' },
  { id: 'star', Icon: Star, bg: 'from-[#fbcfe8] to-[#ec4899]', color: 'text-pink-900' },
];

export default function LobbyScreen({ onStartGame, onSettings, onNotice }) {
  const [coins, setCoins] = useState(() => loadSetting('coins', 1000));
  const [playerName, setPlayerName] = useState(() => loadSetting('playerName', 'Guest1234'));
  const [avatarId, setAvatarId] = useState(() => loadSetting('avatarId', 'user'));
  const [walletHistory, setWalletHistory] = useState(() => loadSetting('walletHistory', [{ label: 'Welcome Bonus', amount: 1000 }]));
  const [modal, setModal] = useState(null); // 'profile' | 'wallet' | null
  const [draftName, setDraftName] = useState(playerName);
  const [setupMode, setSetupMode] = useState(null); // 'computer' | 'pass' | null
  const [setupStep, setSetupStep] = useState(1); // 1 = players, 2 = color
  const [playerCount, setPlayerCount] = useState(2);
  const [myColor, setMyColor] = useState('blue');
  const [onlineView, setOnlineView] = useState(null); // 'menu' | 'random' | 'wifi' | null
  const [onlineCount, setOnlineCount] = useState(2);
  const [searching, setSearching] = useState(false);
  const [roomCode, setRoomCode] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [joinCode, setJoinCode] = useState('');

  const effectiveSeats = useMemo(
    () => buildPresetSeats(setupMode || 'computer', playerCount, myColor),
    [setupMode, playerCount, myColor],
  );

  const openSetup = (mode) => {
    setSetupMode(mode);
    setSetupStep(1);
  };

  const startOnlineMatch = (count) => {
    const seats = buildPresetSeats('computer', count, 'blue');
    setOnlineView(null);
    setSearching(false);
    onStartGame(seats, 'blue');
  };

  const handleFindRandom = () => {
    setSearching(true);
    setTimeout(() => {
      startOnlineMatch(onlineCount);
    }, 1200);
  };

  const claimCoins = (amount, label = 'Free Coins') => {
    setCoins((c) => {
      const next = c + amount;
      saveSetting('coins', next);
      return next;
    });
    setWalletHistory((prev) => {
      const next = [{ label, amount }, ...prev].slice(0, 6);
      saveSetting('walletHistory', next);
      return next;
    });
    onNotice(`+${amount} Coins added to Wallet!`);
  };

  const openProfile = () => {
    setDraftName(playerName);
    setModal('profile');
  };

  const saveProfile = () => {
    const clean = draftName.trim() || 'Guest1234';
    setPlayerName(clean);
    saveSetting('playerName', clean);
    saveSetting('avatarId', avatarId);
    setModal(null);
    onNotice('Player profile updated!');
  };

  const currentAvatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden">
      <SparkleField />
      {/* Top Bar */}
      <div className="relative z-20 shrink-0 px-6 pt-2">
        <div className="-mt-3 flex items-center justify-between gap-4">
          {/* Left: Player Badge Image */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={openProfile}
            aria-label="Player Profile"
            className="relative w-[49%] max-w-[430px] shrink-0 focus:outline-none"
          >
            <img src={playerBadgeImg} alt="Player" draggable={false} className="h-auto w-full object-contain drop-shadow-lg select-none" />
            <span className="label-outline absolute top-1/2 right-[8%] left-[38%] -translate-y-1/2 truncate text-center text-[28px] font-black text-white">
              {playerName}
            </span>
          </motion.button>

          {/* Right: Wallet Badge Image */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setModal('wallet')}
            aria-label="Wallet"
            className="relative w-[43%] max-w-[370px] shrink-0 focus:outline-none"
          >
            <img src={walletBadgeImg} alt="Wallet" draggable={false} className="h-auto w-full object-contain drop-shadow-lg select-none" />
            <span className="label-outline absolute top-[48%] right-[25%] left-[32%] -translate-y-1/2 truncate text-center text-[28px] font-black text-white">
              {coins.toLocaleString()}
            </span>
          </motion.button>
        </div>

        {/* Settings Image below Player */}
        <div className="-mt-7 flex items-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={onSettings}
            aria-label="Settings"
            className="w-[132px] focus:outline-none"
          >
            <img src={settingsBtnImg} alt="Settings" draggable={false} className="h-auto w-full object-contain drop-shadow-lg select-none" />
          </motion.button>
        </div>
      </div>

      {/* Center Hero Logo + 3 Mode Banners */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 pb-10">
        <motion.img
          src={ludoLogo}
          alt="3D Ludo"
          draggable={false}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="max-h-[44%] w-[98%] max-w-[820px] -translate-y-8 scale-[1.1] object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)] select-none"
        />

        <div className="flex w-[92%] max-w-[740px] flex-col items-center -space-y-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setSearching(false);
              setOnlineView('menu');
            }}
            aria-label="Online Multiplayer"
            className="w-full overflow-hidden rounded-3xl focus:outline-none"
          >
            <img src={onlineBtnImg} alt="Online Multiplayer" draggable={false} className="h-auto w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => openSetup('pass')}
            aria-label="Person to Person"
            className="w-full overflow-hidden rounded-3xl focus:outline-none"
          >
            <img src={passBtnImg} alt="Person to Person" draggable={false} className="h-auto w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => openSetup('computer')}
            aria-label="VS Computer"
            className="relative z-10 w-full overflow-hidden rounded-3xl focus:outline-none"
          >
            <img src={computerBtnImg} alt="VS Computer" draggable={false} className="h-auto w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]" />
          </motion.button>

          <img
            src={pedestalImg}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none relative z-0 -mt-52 -mb-36 w-[95%] max-w-[720px] object-contain select-none"
          />
        </div>
      </div>

      {/* Player Profile Modal */}
      <AnimatePresence>
        {modal === 'profile' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              role="dialog"
              aria-label="Player Profile"
              initial={{ scale: 0.86, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.86, y: 18 }}
              className="w-full max-w-[360px] scale-[1.55]"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <div className="rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] p-5 text-white shadow-[inset_0_4px_20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="label-outline text-2xl font-black italic tracking-wide text-[#ffd94a]">PLAYER PROFILE</h2>
                    <button type="button" onClick={() => setModal(null)} aria-label="Close profile" className="rounded-full border border-[#f2c94c]/60 bg-white/10 p-1.5 hover:bg-white/20">
                      <X size={20} />
                    </button>
                  </div>

                  <label className="mb-4 block">
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-blue-200">Player Name</span>
                    <input
                      type="text"
                      maxLength={14}
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="w-full rounded-xl border-2 border-[#f2c94c]/70 bg-[#061538] px-3 py-2.5 text-sm font-bold text-white outline-none focus:border-[#ffd94a]"
                      placeholder="Enter your name"
                    />
                  </label>

                  <div className="mb-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-200">Choose Avatar</p>
                    <div className="grid grid-cols-4 gap-2">
                      {AVATARS.map((av) => {
                        const Icon = av.Icon;
                        const selected = avatarId === av.id;
                        return (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setAvatarId(av.id)}
                            className={`flex h-14 items-center justify-center rounded-2xl border-2 bg-gradient-to-b ${av.bg} ${av.color} ${
                              selected ? 'border-[#ffd94a] ring-2 ring-[#ffd94a] shadow-[0_0_12px_rgba(255,217,74,0.6)]' : 'border-white/20 opacity-75'
                            }`}
                          >
                            <Icon size={28} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between rounded-2xl border border-[#f2c94c]/30 bg-black/30 px-4 py-2.5 text-xs font-bold">
                    <span>Level: <b className="text-[#ffe066]">1</b></span>
                    <span>Wallet: <b className="text-[#ffe066]">{coins.toLocaleString()} Coins</b></span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={saveProfile}
                  className="label-outline flex h-13 min-w-[180px] items-center justify-center rounded-2xl border-[4px] border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] px-8 text-xl font-black italic tracking-wider text-white shadow-[0_8px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.45)]"
                >
                  SAVE
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wallet Modal */}
      <AnimatePresence>
        {modal === 'wallet' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              role="dialog"
              aria-label="Wallet"
              initial={{ scale: 0.86, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.86, y: 18 }}
              className="w-full max-w-[360px] scale-[1.55]"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <div className="rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] p-5 text-white shadow-[inset_0_4px_20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="label-outline flex items-center gap-2 text-2xl font-black italic tracking-wide text-[#ffd94a]">
                      <Wallet size={22} /> WALLET
                    </h2>
                    <button type="button" onClick={() => setModal(null)} aria-label="Close wallet" className="rounded-full border border-[#f2c94c]/60 bg-white/10 p-1.5 hover:bg-white/20">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="mb-4 flex items-center justify-between rounded-2xl border-2 border-[#ffd94a]/70 bg-[#061538] px-4 py-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-200">Total Balance</span>
                    <span className="label-outline flex items-center gap-1.5 text-2xl font-black text-[#ffe066]">
                      <Coins size={24} /> {coins.toLocaleString()}
                    </span>
                  </div>

                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-200">Add Coins</p>
                  <div className="mb-4 grid grid-cols-3 gap-2">
                    {[
                      { amount: 100, label: 'Free Bonus' },
                      { amount: 500, label: 'Daily Pack' },
                      { amount: 1000, label: 'Mega Pack' },
                    ].map((pack) => (
                      <motion.button
                        key={pack.amount}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => claimCoins(pack.amount, pack.label)}
                        className="flex flex-col items-center rounded-2xl border-2 border-[#ffd94a]/70 bg-white/10 py-2.5 hover:bg-white/20"
                      >
                        <Coins size={20} className="mb-1 text-[#ffd94a]" />
                        <span className="text-sm font-black text-[#ffe066]">+{pack.amount}</span>
                        <span className="text-[10px] font-bold text-blue-100">{pack.label}</span>
                      </motion.button>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#f2c94c]/30 bg-black/30 p-3">
                    <p className="mb-1.5 text-xs font-bold text-blue-200">Recent Activity</p>
                    <ul className="max-h-28 space-y-1 overflow-y-auto text-xs">
                      {walletHistory.map((item, idx) => (
                        <li key={idx} className="flex justify-between text-white/90">
                          <span>{item.label}</span>
                          <b className="text-emerald-400">+{item.amount}</b>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Online Multiplayer (Random Online + Wi-Fi) Modal */}
      <AnimatePresence>
        {onlineView && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 p-5"
          >
            <motion.div
              role="dialog"
              aria-label="Online Multiplayer"
              initial={{ scale: 0.86, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.86, y: 18 }}
              className="w-full max-w-[360px] scale-[1.55]"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <div className="rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] p-5 text-white shadow-[inset_0_4px_20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <h2 className="label-outline mb-5 text-center text-2xl font-black italic tracking-wide text-[#ffd94a]">
                    {onlineView === 'menu'
                      ? 'ONLINE MULTIPLAYER'
                      : onlineView === 'random'
                        ? 'RANDOM ONLINE'
                        : 'WIFI / ROOM PLAY'}
                  </h2>

                  {onlineView === 'menu' && (
                    <div className="flex flex-col gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setOnlineView('random')}
                        className="flex items-center gap-3.5 rounded-2xl border-2 border-[#ffd94a] bg-gradient-to-r from-[#1d4ed8] to-[#1e3a8a] p-3.5 text-left shadow-lg hover:brightness-110"
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#ffd94a] bg-[#0c2154] text-[#ffd94a]">
                          <Globe size={26} />
                        </span>
                        <div>
                          <div className="label-outline text-base font-black text-white">RANDOM ONLINE</div>
                          <div className="text-xs font-bold text-blue-200">Quick match with players</div>
                        </div>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          setRoomCode(String(Math.floor(1000 + Math.random() * 9000)));
                          setOnlineView('wifi');
                        }}
                        className="flex items-center gap-3.5 rounded-2xl border-2 border-[#ffd94a] bg-gradient-to-r from-[#0f766e] to-[#134e4a] p-3.5 text-left shadow-lg hover:brightness-110"
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#ffd94a] bg-[#09322f] text-[#ffd94a]">
                          <Wifi size={26} />
                        </span>
                        <div>
                          <div className="label-outline text-base font-black text-white">WIFI / HOTSPOT</div>
                          <div className="text-xs font-bold text-emerald-100">Connect with friends via Room</div>
                        </div>
                      </motion.button>
                    </div>
                  )}

                  {onlineView === 'random' && (
                    <div className="flex flex-col items-center gap-4">
                      {searching ? (
                        <div className="flex flex-col items-center gap-3 py-4">
                          <Loader2 size={42} className="animate-spin text-[#ffd94a]" />
                          <p className="label-outline text-base font-black text-white">Finding Online Players...</p>
                        </div>
                      ) : (
                        <>
                          <div className="flex w-full gap-3">
                            {[2, 4].map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() => setOnlineCount(cnt)}
                                className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-black transition ${
                                  onlineCount === cnt
                                    ? 'border-[#ffd94a] bg-[#ffd94a] text-[#132f6e]'
                                    : 'border-white/20 bg-black/25 text-white'
                                }`}
                              >
                                {cnt} PLAYERS
                              </button>
                            ))}
                          </div>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={handleFindRandom}
                            className="label-outline w-full rounded-2xl border-2 border-[#fff3b0] bg-gradient-to-b from-[#ffe26a] to-[#e0a81b] py-3 text-lg font-black italic text-[#132f6e] shadow-lg"
                          >
                            FIND MATCH
                          </motion.button>
                        </>
                      )}
                    </div>
                  )}

                  {onlineView === 'wifi' && (
                    <div className="flex flex-col gap-3">
                      <div className="rounded-2xl border border-[#f2c94c]/40 bg-black/30 p-3 text-center">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-blue-200">Your Room Code</div>
                        <div className="label-outline my-1 text-3xl font-black tracking-[0.25em] text-[#ffd94a]">{roomCode}</div>
                        <div className="mb-2 flex justify-center gap-2">
                          {[2, 4].map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() => setOnlineCount(cnt)}
                              className={`rounded-lg border px-3 py-1 text-xs font-black ${
                                onlineCount === cnt ? 'border-[#ffd94a] bg-[#ffd94a] text-[#132f6e]' : 'border-white/20 text-white'
                              }`}
                            >
                              {cnt}P
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onNotice(`Wi-Fi Room ${roomCode} started!`);
                            startOnlineMatch(onlineCount);
                          }}
                          className="w-full rounded-xl bg-emerald-500 py-2 text-sm font-black text-white shadow hover:bg-emerald-400"
                        >
                          CREATE & PLAY
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={joinCode}
                          onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter Room Code"
                          className="min-w-0 flex-1 rounded-xl border-2 border-[#f2c94c]/60 bg-[#061538] px-3 py-2 text-center text-sm font-black tracking-widest text-white outline-none focus:border-[#ffd94a]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (joinCode.length < 4) {
                              onNotice('Enter 4-digit room code');
                              return;
                            }
                            onNotice(`Joined Wi-Fi Room ${joinCode}!`);
                            startOnlineMatch(onlineCount);
                          }}
                          className="rounded-xl border-2 border-[#ffd94a] bg-[#3f7be0] px-4 py-2 text-sm font-black text-white"
                        >
                          JOIN
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    setSearching(false);
                    if (onlineView === 'menu') setOnlineView(null);
                    else setOnlineView('menu');
                  }}
                  aria-label="Back"
                  className="flex h-14 w-16 items-center justify-center rounded-2xl border-[4px] border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] text-[#ffe27a] shadow-[0_8px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.45)]"
                >
                  <Undo2 size={30} strokeWidth={3.2} />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Select Players / Choose Color Modal */}
      <AnimatePresence>
        {setupMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 p-5"
          >
            <motion.div
              role="dialog"
              aria-label="Game setup"
              initial={{ scale: 0.86, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.86, y: 18 }}
              className="w-full max-w-[360px] scale-[1.55]"
            >
              {/* 3D Thick Shiny Gold-Bordered Blue Box */}
              <div className="rounded-2xl bg-gradient-to-b from-[#fff6b3] via-[#f2c94c] to-[#a86d06] p-[7px] shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.95)]">
                <div className="rounded-[10px] border-2 border-[#6e4200]/70 bg-[radial-gradient(circle_at_50%_22%,#2159bd,#06163d)] px-6 py-6 shadow-[inset_0_4px_20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <h2 className="label-outline mb-6 text-center text-3xl font-black italic tracking-wide text-[#ffd94a]">
                    {setupStep === 1 ? 'SELECT PLAYERS' : 'CHOOSE COLOR'}
                  </h2>

                  {setupStep === 1 ? (
                    <div className="mx-auto flex w-fit flex-col gap-5 py-1">
                      {[2, 3, 4].map((cnt) => {
                        const selected = playerCount === cnt;
                        return (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setPlayerCount(cnt)}
                            className="flex items-center gap-5 text-left focus:outline-none"
                          >
                            <span
                              className={`flex h-12 w-12 items-center justify-center rounded-full border-[4px] border-[#ffd94a] transition ${
                                selected
                                  ? 'bg-[#f2c94c]/25 shadow-[0_0_16px_rgba(255,217,74,0.85)]'
                                  : 'bg-[#081945] shadow-[0_0_10px_rgba(242,201,76,0.4)]'
                              }`}
                            >
                              {selected && <Check size={28} strokeWidth={4} className="text-[#ffd94a]" />}
                            </span>
                            <span className="label-outline text-2xl font-black tracking-wide text-white">
                              {cnt} PLAYERS
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <div className="grid grid-cols-4 gap-2.5 py-2">
                        {PLAYER_IDS.map((p) => {
                          const selected = myColor === p;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setMyColor(p)}
                              className={`flex flex-col items-center gap-2 rounded-2xl border-2 py-3 transition ${
                                selected
                                  ? 'border-[#ffd94a] bg-white/20 shadow-[0_0_16px_rgba(255,217,74,0.6)]'
                                  : 'border-white/15 bg-black/25 hover:bg-white/10'
                              }`}
                            >
                              <span
                                className="h-9 w-9 rounded-full border-[3px] border-white shadow-md"
                                style={{ background: PLAYERS[p].color }}
                              />
                              <span className="label-outline text-xs font-black text-white">{PLAYERS[p].name}</span>
                            </button>
                          );
                        })}
                      </div>
                      {playerCount === 2 && (
                        <p className="mt-2 rounded-xl border border-[#f2c94c]/40 bg-black/30 px-3 py-1.5 text-center text-xs font-bold text-[#ffe066]">
                          Cross Match: {PLAYERS[myColor].name} vs {PLAYERS[OPPOSITE[myColor]].name} ({setupMode === 'computer' ? 'Bot' : 'Player 2'})
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Back + Next/Play buttons below the 3D box */}
              <div className="mt-5 flex items-center justify-center gap-5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => (setupStep === 2 ? setSetupStep(1) : setSetupMode(null))}
                  aria-label="Back"
                  className="flex h-14 w-16 items-center justify-center rounded-2xl border-[4px] border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] text-[#ffe27a] shadow-[0_8px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.45)]"
                >
                  <Undo2 size={30} strokeWidth={3.2} />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    if (setupStep === 1) {
                      setSetupStep(2);
                    } else {
                      onStartGame(effectiveSeats, myColor);
                      setSetupMode(null);
                    }
                  }}
                  className="label-outline flex h-14 min-w-[175px] items-center justify-center rounded-2xl border-[4px] border-[#ffd94a] bg-gradient-to-b from-[#3f7be0] to-[#123175] px-8 text-2xl font-black italic tracking-wider text-white shadow-[0_8px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(255,217,74,0.55),inset_0_2px_4px_rgba(255,255,255,0.45)]"
                >
                  {setupStep === 1 ? 'NEXT' : 'PLAY'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
