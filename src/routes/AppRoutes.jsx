import { ROUTES } from '../constants/routes.js';
import GamePage from '../pages/GamePage.jsx';
import LobbyPage from '../pages/LobbyPage.jsx';

export default function AppRoutes({
  screen,
  onStartGame,
  onSettings,
  onNotice,
  isFullscreen,
  onFullscreen,
  bottomPlayer,
  slotRef,
  laugh,
  homeBurst,
  diceBox,
  isRolling,
  onBack,
}) {
  if (screen === ROUTES.LOBBY) {
    return (
      <LobbyPage
        onStartGame={onStartGame}
        onSettings={onSettings}
        onNotice={onNotice}
        isFullscreen={isFullscreen}
        onFullscreen={onFullscreen}
      />
    );
  }

  return (
    <GamePage
      bottomPlayer={bottomPlayer}
      slotRef={slotRef}
      laugh={laugh}
      homeBurst={homeBurst}
      diceBox={diceBox}
      isRolling={isRolling}
      onBack={onBack}
      onSettings={onSettings}
    />
  );
}
