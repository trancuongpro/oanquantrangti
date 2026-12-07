import React from 'react';

interface LeafSpec {
  id: number;
  left: string;
  duration: string;
  delay: string;
  size: number;
  variant: 'left' | 'right' | 'center';
  color: string;
}

// Keep leaves away from top-left header text ("Trần Cường DEV")
const BAMBOO_LEAVES: LeafSpec[] = [
  { id: 1, left: '22%', duration: '11.5s', delay: '0s', size: 20, variant: 'center', color: '#4E8C3B' },
  { id: 2, left: '34%', duration: '13.5s', delay: '2.2s', size: 18, variant: 'left', color: '#63A348' },
  { id: 3, left: '46%', duration: '12s', delay: '4.8s', size: 20, variant: 'center', color: '#3E7A2E' },
  { id: 4, left: '58%', duration: '14.5s', delay: '1.1s', size: 19, variant: 'right', color: '#6BA94D' },
  { id: 5, left: '68%', duration: '12.5s', delay: '6.3s', size: 22, variant: 'right', color: '#4A8838' },
  { id: 6, left: '78%', duration: '11.5s', delay: '3.1s', size: 20, variant: 'right', color: '#5D9B44' },
  { id: 7, left: '88%', duration: '13s', delay: '0.6s', size: 22, variant: 'right', color: '#3D762D' },
  { id: 8, left: '94%', duration: '14s', delay: '5.5s', size: 18, variant: 'right', color: '#6AA74C' },
  { id: 9, left: '40%', duration: '15s', delay: '7.4s', size: 17, variant: 'center', color: '#53913E' },
];

export const BambooFrameAndLeaves: React.FC<{ dense?: boolean }> = ({ dense = false }) => {
  const leaves = dense ? BAMBOO_LEAVES : BAMBOO_LEAVES.slice(0, 6);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {/* Left vertical bamboo stalk */}
      <div className="absolute top-0 bottom-0 left-0 w-3 sm:w-4 flex flex-col justify-between bg-gradient-to-r from-[#2D5A27] via-[#4C8C3A] to-[#295022] border-r border-[#1F3E1A]/40 shadow-md">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-1 w-full bg-[#77B35E]/60 border-y border-[#1E3B19]/40" />
        ))}
      </div>

      {/* Right vertical bamboo stalk */}
      <div className="absolute top-0 bottom-0 right-0 w-3 sm:w-4 flex flex-col justify-between bg-gradient-to-l from-[#2D5A27] via-[#4C8C3A] to-[#295022] border-l border-[#1F3E1A]/40 shadow-md">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-1 w-full bg-[#77B35E]/60 border-y border-[#1E3B19]/40" />
        ))}
      </div>

      {/* Top horizontal bamboo rail */}
      <div className="absolute top-0 left-0 right-0 h-2.5 sm:h-3.5 flex justify-between bg-gradient-to-b from-[#3A722E] via-[#5A9E44] to-[#2B5623] border-b border-[#1D3B18]/40 shadow-sm">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="w-1 h-full bg-[#87C16C]/55 border-x border-[#1E3B19]/35" />
        ))}
      </div>

      {/* Bottom horizontal bamboo rail */}
      <div className="absolute bottom-0 left-0 right-0 h-2.5 sm:h-3.5 flex justify-between bg-gradient-to-t from-[#2B5623] via-[#4E903B] to-[#3A722E] border-t border-[#1D3B18]/40 shadow-sm">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="w-1 h-full bg-[#87C16C]/55 border-x border-[#1E3B19]/35" />
        ))}
      </div>

      {/* Bottom-left & Bottom-right Bamboo Leaf Clusters (top-left kept completely clear of "Trần Cường DEV") */}
      <svg className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 -scale-y-100 animate-sway" viewBox="0 0 160 160" fill="none">
        <path d="M12 12 Q46 28 78 16" stroke="#2D5A27" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 12 Q32 52 24 88" stroke="#2D5A27" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="48" cy="24" rx="18" ry="5" transform="rotate(-12 48 24)" fill="#4D8C3B" />
        <ellipse cx="76" cy="18" rx="16" ry="4.5" transform="rotate(14 76 18)" fill="#62A34A" />
        <ellipse cx="28" cy="48" rx="17" ry="4.8" transform="rotate(64 28 48)" fill="#3F782F" />
        <ellipse cx="24" cy="78" rx="15" ry="4.2" transform="rotate(82 24 78)" fill="#589742" />
      </svg>

      <svg className="absolute bottom-0 right-0 w-24 h-24 sm:w-32 sm:h-32 -scale-x-100 -scale-y-100 animate-sway" viewBox="0 0 160 160" fill="none">
        <path d="M12 12 Q46 28 78 16" stroke="#2D5A27" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 12 Q32 52 24 88" stroke="#2D5A27" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="48" cy="24" rx="18" ry="5" transform="rotate(-12 48 24)" fill="#4D8C3B" />
        <ellipse cx="76" cy="18" rx="16" ry="4.5" transform="rotate(14 76 18)" fill="#62A34A" />
        <ellipse cx="28" cy="48" rx="17" ry="4.8" transform="rotate(64 28 48)" fill="#3F782F" />
        <ellipse cx="24" cy="78" rx="15" ry="4.2" transform="rotate(82 24 78)" fill="#589742" />
      </svg>

      {/* Falling bamboo leaves drifting from upper middle/right */}
      {leaves.map((leaf) => {
        const animClass =
          leaf.variant === 'left'
            ? 'animate-leaf-left'
            : leaf.variant === 'right'
              ? 'animate-leaf-right'
              : 'animate-leaf-center';
        return (
          <div
            key={leaf.id}
            className={`absolute -top-8 ${animClass}`}
            style={{
              left: leaf.left,
              animationDuration: leaf.duration,
              animationDelay: leaf.delay,
            }}
          >
            <svg width={leaf.size} height={leaf.size * 0.45} viewBox="0 0 40 18" fill="none">
              <path
                d="M2 9 C11 1, 29 1, 38 9 C29 17, 11 17, 2 9 Z"
                fill={leaf.color}
                stroke="#28501F"
                strokeWidth="0.9"
              />
              <path d="M4 9 L35 9" stroke="#9ED37F" strokeWidth="0.8" strokeOpacity="0.65" />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
