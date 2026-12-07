import React, { useState } from 'react';
import { Dices, Play, X } from 'lucide-react';
import {
  DEFAULT_PLAYER_CHARACTER,
  DEFAULT_SECOND_CHARACTER,
  FOLK_CHARACTERS,
  FolkCharacter,
  Gender,
  pickRandomCharacter,
} from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';

export interface PlayerProfile {
  name: string;
  character: FolkCharacter;
}

interface PvpSetupModalProps {
  onCancel: () => void;
  onStart: (p1: PlayerProfile, p2: PlayerProfile) => void;
}

export const PvpSetupModal: React.FC<PvpSetupModalProps> = ({ onCancel, onStart }) => {
  const [p1Char, setP1Char] = useState<FolkCharacter>(DEFAULT_PLAYER_CHARACTER);
  const [p1Name, setP1Name] = useState<string>(DEFAULT_PLAYER_CHARACTER.name);

  const [p2Char, setP2Char] = useState<FolkCharacter>(DEFAULT_SECOND_CHARACTER);
  const [p2Name, setP2Name] = useState<string>(DEFAULT_SECOND_CHARACTER.name);

  const [activePicker, setActivePicker] = useState<'p1' | 'p2'>('p1');
  const [genderFilter, setGenderFilter] = useState<'all' | Gender>('all');

  const suggestFor = (side: 'p1' | 'p2') => {
    const otherId = side === 'p1' ? p2Char.id : p1Char.id;
    const picked = pickRandomCharacter(otherId, genderFilter === 'all' ? undefined : genderFilter);
    if (side === 'p1') {
      setP1Char(picked);
      setP1Name(picked.name);
    } else {
      setP2Char(picked);
      setP2Name(picked.name);
    }
  };

  const filteredChars = FOLK_CHARACTERS.filter(
    (c) => genderFilter === 'all' || c.gender === genderFilter,
  );

  const handleSelectChar = (char: FolkCharacter) => {
    if (activePicker === 'p1') {
      setP1Char(char);
      setP1Name(char.name);
    } else {
      setP2Char(char);
      setP2Name(char.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(
      { name: p1Name.trim() || p1Char.name, character: p1Char },
      { name: p2Name.trim() || p2Char.name, character: p2Char },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-4xl rounded-2xl bg-[#FFF8E7] border-4 border-[#5C3718] shadow-2xl p-5 sm:p-6 text-[#2E1A0D] my-auto"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#DCC296]">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1E3A5F]">
              Chuẩn Bị Chơi Đấu Nhau (2 Người)
            </h2>
            <p className="text-xs sm:text-sm text-[#6E4926]">
              Đặt tên và chọn nhân vật dân gian cho hai người chơi
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl hover:bg-[#EFE1C0] text-[#4A2511] cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two player configuration cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Player 1 */}
          <div
            onClick={() => setActivePicker('p1')}
            className={`rounded-xl p-4 border-2 transition-all cursor-pointer ${
              activePicker === 'p1'
                ? 'bg-[#FDF1D6] border-[#C83E2B] shadow-md'
                : 'bg-[#F8ECD0] border-[#CBB082]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-bold text-sm text-[#C83E2B]">
                Người Chơi 1 (Hàng Dưới)
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  suggestFor('p1');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C83E2B] hover:bg-[#A62B1A] text-white text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>Gợi ý</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <CharacterAvatar character={p1Char} size={68} />
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-semibold text-[#6A4322] mb-1">
                  Tên người chơi 1
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={p1Name}
                  onChange={(e) => setP1Name(e.target.value)}
                  placeholder="Nhập tên..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#B99661] text-sm font-bold text-[#2E1A0D] focus:outline-none focus:ring-2 focus:ring-[#C83E2B]"
                />
                <p className="mt-1 text-xs text-[#734A26] truncate">
                  Nhân vật: {p1Char.name} ({p1Char.gender === 'nam' ? 'Nam' : 'Nữ'})
                </p>
              </div>
            </div>
          </div>

          {/* Player 2 */}
          <div
            onClick={() => setActivePicker('p2')}
            className={`rounded-xl p-4 border-2 transition-all cursor-pointer ${
              activePicker === 'p2'
                ? 'bg-[#EAF1FA] border-[#1E3A5F] shadow-md'
                : 'bg-[#F8ECD0] border-[#CBB082]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-bold text-sm text-[#1E3A5F]">
                Người Chơi 2 (Hàng Trên)
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  suggestFor('p2');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3A5F] hover:bg-[#142844] text-white text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>Gợi ý</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <CharacterAvatar character={p2Char} size={68} />
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-semibold text-[#6A4322] mb-1">
                  Tên người chơi 2
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={p2Name}
                  onChange={(e) => setP2Name(e.target.value)}
                  placeholder="Nhập tên..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#B99661] text-sm font-bold text-[#2E1A0D] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
                <p className="mt-1 text-xs text-[#734A26] truncate">
                  Nhân vật: {p2Char.name} ({p2Char.gender === 'nam' ? 'Nam' : 'Nữ'})
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 50-Avatar Gallery Picker */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-sm font-bold text-[#4A2511]">
              Đang chọn ảnh đại diện cho:{' '}
              <span className={activePicker === 'p1' ? 'text-[#C83E2B]' : 'text-[#1E3A5F]'}>
                {activePicker === 'p1' ? 'Người Chơi 1' : 'Người Chơi 2'}
              </span>
            </span>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EBDCB9] border border-[#CBB082]">
              {(['all', 'nam', 'nu'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    genderFilter === g
                      ? 'bg-[#FFF9EB] text-[#3B1E0D] shadow-sm'
                      : 'text-[#6E4926] hover:text-[#3B1E0D]'
                  }`}
                >
                  {g === 'all' ? 'Tất cả (50)' : g === 'nam' ? 'Bé Trai (25)' : 'Bé Gái (25)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-48 overflow-y-auto p-2 rounded-xl bg-[#F2E3C2] border border-[#CBB082]">
            {filteredChars.map((char) => {
              const isSelected =
                (activePicker === 'p1' && p1Char.id === char.id) ||
                (activePicker === 'p2' && p2Char.id === char.id);
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleSelectChar(char)}
                  title={char.name}
                  className={`flex flex-col items-center p-1 rounded-lg transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFF9EB] ring-2 ring-[#C83E2B] shadow'
                      : 'hover:bg-[#FFF9EB]/60'
                  }`}
                >
                  <CharacterAvatar character={char} size={46} />
                  <span className="mt-1 text-[10px] font-semibold text-[#3B1E0D] truncate w-full text-center">
                    {char.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl bg-[#EFE1C0] hover:bg-[#E2CEA1] text-[#4A2511] font-bold text-sm border border-[#B99661] cursor-pointer"
          >
            Quay Lại
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#C83E2B] hover:bg-[#A82D1D] text-white font-bold text-sm border-2 border-[#F2C94C] shadow-md cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Vào Sân Chơi</span>
          </button>
        </div>
      </form>
    </div>
  );
};
