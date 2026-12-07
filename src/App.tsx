import { useEffect, useState } from 'react';
import {
  DEFAULT_PLAYER_CHARACTER,
  DEFAULT_SECOND_CHARACTER,
  pickRandomCharacter,
} from './data/characters';
import { BambooFrameAndLeaves } from './components/BambooFrameAndLeaves';
import { LobbyScreen } from './components/LobbyScreen';
import { PlayerProfile, PvpSetupModal } from './components/PvpSetupModal';
import { ArenaScreen } from './components/ArenaScreen';
import { folkAudio } from './audio/folkAudio';

type ScreenMode = 'lobby' | 'arena';

export default function App() {
  const [screen, setScreen] = useState<ScreenMode>('lobby');
  const [gameMode, setGameMode] = useState<'bot' | 'pvp'>('bot');
  const [showPvpSetup, setShowPvpSetup] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(Boolean(document.fullscreenElement));
  const [matchNonce, setMatchNonce] = useState(0);

  const [p1Profile, setP1Profile] = useState<PlayerProfile>({
    name: DEFAULT_PLAYER_CHARACTER.name,
    character: DEFAULT_PLAYER_CHARACTER,
  });

  const [p2Profile, setP2Profile] = useState<PlayerProfile>(() => {
    const botChar = pickRandomCharacter(DEFAULT_PLAYER_CHARACTER.id);
    return { name: botChar.name, character: botChar };
  });

  // Immediately start background folk audio on enter, and resume cleanly on first user gesture if browser blocks autoplay
  useEffect(() => {
    folkAudio.unlockAndStartBgm();

    const handleGesture = () => {
      folkAudio.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    folkAudio.setEnabled(next);
    if (next) {
      folkAudio.unlockAndStartBgm();
    }
  };

  const handleStartBotMode = () => {
    folkAudio.unlockAndStartBgm();
    folkAudio.playSelect();
    const randomBot = pickRandomCharacter(DEFAULT_PLAYER_CHARACTER.id);
    setP1Profile({
      name: DEFAULT_PLAYER_CHARACTER.name,
      character: DEFAULT_PLAYER_CHARACTER,
    });
    setP2Profile({
      name: randomBot.name,
      character: randomBot,
    });
    setGameMode('bot');
    setMatchNonce((n) => n + 1);
    setScreen('arena');
  };

  const handleOpenPvpSetup = () => {
    folkAudio.unlockAndStartBgm();
    folkAudio.playSelect();
    setShowPvpSetup(true);
  };

  const handleStartPvp = (p1: PlayerProfile, p2: PlayerProfile) => {
    folkAudio.playSelect();
    setP1Profile(p1);
    setP2Profile(p2);
    setGameMode('pvp');
    setShowPvpSetup(false);
    setMatchNonce((n) => n + 1);
    setScreen('arena');
  };

  const handleReplayNewMatch = () => {
    if (gameMode === 'bot') {
      const nextBot = pickRandomCharacter(p2Profile.character.id);
      setP2Profile({
        name: nextBot.name,
        character: nextBot,
      });
    }
  };

  const handleExitToLobby = () => {
    folkAudio.playSelect();
    setScreen('lobby');
    if (gameMode === 'pvp') {
      setP2Profile({
        name: DEFAULT_SECOND_CHARACTER.name,
        character: DEFAULT_SECOND_CHARACTER,
      });
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <BambooFrameAndLeaves dense={screen === 'lobby'} />

      {screen === 'lobby' ? (
        <LobbyScreen
          soundEnabled={soundEnabled}
          isFullscreen={isFullscreen}
          onToggleSound={handleToggleSound}
          onToggleFullscreen={handleToggleFullscreen}
          onPlayBot={handleStartBotMode}
          onPlayPvp={handleOpenPvpSetup}
        />
      ) : (
        <ArenaScreen
          key={matchNonce}
          mode={gameMode}
          p1={p1Profile}
          p2={p2Profile}
          soundEnabled={soundEnabled}
          isFullscreen={isFullscreen}
          onToggleSound={handleToggleSound}
          onToggleFullscreen={handleToggleFullscreen}
          onReplayNewMatch={handleReplayNewMatch}
          onExitToLobby={handleExitToLobby}
        />
      )}

      {showPvpSetup && (
        <PvpSetupModal
          onCancel={() => setShowPvpSetup(false)}
          onStart={handleStartPvp}
        />
      )}
    </div>
  );
}
