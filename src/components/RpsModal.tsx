import React, { useState } from 'react';
import { Hand, Scissors, Scroll, Sparkles } from 'lucide-react';
import { PlayerSide } from '../game/oAnQuanEngine';
import { PlayerProfile } from './PvpSetupModal';
import { CharacterAvatar } from './CharacterAvatar';
import { folkAudio } from '../audio/folkAudio';

export type RpsChoice = 'keo' | 'bua' | 'bao';

interface RpsModalProps {
  mode: 'bot' | 'pvp';
  p1: PlayerProfile;
  p2: PlayerProfile;
  onResolved: (starter: PlayerSide) => void;
}

const CHOICES: Array<{ id: RpsChoice; label: string; icon: React.ReactNode }> = [
  { id: 'keo', label: 'Kéo', icon: <Scissors className="w-6 h-6" /> },
  { id: 'bua', label: 'Búa', icon: <Hand className="w-6 h-6" /> },
  { id: 'bao', label: 'Bao', icon: <Scroll className="w-6 h-6" /> },
];

function judgeRps(a: RpsChoice, b: RpsChoice): 'p1' | 'p2' | 'draw' {
  if (a === b) return 'draw';
  if (
    (a === 'keo' && b === 'bao') ||
    (a === 'bua' && b === 'keo') ||
    (a === 'bao' && b === 'bua')
  ) {
    return 'p1';
  }
  return 'p2';
}

export const RpsModal: React.FC<RpsModalProps> = ({ mode, p1, p2, onResolved }) => {
  const [p1Pick, setP1Pick] = useState<RpsChoice | null>(null);
  const [p2Pick, setP2Pick] = useState<RpsChoice | null>(null);
  const [statusText, setStatusText] = useState<string>(
    mode === 'bot'
      ? 'Oẳn tù tì để xem ai được đi nước đầu tiên!'
      : `${p1.name} chọn trước, sau đó đến ${p2.name}!`,
  );
  const [winner, setWinner] = useState<PlayerSide | null>(null);

  const resolveMatch = (pick1: RpsChoice, pick2: RpsChoice) => {
    const res = judgeRps(pick1, pick2);
    if (res === 'draw') {
      setStatusText('Hòa rồi! Mời hai bên oẳn tù tì lại nhé.');
      setTimeout(() => {
        setP1Pick(null);
        setP2Pick(null);
      }, 950);
      return;
    }

    setWinner(res);
    setStatusText(
      res === 'p1'
        ? `${p1.name} thắng oẳn tù tì và đi trước!`
        : `${p2.name} thắng oẳn tù tì và đi trước!`,
    );
    folkAudio.playCapture(5);
  };

  const handlePick = (choice: RpsChoice) => {
    if (winner) return;
    folkAudio.playSelect();

    if (mode === 'bot') {
      const botChoices: RpsChoice[] = ['keo', 'bua', 'bao'];
      const botPick = botChoices[Math.floor(Math.random() * 3)];
      setP1Pick(choice);
      setP2Pick(botPick);
      resolveMatch(choice, botPick);
    } else {
      if (!p1Pick) {
        setP1Pick(choice);
        setStatusText(`${p1.name} đã chọn xong! Mời ${p2.name} ra tay.`);
      } else if (!p2Pick) {
        setP2Pick(choice);
        resolveMatch(p1Pick, choice);
      }
    }
  };

  const handleQuickRandom = () => {
    folkAudio.playSelect();
    const starter: PlayerSide = Math.random() < 0.5 ? 'p1' : 'p2';
    onResolved(starter);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#FFF8E8] border-4 border-[#5C3718] p-5 sm:p-6 shadow-2xl text-center text-[#2E1A0D]">
        <h2 className="font-display text-2xl font-extrabold text-[#C83E2B]">
          Oẳn Tù Tì Giành Quyền Đi Trước
        </h2>
        <p className="mt-1 text-sm font-medium text-[#6B4522]">{statusText}</p>

        {/* Matchup Header */}
        <div className="mt-4 flex items-center justify-around gap-4 py-3 px-4 rounded-xl bg-[#F4E3BE] border border-[#D4B483]">
          <div className="flex flex-col items-center gap-1">
            <CharacterAvatar character={p1.character} size={56} />
            <span className="text-xs font-bold text-[#C83E2B] max-w-[110px] truncate">{p1.name}</span>
            <span className="text-xs font-extrabold text-[#4A2511]">
              {mode === 'pvp' && p1Pick && !p2Pick
                ? 'Đã chọn kín'
                : p1Pick
                  ? CHOICES.find((c) => c.id === p1Pick)?.label
                  : 'Đang chờ'}
            </span>
          </div>

          <span className="font-display text-xl font-extrabold text-[#8C583A]">VS</span>

          <div className="flex flex-col items-center gap-1">
            <CharacterAvatar character={p2.character} size={56} />
            <span className="text-xs font-bold text-[#1E3A5F] max-w-[110px] truncate">{p2.name}</span>
            <span className="text-xs font-extrabold text-[#4A2511]">
              {p2Pick ? CHOICES.find((c) => c.id === p2Pick)?.label : 'Đang chờ'}
            </span>
          </div>
        </div>

        {/* Kéo - Búa - Bao buttons */}
        {!winner ? (
          <div className="mt-5 grid grid-cols-3 gap-3">
            {CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handlePick(c.id)}
                className="flex flex-col items-center justify-center gap-2 py-4 px-3 rounded-xl bg-[#FFFDF8] hover:bg-[#FFEBC2] border-2 border-[#8C583A] hover:border-[#C83E2B] shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span className="text-[#C83E2B]">{c.icon}</span>
                <span className="font-bold text-sm text-[#3B1E0D]">{c.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => onResolved(winner)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C83E2B] hover:bg-[#A62B1A] text-white font-bold text-base border-2 border-[#F2C94C] shadow-lg cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>Bắt Đầu Ván Chơi</span>
            </button>
          </div>
        )}

        {!winner && (
          <button
            type="button"
            onClick={handleQuickRandom}
            className="mt-4 text-xs font-semibold text-[#7A512A] hover:text-[#3B1E0D] underline cursor-pointer"
          >
            Chọn ngẫu nhiên nhanh ai đi trước
          </button>
        )}
      </div>
    </div>
  );
};
