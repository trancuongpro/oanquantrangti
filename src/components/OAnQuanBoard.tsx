import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CellState,
  PlayerSide,
  SowDirection,
  cellPieceCount,
  cellPointValue,
  getVisualDirections,
} from '../game/oAnQuanEngine';

interface OAnQuanBoardProps {
  cells: CellState[];
  currentTurn: PlayerSide;
  canInteractSide: PlayerSide | null;
  selectedCell: number | null;
  activeStepCell: number | null;
  activeStepType: string | null;
  captureBanner: { cellIndex: number; points: number } | null;
  onSelectCell: (cellIndex: number) => void;
  onChooseDirection: (cellIndex: number, dir: SowDirection) => void;
}

// Percentage coordinates inside Dân cells so regular beans scatter freely across the whole cell
const FREE_BEAN_POSITIONS = [
  { x: 22, y: 26, r: -24, variant: 0 },
  { x: 74, y: 28, r: 32, variant: 1 },
  { x: 48, y: 50, r: 12, variant: 2 },
  { x: 26, y: 72, r: 44, variant: 1 },
  { x: 76, y: 70, r: -38, variant: 0 },
  { x: 48, y: 22, r: 62, variant: 2 },
  { x: 16, y: 48, r: -65, variant: 0 },
  { x: 82, y: 48, r: 18, variant: 2 },
  { x: 54, y: 76, r: -14, variant: 1 },
  { x: 34, y: 38, r: 28, variant: 2 },
  { x: 64, y: 40, r: -48, variant: 0 },
  { x: 36, y: 62, r: 78, variant: 1 },
  { x: 66, y: 64, r: -19, variant: 2 },
  { x: 28, y: 16, r: 10, variant: 1 },
  { x: 66, y: 18, r: -54, variant: 0 },
  { x: 80, y: 80, r: 40, variant: 2 },
];

// Percentage coordinates around the Quan bean inside the semicircular Quan pit
const QUAN_EXTRA_BEAN_POSITIONS = [
  { x: 34, y: 16, r: -22, variant: 0 },
  { x: 68, y: 18, r: 28, variant: 1 },
  { x: 50, y: 10, r: 10, variant: 2 },
  { x: 34, y: 82, r: 34, variant: 1 },
  { x: 68, y: 80, r: -30, variant: 0 },
  { x: 50, y: 88, r: 15, variant: 2 },
  { x: 24, y: 32, r: -55, variant: 2 },
  { x: 78, y: 34, r: 48, variant: 0 },
  { x: 24, y: 66, r: 52, variant: 1 },
  { x: 78, y: 68, r: -46, variant: 2 },
  { x: 52, y: 25, r: -14, variant: 1 },
  { x: 52, y: 73, r: 22, variant: 0 },
];

const RealisticKidneyBeanFixed: React.FC<{
  xPct: number;
  yPct: number;
  rotate: number;
  variant: number;
}> = ({ xPct, yPct, rotate, variant }) => {
  const gradId = `beanGrad-${variant}`;
  return (
    <svg
      viewBox="-16 -12 32 24"
      className="pointer-events-none absolute w-5 h-3.5 sm:w-6 sm:h-4 md:w-[26px] md:h-[18px] overflow-visible"
      style={{
        left: `${xPct}%`,
        top: `${yPct}%`,
        transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
      }}
    >
      {/* Soft earthen ambient shadow */}
      <ellipse cx="1.6" cy="3.4" rx="14" ry="9" fill="#231206" fillOpacity="0.38" />
      {/* Reniform (kidney-shaped) plump bean body */}
      <path
        d="M-13.5 -0.8 C-13.5 -9.5, 13.5 -9.5, 13.5 -0.8 C13.5 6.8, 6.2 7.8, 2.2 5.4 C0.4 4.4, -0.4 4.4, -2.2 5.4 C-6.2 7.8, -13.5 6.8, -13.5 -0.8 Z"
        fill={`url(#${gradId})`}
        stroke="#3E1E0B"
        strokeWidth="1.25"
      />
      {/* Satin glossy reflection along upper convex arch */}
      <ellipse
        cx="-2.5"
        cy="-4.1"
        rx="6.2"
        ry="1.9"
        transform="rotate(-6 -2.5 -4.1)"
        fill="#FFFBF0"
        fillOpacity="0.62"
      />
      {/* Botanical white/cream hilum scar tucked in inner concave indentation */}
      <ellipse
        cx="0"
        cy="4.7"
        rx="3.3"
        ry="1.25"
        fill="#FDF6E2"
        stroke="#5F3219"
        strokeWidth="0.65"
      />
      <line x1="-1.8" y1="4.7" x2="1.8" y2="4.7" stroke="#8C583A" strokeWidth="0.45" />
    </svg>
  );
};

