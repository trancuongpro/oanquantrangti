import React, { useEffect, useRef } from 'react';
import { RotateCcw, LogOut, Trophy } from 'lucide-react';
import { PlayerProfile } from './PvpSetupModal';
import { CharacterAvatar } from './CharacterAvatar';
import { folkAudio } from '../audio/folkAudio';

interface FinalScoreDetails {
  dan: number;
  quan: number;
  remainingDan: number;
  debt: number;
  credit: number;
  total: number;
}

interface VictoryFireworksModalProps {
  mode: 'bot' | 'pvp';
  p1: PlayerProfile;
  p2: PlayerProfile;
  p1Score: FinalScoreDetails;
  p2Score: FinalScoreDetails;
  winner: 'p1' | 'p2' | 'draw';
  onPlayAgain: () => void;
  onExit: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface FallingFlower {
  x: number;
  y: number;
  vy: number;
  vx: number;
  rot: number;
  vRot: number;
  size: number;
  kind: 'mai' | 'dao' | 'sen' | 'cuc';
}

const FIREWORK_COLORS = ['#FFD166', '#EF476F', '#06D6A0', '#FF9F1C', '#F7B801', '#7BDFF2'];

export const VictoryFireworksModal: React.FC<VictoryFireworksModalProps> = ({
  mode,
  p1,
  p2,
  p1Score,
  p2Score,
  winner,
  onPlayAgain,
  onExit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flowers: FallingFlower[] = Array.from({ length: 46 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * -window.innerHeight,
      vy: 1.1 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      size: 9 + Math.random() * 8,
      kind: (['mai', 'dao', 'sen', 'cuc'] as const)[Math.floor(Math.random() * 4)],
    }));

    const launchRocket = (withSound = true) => {
      const w = canvas.width;
      const h = canvas.height;
      rockets.push({
        x: w * (0.14 + Math.random() * 0.72),
        y: h + 10,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -(8.5 + Math.random() * 4.5),
        targetY: h * (0.14 + Math.random() * 0.34),
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      });
      if (withSound) {
        // Sound plays upon explosion; subtle early boom cadence
      }
    };

    const explode = (r: Rocket) => {
      folkAudio.playFireworkBoom();
      const count = 48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.18;
        const speed = 1.8 + Math.random() * 4.5;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          color: r.color,
          size: 2.2 + Math.random() * 2.2,
        });
      }
    };

    const drawFlower = (f: FallingFlower) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);

      const petalColor =
        f.kind === 'mai'
          ? '#F7C948'
          : f.kind === 'dao'
            ? '#FF8FA3'
            : f.kind === 'sen'
              ? '#F45B84'
              : '#FFE066';
      const centerColor = f.kind === 'sen' ? '#FFD166' : '#C83E2B';
      const petals = f.kind === 'sen' ? 8 : f.kind === 'cuc' ? 10 : 5;

      ctx.fillStyle = petalColor;
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / petals);
        ctx.beginPath();
        ctx.ellipse(0, -f.size * 0.55, f.size * 0.28, f.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, f.size * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = centerColor;
      ctx.fill();
      ctx.restore();
    };

    // Initial celebratory burst
    launchRocket();
    const initialSecond = window.setTimeout(() => launchRocket(), 320);
    const intervalId = window.setInterval(() => {
      if (rockets.length < 4) launchRocket();
    }, 900);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update & draw rockets launching from bottom up
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08; // gravity

        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF3B0';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.vx * 3, r.y - r.vy * 2.5);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      // Update & draw firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.055;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.restore();
      }

      // Update & draw multi-type falling flowers from sky
      for (const f of flowers) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.45;
        f.rot += f.vRot;
        if (f.y > canvas.height + 24) {
          f.y = -24;
          f.x = Math.random() * canvas.width;
        }
        drawFlower(f);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(initialSecond);
      clearInterval(intervalId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const winningProfile = winner === 'p1' ? p1 : winner === 'p2' ? p2 : null;
  const winningTotal = winner === 'p1' ? p1Score.total : winner === 'p2' ? p2Score.total : p1Score.total;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 overflow-y-auto">
      {/* Bottom-up Fireworks & Sky Falling Flowers Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full z-0"
        aria-hidden="true"
      />

      {/* Pine Wood Plaque (Bảng Gỗ Thông) */}
      <div className="pine-wood-plaque relative z-10 w-full max-w-2xl rounded-3xl border-[6px] border-[#5D3313] shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_2px_10px_rgba(255,241,204,0.45)] p-5 sm:p-7 text-[#2A1407] my-auto">
        {/* Decorative brass corner studs */}
        <span className="absolute top-3 left-3 w-3.5 h-3.5 rounded-full bg-[#F2C94C] border border-[#6A3E18] shadow" />
        <span className="absolute top-3 right-3 w-3.5 h-3.5 rounded-full bg-[#F2C94C] border border-[#6A3E18] shadow" />
        <span className="absolute bottom-3 left-3 w-3.5 h-3.5 rounded-full bg-[#F2C94C] border border-[#6A3E18] shadow" />
        <span className="absolute bottom-3 right-3 w-3.5 h-3.5 rounded-full bg-[#F2C94C] border border-[#6A3E18] shadow" />

        {/* Inner wood inset border */}
        <div className="rounded-2xl border-2 border-[#6B3B16]/55 bg-[#FFF6E0]/75 backdrop-blur-[1px] p-4 sm:p-6">
          {/* Winner Headline & Avatar */}
          <div className="flex flex-col items-center text-center">
            {winningProfile ? (
              <div className="relative mb-2">
                <CharacterAvatar
                  character={winningProfile.character}
                  size={88}
                  className="ring-4 ring-[#F2C94C] shadow-lg"
                />
                <span className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-[#C83E2B] border-2 border-[#F2C94C] flex items-center justify-center text-[#FFE58F] shadow">
                  <Trophy className="w-4 h-4" />
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-2">
                <CharacterAvatar character={p1.character} size={72} className="ring-3 ring-[#F2C94C]" />
                <CharacterAvatar character={p2.character} size={72} className="ring-3 ring-[#F2C94C]" />
              </div>
            )}

            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-extrabold text-[#A32214] leading-snug text-balance">
              {winningProfile
                ? `Chúc Mừng ${winningProfile.name} Giành Chiến Thắng với ${winningTotal} Điểm!`
                : `Hòa Nhau Kịch Tính với ${winningTotal} Điểm!`}
            </h2>
          </div>

          {/* Specific Score Breakdown for Both Players */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Player 1 Breakdown */}
            <div
              className={`rounded-xl p-3.5 border-2 ${
                winner === 'p1'
                  ? 'bg-[#FFFDF6] border-[#C83E2B] shadow-md'
                  : 'bg-[#F8EAD0]/90 border-[#B48A5A]'
              }`}
            >
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#D8BE94]">
                <CharacterAvatar character={p1.character} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-[#3B1E0D] truncate">{p1.name}</div>
                  <div className="text-[11px] font-semibold text-[#7A4F28]">
                    Người Chơi 1 {winner === 'p1' ? '· Thắng cuộc' : ''}
                  </div>
                </div>
                <div className="text-xl font-extrabold text-[#C83E2B] tabular-nums">
                  {p1Score.total}đ
                </div>
              </div>
              <div className="mt-2 space-y-1 text-xs text-[#4F2F15] tabular-nums">
                <div className="flex justify-between">
                  <span>Quân dân (1đ):</span>
                  <span className="font-bold">{p1Score.dan} quân ({p1Score.dan}đ)</span>
                </div>
                <div className="flex justify-between">
                  <span>Quân quan (5đ):</span>
                  <span className="font-bold">{p1Score.quan} quân ({p1Score.quan * 5}đ)</span>
                </div>
                {(p1Score.debt > 0 || p1Score.credit > 0) && (
                  <div className="flex justify-between text-[#8C3B19]">
                    <span>Vay / Thu hồi dân:</span>
                    <span className="font-bold">
                      {p1Score.credit - p1Score.debt >= 0 ? '+' : ''}
                      {p1Score.credit - p1Score.debt}đ
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Player 2 / Bot Breakdown */}
            <div
              className={`rounded-xl p-3.5 border-2 ${
                winner === 'p2'
                  ? 'bg-[#FFFDF6] border-[#1E3A5F] shadow-md'
                  : 'bg-[#F8EAD0]/90 border-[#B48A5A]'
              }`}
            >
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#D8BE94]">
                <CharacterAvatar character={p2.character} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-[#3B1E0D] truncate">{p2.name}</div>
                  <div className="text-[11px] font-semibold text-[#7A4F28]">
                    {mode === 'bot' ? 'Đối Thủ BOT' : 'Người Chơi 2'}{' '}
                    {winner === 'p2' ? '· Thắng cuộc' : ''}
                  </div>
                </div>
                <div className="text-xl font-extrabold text-[#1E3A5F] tabular-nums">
                  {p2Score.total}đ
                </div>
              </div>
              <div className="mt-2 space-y-1 text-xs text-[#4F2F15] tabular-nums">
                <div className="flex justify-between">
                  <span>Quân dân (1đ):</span>
                  <span className="font-bold">{p2Score.dan} quân ({p2Score.dan}đ)</span>
                </div>
                <div className="flex justify-between">
                  <span>Quân quan (5đ):</span>
                  <span className="font-bold">{p2Score.quan} quân ({p2Score.quan * 5}đ)</span>
                </div>
                {(p2Score.debt > 0 || p2Score.credit > 0) && (
                  <div className="flex justify-between text-[#8C3B19]">
                    <span>Vay / Thu hồi dân:</span>
                    <span className="font-bold">
                      {p2Score.credit - p2Score.debt >= 0 ? '+' : ''}
                      {p2Score.credit - p2Score.debt}đ
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#C83E2B] hover:bg-[#A62B1A] text-white font-bold text-sm sm:text-base border-2 border-[#F2C94C] shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi Tiếp</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5C3718] hover:bg-[#462911] text-[#FFF6DF] font-bold text-sm sm:text-base border-2 border-[#C88B4E] shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Thoát</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
