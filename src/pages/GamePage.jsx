import { useEffect, useRef, useState } from 'react';
import BoardViewport from '../components/game/BoardViewport.jsx';
import PlayerPanel from '../components/game/PlayerPanel.jsx';
import GameControls from '../components/ui/GameControls.jsx';
import GameHeader from '../components/ui/GameHeader.jsx';
import { PLAYER_IDS, SEAT_TYPES } from '../game/constants.js';
import { playSound } from '../services/audioService.js';
import { useGameStore } from '../store/gameStore.js';

const BOT_REPLIES = ['😎', '😂', '👍', '🔥', '😜', '🤝'];
const BUBBLE_MS = 2200;

export default function GamePage({
  bottomPlayer,
  slotRef,
  laugh,
  homeBurst,
  diceBox,
  isRolling,
  onBack,
  onSettings,
}) {
  const [reactions, setReactions] = useState({});
  const timers = useRef({});

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  const later = (key, fn, ms) => {
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(fn, ms);
  };

  const show = (player, text, emoji) => {
    setReactions((r) => ({ ...r, [player]: { id: `${player}-${Date.now()}`, text, emoji } }));
    later(player, () => setReactions((r) => ({ ...r, [player]: null })), BUBBLE_MS);
    playSound(text === '😂' ? 'capture' : emoji ? 'safe' : 'enter');
  };

  // Local chat: your bubble appears on your seat, then one bot answers.
  const react = (text, emoji) => {
    show(bottomPlayer, text, emoji);
    const { seats } = useGameStore.getState();
    const bots = PLAYER_IDS.filter((p) => p !== bottomPlayer && seats[p] === SEAT_TYPES.BOT);
    if (!bots.length) return;
    const bot = bots[Math.floor(Math.random() * bots.length)];
    later('reply', () => show(bot, BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)], true), 1100);
  };

  const idx = Math.max(0, PLAYER_IDS.indexOf(bottomPlayer));
  const bottomLeft = PLAYER_IDS[idx];
  const topLeft = PLAYER_IDS[(idx + 1) % 4];
  const topRight = PLAYER_IDS[(idx + 2) % 4];
  const bottomRight = PLAYER_IDS[(idx + 3) % 4];

  return (
    <div className="relative h-full w-full">
      <GameHeader onBack={onBack} onSettings={onSettings} />

      <PlayerPanel key={topLeft} corner="top-left" player={topLeft} diceRef={slotRef(topLeft)} laughing={laugh?.player === topLeft} reaction={reactions[topLeft]} />
      <PlayerPanel key={topRight} corner="top-right" player={topRight} diceRef={slotRef(topRight)} laughing={laugh?.player === topRight} reaction={reactions[topRight]} />

      <BoardViewport homeBurst={homeBurst} />

      <PlayerPanel
        key={bottomLeft}
        corner="bottom-left"
        player={bottomLeft}
        diceRef={slotRef(bottomLeft)}
        laughing={laugh?.player === bottomLeft}
        reaction={reactions[bottomLeft]}
      />
      <PlayerPanel key={bottomRight} corner="bottom-right" player={bottomRight} diceRef={slotRef(bottomRight)} laughing={laugh?.player === bottomRight} reaction={reactions[bottomRight]} />

      <GameControls onReact={react} />
    </div>
  );
}