const RealisticGiantQuanBeanFixed: React.FC = () => (
  <svg
    viewBox="-38 -28 76 58"
    className="pointer-events-none absolute left-1/2 top-1/2 w-12 h-9 sm:w-16 sm:h-12 md:w-[70px] md:h-[52px] overflow-visible"
    style={{
      transform: 'translate(-50%, -50%) rotate(-14deg)',
    }}
  >
    {/* Deep realistic ground shadow */}
    <ellipse cx="4" cy="8" rx="34" ry="23" fill="#1D0E04" fillOpacity="0.46" />
    {/* Large Broad/Kidney Quan Bean */}
    <path
      d="M-32 -2 C-32 -22, 32 -22, 32 -2 C32 16, 15 19, 5.5 13 C1.5 10.5, -1.5 10.5, -5.5 13 C-15 19, -32 16, -32 -2 Z"
      fill="url(#giantQuanGrad)"
      stroke="#3B0F09"
      strokeWidth="2.2"
    />
    {/* Subtle botanical seed coat flecks */}
    <circle cx="-14" cy="-6" r="1.4" fill="#5A140C" fillOpacity="0.35" />
    <circle cx="16" cy="-4" r="1.2" fill="#5A140C" fillOpacity="0.3" />
    <circle cx="6" cy="4" r="1.5" fill="#5A140C" fillOpacity="0.28" />
    <circle cx="-9" cy="3" r="1.1" fill="#FFD38C" fillOpacity="0.28" />
    {/* Rich satin specular highlight on upper belly */}
    <ellipse
      cx="-6"
      cy="-10.5"
      rx="15"
      ry="4.4"
      transform="rotate(-6 -6 -10.5)"
      fill="#FFF5D6"
      fillOpacity="0.68"
    />
    <ellipse cx="11" cy="-8" rx="3.5" ry="1.5" fill="#FFF8E3" fillOpacity="0.5" />
    {/* Authentic elongated ivory-cream hilum with raised rim-aril */}
    <ellipse
      cx="0"
      cy="11.4"
      rx="8.2"
      ry="2.8"
      fill="#FFF7E2"
      stroke="#4E1A10"
      strokeWidth="1.2"
    />
    <line x1="-5.2" y1="11.4" x2="5.2" y2="11.4" stroke="#9C5633" strokeWidth="0.8" />
  </svg>
);

const BeanSvgDefs: React.FC = () => (
  <defs>
    <radialGradient id="beanGrad-0" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#FFF0C4" />
      <stop offset="48%" stopColor="#E1B263" />
      <stop offset="100%" stopColor="#9A6421" />
    </radialGradient>
    <radialGradient id="beanGrad-1" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#E48466" />
      <stop offset="45%" stopColor="#B24228" />
      <stop offset="100%" stopColor="#651B10" />
    </radialGradient>
    <radialGradient id="beanGrad-2" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#F6DFAC" />
      <stop offset="50%" stopColor="#C98D49" />
      <stop offset="100%" stopColor="#7C4B1D" />
    </radialGradient>
    <radialGradient id="giantQuanGrad" cx="34%" cy="28%" r="72%">
      <stop offset="0%" stopColor="#FFD285" />
      <stop offset="28%" stopColor="#D96528" />
      <stop offset="68%" stopColor="#992218" />
      <stop offset="100%" stopColor="#520F0A" />
    </radialGradient>
  </defs>
);

