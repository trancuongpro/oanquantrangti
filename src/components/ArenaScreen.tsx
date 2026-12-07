import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  LogOut,
  BookOpen,
  X,
} from 'lucide-react';
import {
  BoardSnapshot,
  PlayerSide,
  SowDirection,
  chooseBestBotMove,
  computeFinalScores,
  createInitialSnapshot,
  simulateMove,
} from '../game/oAnQuanEngine';
import { PlayerProfile } from './PvpSetupModal';
import { CharacterAvatar } from './CharacterAvatar';
import { OAnQuanBoard } from './OAnQuanBoard';
import { RpsModal } from './RpsModal';
import { VictoryFireworksModal } from './VictoryFireworksModal';
import { folkAudio } from '../audio/folkAudio';
import { pickRandomFolkQuote } from '../data/folkQuotes';
import arenaGroundImg from '../assets/images/arena_earthen_ground_1796637289499.jpg';
import decoBoyImg from '../assets/images/deco_village_boy_1796637288903.jpg';
import decoGirlImg from '../assets/images/deco_village_girl_1796637289210.jpg';

interface ArenaScreenProps {
  mode: 'bot' | 'pvp';
  p1: PlayerProfile;
  p2: PlayerProfile;
  soundEnabled: boolean;
  isFullscreen: boolean;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onReplayNewMatch: () => void;
  onExitToLobby: () => void;
}

