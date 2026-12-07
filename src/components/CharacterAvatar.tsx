import React from 'react';
import { FolkCharacter } from '../data/characters';

interface CharacterAvatarProps {
  character: FolkCharacter;
  size?: number;
  className?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  size = 64,
  className = '',
}) => {
  const {
    skinTone,
    hairStyle,
    outfitType,
    primaryColor,
    secondaryColor,
    bgColor,
    accessory,
    smileVariant,
    gender,
  } = character;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`rounded-full shrink-0 select-none ${className}`}
      role="img"
      aria-label={character.name}
    >
      {/* Đông Hồ paper backdrop */}
      <circle cx="50" cy="50" r="48" fill={bgColor} stroke="#5C3A1D" strokeWidth="3" />
      <circle cx="50" cy="50" r="43" fill="none" stroke={secondaryColor} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.55" />

      {/* Back Hair / Braid */}
      {hairStyle === 'bim_hai_ben' && (
        <g fill="#231815" stroke="#160E0C" strokeWidth="1.4">
          <path d="M27 48 C21 60, 18 72, 24 80 C28 74, 30 62, 32 52 Z" />
          <path d="M73 48 C79 60, 82 72, 76 80 C72 74, 70 62, 68 52 Z" />
          <circle cx="23" cy="78" r="2.6" fill={secondaryColor} stroke="none" />
          <circle cx="77" cy="78" r="2.6" fill={secondaryColor} stroke="none" />
        </g>
      )}

      {/* Shoulders & Traditional Vietnamese Clothing */}
      <g stroke="#26180F" strokeWidth="1.8" strokeLinejoin="round">
        {outfitType === 'ao_dai_ngu_than' && (
          <>
            <path d="M18 93 C20 71, 33 66, 50 66 C67 66, 80 71, 82 93 Z" fill={primaryColor} />
            <path d="M44 67 L60 80 L58 93" fill="none" stroke={secondaryColor} strokeWidth="2.4" />
            <rect x="43" y="62" width="14" height="6" rx="2" fill={primaryColor} />
          </>
        )}

        {outfitType === 'ao_tu_than' && (
          <>
            <path d="M18 93 C20 71, 33 66, 50 66 C67 66, 80 71, 82 93 Z" fill={primaryColor} />
            <path d="M39 67 L50 86 L61 67 Z" fill="#FFFDF7" />
            <path d="M37 82 Q50 87 63 82" fill="none" stroke={secondaryColor} strokeWidth="3.2" />
          </>
        )}

        {outfitType === 'ao_yem' && (
          <>
            <path d="M18 93 C21 72, 33 67, 50 67 C67 67, 79 72, 82 93 Z" fill={primaryColor} />
            <path d="M37 68 L50 92 L63 68 Q50 74 37 68 Z" fill={secondaryColor} />
          </>
        )}

        {outfitType === 'ao_ba_ba' && (
          <>
            <path d="M18 93 C20 71, 33 66, 50 66 C67 66, 80 71, 82 93 Z" fill={primaryColor} />
            <line x1="50" y1="67" x2="50" y2="93" stroke="#26180F" strokeWidth="1.4" />
            <circle cx="50" cy="73" r="1.4" fill={secondaryColor} stroke="none" />
            <circle cx="50" cy="81" r="1.4" fill={secondaryColor} stroke="none" />
            <path d="M34 83 Q50 87 66 83" fill="none" stroke={secondaryColor} strokeWidth="3" />
          </>
        )}
      </g>

      {/* Neck & Ears */}
      <rect x="45" y="58" width="10" height="10" rx="4" fill={skinTone} stroke="#26180F" strokeWidth="1.5" />
      <circle cx="29" cy="46" r="4.5" fill={skinTone} stroke="#26180F" strokeWidth="1.6" />
      <circle cx="71" cy="46" r="4.5" fill={skinTone} stroke="#26180F" strokeWidth="1.6" />

      {/* Head */}
      <ellipse cx="50" cy="44" rx="20" ry="20.5" fill={skinTone} stroke="#26180F" strokeWidth="1.9" />

      {/* Rosy folk cheeks */}
      <ellipse cx="37.5" cy="49" rx="3.8" ry="2.2" fill="#E66C5A" fillOpacity="0.45" />
      <ellipse cx="62.5" cy="49" rx="3.8" ry="2.2" fill="#E66C5A" fillOpacity="0.45" />

      {/* Eyes & Eyebrows */}
      <g fill="#23160E">
        <circle cx="42" cy="43" r="2.4" />
        <circle cx="58" cy="43" r="2.4" />
        <circle cx="42.8" cy="42.1" r="0.8" fill="#FFF" />
        <circle cx="58.8" cy="42.1" r="0.8" fill="#FFF" />
      </g>
      <path d="M37 37.5 Q42 35.5 46 37.5" fill="none" stroke="#23160E" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M54 37.5 Q58 35.5 63 37.5" fill="none" stroke="#23160E" strokeWidth="1.6" strokeLinecap="round" />
      {gender === 'nu' && (
        <>
          <line x1="39.5" y1="41.5" x2="38" y2="40" stroke="#23160E" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="60.5" y1="41.5" x2="62" y2="40" stroke="#23160E" strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}

      {/* Nose & Smile */}
      <path d="M49 46.5 Q50 48 51.2 46.5" fill="none" stroke="#8C583A" strokeWidth="1.2" strokeLinecap="round" />
      {smileVariant === 'wide' && (
        <path d="M43 52 Q50 58 57 52 Z" fill="#C83E2B" stroke="#26180F" strokeWidth="1.3" strokeLinejoin="round" />
      )}
      {smileVariant === 'cheer' && (
        <path d="M44 52.5 Q50 57.5 56 52.5" fill="none" stroke="#26180F" strokeWidth="1.8" strokeLinecap="round" />
      )}
      {smileVariant === 'gentle' && (
        <path d="M45 53 Q50 56 55 53" fill="none" stroke="#26180F" strokeWidth="1.6" strokeLinecap="round" />
      )}

      {/* Traditional Hairstyles & Headwear */}
      {hairStyle === 'khan_dong' && (
        <g stroke="#1E140E" strokeWidth="1.6">
          <path d="M30 39 C30 24, 70 24, 70 39 Q50 32 30 39 Z" fill="#231815" />
          <path d="M29 35 C30 22, 70 22, 71 35 C63 31, 37 31, 29 35 Z" fill={primaryColor} />
          <path d="M32 31 Q50 26 68 31" fill="none" stroke={secondaryColor} strokeWidth="1.8" />
          <circle cx="50" cy="22" r="4.5" fill="#231815" />
        </g>
      )}

      {hairStyle === 'chom_dao' && (
        <g fill="#231815" stroke="#160E0C" strokeWidth="1.5">
          <path d="M44 25 Q50 21 56 25 Q53 31 50 30 Q47 31 44 25 Z" />
          <circle cx="50" cy="20" r="5" />
          <rect x="46" y="22.5" width="8" height="2.4" rx="1" fill={secondaryColor} stroke="none" />
        </g>
      )}

      {hairStyle === 'ba_chom' && (
        <g fill="#231815" stroke="#160E0C" strokeWidth="1.5">
          <circle cx="35" cy="28" r="4.5" />
          <circle cx="65" cy="28" r="4.5" />
          <circle cx="50" cy="22" r="4.8" />
          <path d="M42 29 Q50 25 58 29 Q54 33 50 31 Q46 33 42 29 Z" />
        </g>
      )}

      {hairStyle === 'bim_hai_ben' && (
        <g fill="#231815" stroke="#160E0C" strokeWidth="1.5">
          <path d="M30 39 C30 22, 70 22, 70 39 Q60 28 50 33 Q40 28 30 39 Z" />
        </g>
      )}

      {hairStyle === 'khan_mo_qua' && (
        <g stroke="#1E140E" strokeWidth="1.5">
          <path d="M31 39 C31 24, 69 24, 69 39 Q50 30 31 39 Z" fill="#231815" />
          <path d="M27 44 C26 22, 74 22, 73 44 Q67 31 50 29 Q33 31 27 44 Z" fill={secondaryColor} />
        </g>
      )}

      {hairStyle === 'bui_hoa' && (
        <g fill="#231815" stroke="#160E0C" strokeWidth="1.5">
          <path d="M30 39 C30 22, 70 22, 70 39 Q59 29 50 32 Q41 29 30 39 Z" />
          <circle cx="36" cy="23" r="4.5" />
          <circle cx="64" cy="23" r="4.5" />
          <circle cx="36" cy="23" r="2.2" fill={secondaryColor} stroke="none" />
          <circle cx="64" cy="23" r="2.2" fill={secondaryColor} stroke="none" />
        </g>
      )}

      {hairStyle === 'mai_ngo' && (
        <g fill="#231815" stroke="#160E0C" strokeWidth="1.5">
          <path d="M30 39 C30 21, 70 21, 70 39 L64 33 L36 33 Z" />
        </g>
      )}

      {hairStyle === 'non_la' && (
        <g stroke="#5C3A1D" strokeWidth="1.5">
          <path d="M31 37 Q50 28 69 37" fill="#231815" />
          <path d="M16 33 L50 11 L84 33 Q50 37 16 33 Z" fill="#E8C677" />
          <line x1="28" y1="29" x2="72" y2="29" stroke="#C19645" strokeWidth="1" />
          <line x1="36" y1="22" x2="64" y2="22" stroke="#C19645" strokeWidth="1" />
        </g>
      )}

      {/* Optional Handheld Folk Accessories */}
      {accessory === 'quat_giay' && (
        <g transform="translate(69, 68) rotate(-15)">
          <path d="M0 16 L-12 2 A16 16 0 0 1 12 2 Z" fill="#F2C94C" stroke="#5C3A1D" strokeWidth="1.3" />
          <line x1="0" y1="16" x2="0" y2="1" stroke="#8C4A27" strokeWidth="0.9" />
        </g>
      )}
      {accessory === 'canh_sen' && (
        <g transform="translate(75, 74)">
          <line x1="0" y1="14" x2="3" y2="-2" stroke="#3F782F" strokeWidth="1.8" />
          <ellipse cx="3" cy="-4" rx="5" ry="6.5" fill="#E86A87" stroke="#5C3A1D" strokeWidth="1.1" />
        </g>
      )}
      {accessory === 'sao_truc' && (
        <rect x="64" y="64" width="22" height="3.5" rx="1.5" transform="rotate(-35 64 64)" fill="#7EB656" stroke="#2D5A27" strokeWidth="1.1" />
      )}
      {accessory === 'canh_mai' && (
        <g transform="translate(74, 72)">
          <circle cx="0" cy="0" r="4.5" fill="#F6C844" stroke="#8C583A" strokeWidth="1" />
          <circle cx="0" cy="0" r="1.5" fill="#C83E2B" />
        </g>
      )}
    </svg>
  );
};