const BeanCluster: React.FC<{ cell: CellState; isQuan: boolean }> = ({ cell, isQuan }) => {
  const visibleDan = Math.min(cell.dan, isQuan ? 12 : 16);
  const hasQuan = cell.quan > 0;
  const slots = isQuan ? QUAN_EXTRA_BEAN_POSITIONS : FREE_BEAN_POSITIONS;

  return (
    <div className="relative w-full h-full pointer-events-none">
      {Array.from({ length: visibleDan }).map((_, idx) => {
        const slot = slots[idx % slots.length];
        return (
          <RealisticKidneyBeanFixed
            key={idx}
            xPct={slot.x}
            yPct={slot.y}
            rotate={slot.r}
            variant={slot.variant}
          />
        );
      })}
      {hasQuan && <RealisticGiantQuanBeanFixed />}
    </div>
  );
};

export const OAnQuanBoard: React.FC<OAnQuanBoardProps> = ({
  cells,
  currentTurn,
  canInteractSide,
  selectedCell,
  activeStepCell,
  activeStepType,
  captureBanner,
  onSelectCell,
  onChooseDirection,
}) => {
  const topIndices = [1, 2, 3, 4, 5];
  const bottomIndices = [11, 10, 9, 8, 7];

  const renderDanCell = (idx: number, side: PlayerSide) => {
    const cell = cells[idx];
    const pts = cellPointValue(cell);
    const count = cellPieceCount(cell);
    const isSelectable = canInteractSide === side && count > 0;
    const isSelected = selectedCell === idx;
    const isStepActive = activeStepCell === idx;
    const isCapture = captureBanner?.cellIndex === idx;
    const { leftDir, rightDir } = getVisualDirections(side);

    return (
      <div key={idx} className="relative flex flex-col items-center justify-center h-full">
        {isSelected && (
          <div
            className={`absolute z-30 flex items-center gap-2 ${
              side === 'p1' ? '-top-10 sm:-top-11' : '-bottom-10 sm:-bottom-11'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChooseDirection(idx, leftDir);
              }}
              aria-label="Rải sang trái"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C83E2B] hover:bg-[#A93120] text-[#FFFDF7] font-bold text-xs shadow-lg border-2 border-[#F2C94C] transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Trái</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChooseDirection(idx, rightDir);
              }}
              aria-label="Rải sang phải"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#FFFDF7] font-bold text-xs shadow-lg border-2 border-[#F2C94C] transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span>Phải</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {isCapture && captureBanner && (
          <div className="pointer-events-none absolute -top-5 z-30 animate-float-pop px-2.5 py-0.5 rounded-md bg-[#C83E2B] text-[#FFF8E7] font-extrabold text-xs sm:text-sm shadow-md border border-[#F2C94C] whitespace-nowrap">
            +{captureBanner.points}đ!
          </div>
        )}

        <button
          type="button"
          disabled={!isSelectable}
          onClick={() => isSelectable && onSelectCell(idx)}
          aria-label={`Ô dân ${idx}, ${pts} điểm`}
          className={`group relative w-full h-full min-h-[76px] sm:min-h-[106px] md:min-h-[126px] rounded-xl border-2 transition-all duration-150 flex items-center justify-center p-1 overflow-visible ${
            isSelected
              ? 'animate-cell-glow bg-[#D99B26]/35 border-[#FFE075] scale-[1.03] z-20 cursor-pointer'
              : isStepActive
                ? activeStepType === 'CAPTURE'
                  ? 'bg-[#C83E2B]/35 border-[#FFE075] ring-4 ring-[#C83E2B]/60 scale-[1.03] z-10'
                  : 'bg-[#F2C94C]/30 border-[#F2C94C] ring-3 ring-[#F2C94C]/70 scale-[1.02] z-10'
                : isSelectable
                  ? 'bg-[#8F592E]/45 hover:bg-[#A66A38]/60 border-[#5B3619] hover:border-[#F2C94C] cursor-pointer shadow-inner'
                  : 'bg-[#7A4B25]/45 border-[#523015]/85 cursor-default shadow-inner'
          }`}
        >
          <span className="pointer-events-none absolute inset-1 rounded-lg border border-[#F7DFB3]/25" />

          <BeanCluster cell={cell} isQuan={false} />

          <span
            className={`absolute bottom-1 right-1 min-w-[24px] h-6 px-1.5 rounded-md flex items-center justify-center text-xs font-extrabold tabular-nums border shadow-sm transition-colors ${
              pts > 0
                ? 'bg-[#FFF5DE] text-[#4A2B11] border-[#8C583A]'
                : 'bg-[#5A361A]/75 text-[#E5CFA9]/80 border-[#422712]'
            }`}
          >
            {pts}
          </span>
        </button>
      </div>
    );
  };

  const renderQuanCell = (idx: 0 | 6, sideLabel: 'Trái' | 'Phải') => {
    const cell = cells[idx];
    const pts = cellPointValue(cell);
    const isStepActive = activeStepCell === idx;
    const isCapture = captureBanner?.cellIndex === idx;

    return (
      <div
        className={`relative row-span-2 h-full min-h-[160px] sm:min-h-[222px] md:min-h-[264px] border-2 flex flex-col items-center justify-center p-1.5 transition-all duration-150 shadow-inner ${
          idx === 0 ? 'rounded-l-full rounded-r-xl' : 'rounded-r-full rounded-l-xl'
        } ${
          isStepActive
            ? activeStepType === 'CAPTURE'
              ? 'bg-[#C83E2B]/40 border-[#FFE075] ring-4 ring-[#C83E2B]/70'
              : 'bg-[#F2C94C]/30 border-[#F2C94C] ring-3 ring-[#F2C94C]/70'
            : 'bg-[#7A4B25]/55 border-[#523015]'
        }`}
        aria-label={`Ô Quan ${sideLabel}, ${pts} điểm`}
      >
        <span
          className={`pointer-events-none absolute inset-1.5 border border-[#F7DFB3]/25 ${
            idx === 0 ? 'rounded-l-full rounded-r-lg' : 'rounded-r-full rounded-l-lg'
          }`}
        />

        {isCapture && captureBanner && (
          <div className="pointer-events-none absolute -top-5 z-30 animate-float-pop px-3 py-1 rounded-md bg-[#C83E2B] text-[#FFF8E7] font-extrabold text-sm shadow-lg border-2 border-[#F2C94C] whitespace-nowrap">
            Ăn Quan +{captureBanner.points}đ!
          </div>
        )}

        <div className="w-full flex-1 flex items-center justify-center">
          <BeanCluster cell={cell} isQuan={true} />
        </div>

        <div className="relative z-10 mt-0.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#4A2810]/90 text-[#FFE8A3] border border-[#D99B26] text-xs font-extrabold tabular-nums shadow">
          <span>Quan:</span>
          <span>{pts}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full max-w-[960px] h-full max-h-[360px] mx-auto select-none flex items-center">
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <BeanSvgDefs />
      </svg>
      <div className="earthen-board-surface relative w-full h-full rounded-[44px] sm:rounded-[64px] p-2.5 sm:p-4 md:p-5 border-4 border-[#5C3718] shadow-[0_14px_32px_rgba(43,24,10,0.45),inset_0_2px_12px_rgba(255,227,178,0.28)] flex flex-col justify-center">
        <div className="pointer-events-none absolute inset-2 rounded-[36px] sm:rounded-[54px] border-2 border-dashed border-[#F4DCB0]/35" />

        <div className="grid h-full grid-cols-[88px_repeat(5,minmax(0,1fr))_88px] sm:grid-cols-[120px_repeat(5,minmax(0,1fr))_120px] md:grid-cols-[142px_repeat(5,minmax(0,1fr))_142px] grid-rows-2 gap-1.5 sm:gap-2.5 items-stretch">
          {renderQuanCell(0, 'Trái')}
          {topIndices.map((idx) => renderDanCell(idx, 'p2'))}
          {renderQuanCell(6, 'Phải')}
          {bottomIndices.map((idx) => renderDanCell(idx, 'p1'))}
        </div>

        <div
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 text-[11px] font-bold tracking-wide px-3 py-0.5 rounded-md shadow-sm transition-all ${
            currentTurn === 'p2'
              ? '-top-3 bg-[#1E3A5F] text-[#FFF7E2] border border-[#F2C94C]'
              : '-bottom-3 bg-[#C83E2B] text-[#FFF7E2] border border-[#F2C94C]'
          }`}
        >
          {currentTurn === 'p2' ? 'Lượt phía trên' : 'Lượt phía dưới'}
        </div>
      </div>
    </div>
  );
};