export const ArenaScreen: React.FC<ArenaScreenProps> = ({
  mode,
  p1,
  p2,
  soundEnabled,
  isFullscreen,
  onToggleSound,
  onToggleFullscreen,
  onReplayNewMatch,
  onExitToLobby,
}) => {
  const [snapshot, setSnapshot] = useState<BoardSnapshot>(() => createInitialSnapshot());
  const [phase, setPhase] = useState<'rps' | 'playing' | 'gameover'>('rps');
  const [currentTurn, setCurrentTurn] = useState<PlayerSide>('p1');
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [activeStepCell, setActiveStepCell] = useState<number | null>(null);
  const [activeStepType, setActiveStepType] = useState<string | null>(null);
  const [captureBanner, setCaptureBanner] = useState<{ cellIndex: number; points: number } | null>(null);
  const [speechBubble, setSpeechBubble] = useState<{ side: PlayerSide; text: string } | null>(null);
  const [narration, setNarration] = useState<string>('Oẳn tù tì để chọn người đi trước');
  const [showRules, setShowRules] = useState(false);
  const [clockText, setClockText] = useState<string>(() =>
    new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
  );
  const [groundErr, setGroundErr] = useState(false);
  const [boyDecoErr, setBoyDecoErr] = useState(false);
  const [girlDecoErr, setGirlDecoErr] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const triggerSpeechBubble = (side: PlayerSide, text: string) => {
    setSpeechBubble({ side, text });
    const hideId = window.setTimeout(() => {
      setSpeechBubble((prev) => (prev?.text === text ? null : prev));
    }, 2800);
    timersRef.current.push(hideId);
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      );
    }, 1000);
    return () => {
      clearInterval(id);
      clearAllTimers();
    };
  }, []);

  const executeMove = (side: PlayerSide, cellIndex: number, dir: SowDirection) => {
    setSelectedCell(null);
    setIsAnimating(true);

    // Occasional playful start-of-sow quip
    if (Math.random() < 0.55) {
      triggerSpeechBubble(side, pickRandomFolkQuote('sow'));
    }

    const result = simulateMove(snapshot, side, cellIndex, dir);
    // Slower, deliberate bean sowing cadence (420ms per step)
    const stepDuration = 420;

    result.steps.forEach((step, idx) => {
      const tId = window.setTimeout(() => {
        setSnapshot(step.snapshot);
        setActiveStepCell(step.cellIndex);
        setActiveStepType(step.type);
        setNarration(step.message);

        if (step.type === 'PICKUP') {
          folkAudio.playPickup();
        } else if (step.type === 'DROP') {
          folkAudio.playBeanDrop(idx);
        } else if (step.type === 'CAPTURE') {
          folkAudio.playCapture(step.capturedPoints ?? 1);
          setCaptureBanner({
            cellIndex: step.cellIndex,
            points: step.capturedPoints ?? 1,
          });
          const clearPop = window.setTimeout(() => setCaptureBanner(null), 1100);
          timersRef.current.push(clearPop);
        } else if (step.type === 'REFILL') {
          const refillSide = side === 'p1' ? 'p2' : 'p1';
          triggerSpeechBubble(refillSide, pickRandomFolkQuote('refill'));
        }
      }, idx * stepDuration);

      timersRef.current.push(tId);
    });

    const finishId = window.setTimeout(() => {
      setSnapshot(result.finalSnapshot);
      setActiveStepCell(null);
      setActiveStepType(null);
      setIsAnimating(false);

      // Show lively children's speech bubble summarizing the move outcome
      if (result.totalCapturedPoints >= 5) {
        triggerSpeechBubble(side, pickRandomFolkQuote('bigCapture'));
      } else if (result.totalCapturedPoints > 0) {
        triggerSpeechBubble(side, pickRandomFolkQuote('capture'));
      } else {
        triggerSpeechBubble(side, pickRandomFolkQuote('miss'));
      }

      if (result.gameOver) {
        setPhase('gameover');
        setNarration('Ván đấu kết thúc! Đang tổng kết điểm...');
      } else {
        setCurrentTurn(result.nextTurn);
        const nextName = result.nextTurn === 'p1' ? p1.name : p2.name;
        setNarration(`Đến lượt của ${nextName}`);
      }
    }, result.steps.length * stepDuration + 420);

    timersRef.current.push(finishId);
  };

  // Bot thinks 3 to 5 seconds analyzing current bean counts before making its optimal move
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'bot' || currentTurn !== 'p2' || isAnimating) {
      return;
    }

    setNarration(`${p2.name} đang tính toán nước đi...`);
    const thinkMs = 3000 + Math.floor(Math.random() * 2000);
    const thinkTimer = window.setTimeout(() => {
      const botMove = chooseBestBotMove(snapshot);
      if (botMove) {
        executeMove('p2', botMove.cellIndex, botMove.dir);
      } else {
        setPhase('gameover');
      }
    }, thinkMs);

    return () => clearTimeout(thinkTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode, currentTurn, isAnimating]);

  const handleRpsResolved = (starter: PlayerSide) => {
    setPhase('playing');
    setCurrentTurn(starter);
    setNarration(`${starter === 'p1' ? p1.name : p2.name} đi nước đầu tiên!`);
  };

  const handleSelectCell = (cellIndex: number) => {
    if (isAnimating || phase !== 'playing') return;
    folkAudio.playSelect();
    setSelectedCell((prev) => (prev === cellIndex ? null : cellIndex));
  };

  const canInteractSide: PlayerSide | null =
    phase !== 'playing' || isAnimating
      ? null
      : mode === 'bot'
        ? currentTurn === 'p1'
          ? 'p1'
          : null
        : currentTurn;

  const p1Points =
    snapshot.scores.p1.capturedDan +
    snapshot.scores.p1.capturedQuan * 5 -
    snapshot.scores.p1.debt +
    snapshot.scores.p2.debt;
  const p2Points =
    snapshot.scores.p2.capturedDan +
    snapshot.scores.p2.capturedQuan * 5 -
    snapshot.scores.p2.debt +
    snapshot.scores.p1.debt;

  const finalScores = phase === 'gameover' ? computeFinalScores(snapshot) : null;
  const isP1TurnActive = currentTurn === 'p1' && phase === 'playing';
  const isP2TurnActive = currentTurn === 'p2' && phase === 'playing';

  return (
    <div className="force-landscape-arena relative w-full h-full overflow-hidden flex flex-col justify-between px-4 py-2.5 sm:px-7 sm:py-3.5">
      {/* Earthen Village Courtyard Ground Background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {!groundErr ? (
          <img
            src={arenaGroundImg}
            alt="Nền đất sân đình làng quê"
            referrerPolicy="no-referrer"
            onError={() => setGroundErr(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#C58A52] via-[#AF733E] to-[#8C5327]" />
        )}
        <div className="absolute inset-0 bg-[#3B210B]/15" />
      </div>

      {/* Top Bar: Player 2 / Bot Nameplate with Running Light Ring + Speech Bubble + Top-Right Controls */}
      <header className="relative z-20 flex items-center justify-between gap-2 shrink-0">
        <div className="relative flex items-center">
          {/* Running Luminous Ring Wrapper for Player 2 / Bot */}
          <div
            className={`relative rounded-2xl overflow-hidden transition-all shadow-md ${
              isP2TurnActive ? 'active-turn-ring p-[3.5px] shadow-[0_0_20px_rgba(242,201,76,0.65)]' : 'p-[2px] bg-[#6D411D]'
            }`}
          >
            <div
              className={`relative z-10 flex items-center gap-2 px-2.5 py-1 rounded-[13px] ${
                isP2TurnActive ? 'bg-[#FFF8E4]' : 'bg-[#F6E9CE]/95'
              }`}
            >
              <CharacterAvatar character={p2.character} size={42} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs sm:text-sm text-[#1E3A5F] truncate max-w-[120px] sm:max-w-[170px]">
                    {p2.name}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7A512A]">
                    {mode === 'bot' ? '· BOT' : '· P2'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#4A2B11] tabular-nums">
                  <span>Dân: <strong>{snapshot.scores.p2.capturedDan}</strong></span>
                  <span>Quan: <strong>{snapshot.scores.p2.capturedQuan}</strong></span>
                  <span className="font-extrabold text-[#C83E2B]">Điểm: {p2Points}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Speech Bubble (Khung nói vui) for Player 2 / Bot */}
          {speechBubble?.side === 'p2' && (
            <div className="relative ml-3 z-30 max-w-[200px] sm:max-w-[240px] px-3 py-1.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#1E3A5F] shadow-lg text-xs sm:text-sm font-bold text-[#1E3A5F] animate-bounce">
              <span className="absolute -left-2 top-3 w-3 h-3 bg-[#FFFDF7] border-l-2 border-b-2 border-[#1E3A5F] rotate-45" />
              <span className="relative z-10">{speechBubble.text}</span>
            </div>
          )}
        </div>

        {/* Center status narration */}
        <div className="hidden lg:flex items-center px-3.5 py-1 rounded-xl bg-[#FFF6DF]/90 border-2 border-[#7A4A22] shadow text-xs sm:text-sm font-bold text-[#4A2511]">
          {narration}
        </div>

        {/* Top-Right Controls: System Clock + Fullscreen Toggle + Sound + Rules + Exit */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#3A200D]/90 text-[#FFF4D2] border border-[#C68B4E] shadow">
            <span className="text-xs sm:text-sm font-bold tabular-nums tracking-tight whitespace-nowrap">
              {clockText}
            </span>
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Thu nhỏ màn hình' : 'Phóng to toàn màn hình'}
              aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Phóng to toàn màn hình'}
              className="p-1 rounded-lg bg-[#5A3418] hover:bg-[#7A4923] text-[#FFE28A] transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Tắt âm thanh nền' : 'Mở âm thanh nền'}
            aria-label={soundEnabled ? 'Tắt âm thanh nền' : 'Mở âm thanh nền'}
            className={`p-2 rounded-xl border-2 shadow transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-[#3D762D] hover:bg-[#305E23] text-white border-[#224518]'
                : 'bg-[#F4E3BE] hover:bg-[#E7D0A0] text-[#5C3A1D] border-[#7A4A22]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowRules(true)}
            title="Luật chơi"
            aria-label="Luật chơi"
            className="p-2 rounded-xl bg-[#FFF6E3] hover:bg-[#FFE8BD] text-[#4A2511] border-2 border-[#7A4A22] shadow cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              clearAllTimers();
              onExitToLobby();
            }}
            className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#C83E2B] hover:bg-[#A62B1A] text-white font-bold text-xs border-2 border-[#F2C94C] shadow cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Thoát</span>
          </button>
        </div>
      </header>

      {/* Center Stage: Wide Ô Ăn Quan Board + Subordinate Seated Village Kids */}
      <main className="relative z-20 flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-5 py-1">
        <div className="hidden xl:flex flex-col items-center shrink-0 opacity-95">
          {!boyDecoErr ? (
            <img
              src={decoBoyImg}
              alt="Bạn nhỏ làng quê ngồi xem Ô Ăn Quan"
              referrerPolicy="no-referrer"
              onError={() => setBoyDecoErr(true)}
              className="w-22 h-22 rounded-full object-cover border-3 border-[#5C3718] shadow-lg"
            />
          ) : null}
        </div>

        <div className="w-full h-full flex-1 flex items-center justify-center">
          <OAnQuanBoard
            cells={snapshot.cells}
            currentTurn={currentTurn}
            canInteractSide={canInteractSide}
            selectedCell={selectedCell}
            activeStepCell={activeStepCell}
            activeStepType={activeStepType}
            captureBanner={captureBanner}
            onSelectCell={handleSelectCell}
            onChooseDirection={(cellIdx, dir) => executeMove(currentTurn, cellIdx, dir)}
          />
        </div>

        <div className="hidden xl:flex flex-col items-center shrink-0 opacity-95">
          {!girlDecoErr ? (
            <img
              src={decoGirlImg}
              alt="Bé gái làng quê cổ vũ chơi Ô Ăn Quan"
              referrerPolicy="no-referrer"
              onError={() => setGirlDecoErr(true)}
              className="w-22 h-22 rounded-full object-cover border-3 border-[#5C3718] shadow-lg"
            />
          ) : null}
        </div>
      </main>

      {/* Bottom Bar: Player 1 Nameplate with Running Light Ring + Speech Bubble */}
      <footer className="relative z-20 flex items-center justify-between gap-2 shrink-0">
        <div className="relative flex items-center">
          <div
            className={`relative rounded-2xl overflow-hidden transition-all shadow-md ${
              isP1TurnActive ? 'active-turn-ring p-[3.5px] shadow-[0_0_20px_rgba(242,201,76,0.65)]' : 'p-[2px] bg-[#6D411D]'
            }`}
          >
            <div
              className={`relative z-10 flex items-center gap-2 px-2.5 py-1 rounded-[13px] ${
                isP1TurnActive ? 'bg-[#FFF8E4]' : 'bg-[#F6E9CE]/95'
              }`}
            >
              <CharacterAvatar character={p1.character} size={42} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs sm:text-sm text-[#C83E2B] truncate max-w-[120px] sm:max-w-[170px]">
                    {p1.name}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7A512A]">
                    · Bạn (P1)
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#4A2B11] tabular-nums">
                  <span>Dân: <strong>{snapshot.scores.p1.capturedDan}</strong></span>
                  <span>Quan: <strong>{snapshot.scores.p1.capturedQuan}</strong></span>
                  <span className="font-extrabold text-[#C83E2B]">Điểm: {p1Points}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Speech Bubble (Khung nói vui) for Player 1 */}
          {speechBubble?.side === 'p1' && (
            <div className="relative ml-3 z-30 max-w-[200px] sm:max-w-[240px] px-3 py-1.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#C83E2B] shadow-lg text-xs sm:text-sm font-bold text-[#A62B1A] animate-bounce">
              <span className="absolute -left-2 bottom-3 w-3 h-3 bg-[#FFFDF7] border-l-2 border-b-2 border-[#C83E2B] rotate-45" />
              <span className="relative z-10">{speechBubble.text}</span>
            </div>
          )}
        </div>

        <div className="lg:hidden px-3 py-1 rounded-lg bg-[#FFF6DF]/90 border border-[#7A4A22] text-xs font-bold text-[#4A2511] truncate max-w-[210px]">
          {narration}
        </div>
      </footer>

      {/* Oẳn Tù Tì Pre-Game Modal */}
      {phase === 'rps' && (
        <RpsModal mode={mode} p1={p1} p2={p2} onResolved={handleRpsResolved} />
      )}

      {/* Victory Wooden Plaque + Fireworks & Flowers */}
      {phase === 'gameover' && finalScores && (
        <VictoryFireworksModal
          mode={mode}
          p1={p1}
          p2={p2}
          p1Score={finalScores.p1}
          p2Score={finalScores.p2}
          winner={finalScores.winner}
          onPlayAgain={() => {
            clearAllTimers();
            setSnapshot(createInitialSnapshot());
            setSelectedCell(null);
            setActiveStepCell(null);
            setCaptureBanner(null);
            setSpeechBubble(null);
            setPhase('rps');
            onReplayNewMatch();
          }}
          onExit={() => {
            clearAllTimers();
            onExitToLobby();
          }}
        />
      )}

      {/* Quick Rules Modal inside Arena */}
      {showRules && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setShowRules(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#FFF8E8] border-4 border-[#5C3718] p-5 shadow-2xl text-[#331D0E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#D8BE94]">
              <h3 className="font-display text-xl font-extrabold text-[#B93829]">
                Nhắc Nhanh Luật Chơi
              </h3>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="p-1.5 rounded-lg hover:bg-[#EFE0BE] cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm leading-relaxed">
              <li>• Chọn 1 ô dân có quân bên phía mình rồi bấm mũi tên Trái hoặc Phải để rải.</li>
              <li>• Nếu ô kế sau quân cuối có quân thì bốc rải tiếp; gặp ô quan thì dừng lượt.</li>
              <li>• Nếu ô kế sau quân cuối trống và ô sau nữa có quân thì ăn trọn (ăn liên hoàn nếu lặp lại).</li>
              <li>• Hết cả 5 ô dân phía mình thì tự rải 5 quân (hoặc vay từ đối thủ).</li>
              <li>• Hết cả 2 ô quan sẽ kết thúc ván và cộng tổng điểm (Dân = 1đ, Quan = 5đ).</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
