import LobbyScreen from '../components/ui/LobbyScreen.jsx';

export default function LobbyPage({
  onStartGame,
  onSettings,
  onNotice,
  isFullscreen,
  onFullscreen,
}) {
  return (
    <LobbyScreen
      onStartGame={onStartGame}
      onSettings={onSettings}
      onNotice={onNotice}
      isFullscreen={isFullscreen}
      onFullscreen={onFullscreen}
    />
  );
}
