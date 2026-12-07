import React, { useState } from 'react';
import { Bot, Users, Volume2, VolumeX, BookOpen, Maximize2, Minimize2, X } from 'lucide-react';
import { FOLK_CHARACTERS } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import lobbyBgImg from '../assets/images/lobby_trang_quynh_1796637288052.jpg';

interface LobbyScreenProps {
  soundEnabled: boolean;
  isFullscreen: boolean;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onPlayBot: () => void;
  onPlayPvp: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  soundEnabled,
  isFullscreen,
  onToggleSound,
  onToggleFullscreen,
  onPlayBot,
  onPlayPvp,
}) => {
  const [imgError, setImgError] = useState(false);
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col justify-between">
      {/* Full-bleed background folk painting */}
      <div className="absolute inset-0 z-0">
        {!imgError ? (
          <img
            src={lobbyBgImg}
            alt="Trạng Tí cùng các bạn nhỏ chơi Ô Ăn Quan dưới lũy tre làng"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#F4E3BC] via-[#E5C585] to-[#C89C56] flex items-center justify-center">
            <div className="flex items-center gap-4 opacity-40">
              <CharacterAvatar character={FOLK_CHARACTERS[0]} size={96} />
              <CharacterAvatar character={FOLK_CHARACTERS[25]} size={88} />
            </div>
          </div>
        )}
        {/* Top & bottom gradient scrims for crisp contrast over the painting */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2A1508]/75 via-[#2A1508]/20 to-[#221005]/85" />
      </div>

      {/* Top Bar: Brand Seal ("Trần Cường DEV") + External Fullscreen, Sound & Rules */}
      <header className="relative z-20 w-full px-5 pt-5 sm:px-8 sm:pt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-[#C83E2B] border-2 border-[#F2C94C] shadow-lg flex items-center justify-center text-[#FFF6DC] font-display font-extrabold text-xs sm:text-sm tracking-tight whitespace-nowrap">
            Trần Cường DEV
          </div>
          <div className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
            <span className="font-display font-bold text-lg sm:text-2xl text-[#FFF7E2] tracking-tight block leading-none">
              Ô Ăn Quan — Trạng Tí
            </span>
            <span className="text-xs sm:text-sm text-[#FFE4A3] font-semibold">
              Dân Gian Việt Nam · Phong Cách Đông Hồ
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRules(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF6E3]/95 hover:bg-[#FFEBC2] text-[#4A2511] border-2 border-[#8C583A] font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#C83E2B]" />
            <span>Luật Chơi</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh nền' : 'Mở âm thanh nền'}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap ${
              soundEnabled
                ? 'bg-[#3D762D]/95 hover:bg-[#316123] text-[#FFFDF5] border-[#87C16C]'
                : 'bg-[#EFE3CC]/95 hover:bg-[#E4D3B2] text-[#5C3A1D] border-[#8C583A]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Âm Thanh' : 'Đã Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Thu nhỏ màn hình' : 'Phóng to toàn màn hình'}
            aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Phóng to toàn màn hình'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#3A200D]/90 hover:bg-[#5A3418] text-[#FFE28A] border-2 border-[#D99B26] font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Thu Nhỏ' : 'Toàn Màn'}</span>
          </button>
        </div>
      </header>

      {/* Portrait-style Mode Selection Overlaid Directly on the Folk Painting Background */}
      <main className="relative z-20 w-full max-w-md mx-auto px-6 pb-10 sm:pb-12 flex flex-col items-center justify-end flex-1">
        <div className="w-full text-center mb-5 drop-shadow-[0_3px_10px_rgba(0,0,0,0.8)]">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#FFF8E4] leading-tight text-balance">
            Ô Ăn Quan Trạng Tí
          </h1>
        </div>

        <div className="w-full flex flex-col gap-3.5">
          <button
            type="button"
            onClick={onPlayBot}
            className="flex items-center gap-4 w-full px-5 py-4 rounded-2xl bg-gradient-to-r from-[#C83E2B]/95 to-[#9E2415]/95 hover:from-[#D84834] hover:to-[#B52B19] text-[#FFF9EC] border-3 border-[#F2C94C] shadow-[0_10px_28px_rgba(0,0,0,0.5)] backdrop-blur-xs transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-left"
          >
            <div className="w-12 h-12 rounded-xl bg-[#FFF4D6]/15 border border-[#F2C94C]/70 flex items-center justify-center shrink-0">
              <Bot className="w-7 h-7 text-[#FFE28A]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-xl font-extrabold tracking-tight">
                Chơi Với BOT
              </div>
              <div className="text-xs sm:text-sm text-[#FFE6B8]">
                Đấu trí cùng 50 bạn nhỏ Việt xưa ngẫu nhiên mỗi ván
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onPlayPvp}
            className="flex items-center gap-4 w-full px-5 py-4 rounded-2xl bg-gradient-to-r from-[#1E3A5F]/95 to-[#132640]/95 hover:from-[#274B7A] hover:to-[#193356] text-[#FFF9EC] border-3 border-[#D99B26] shadow-[0_10px_28px_rgba(0,0,0,0.5)] backdrop-blur-xs transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-left"
          >
            <div className="w-12 h-12 rounded-xl bg-[#FFF4D6]/15 border border-[#F2C94C]/70 flex items-center justify-center shrink-0">
              <Users className="w-7 h-7 text-[#FFE28A]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-xl font-extrabold tracking-tight">
                Chơi Đấu Nhau
              </div>
              <div className="text-xs sm:text-sm text-[#DCE7F5]">
                Đặt tên và chọn nhân vật 2 người chơi đối kháng
              </div>
            </div>
          </button>
        </div>
      </main>

      {/* Rules Modal */}
      {showRules && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowRules(false)}
        >
          <div
            className="relative w-full max-w-xl max-h-[84vh] overflow-y-auto rounded-2xl bg-[#FFF8E8] border-4 border-[#5C3718] p-5 sm:p-6 shadow-2xl text-[#331D0E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#D8BE94]">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#B93829]">
                Luật Chơi Ô Ăn Quan Truyền Thống
              </h2>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="p-2 rounded-lg hover:bg-[#EFE0BE] text-[#4A2511] cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed">
              <p>
                <strong>1. Bàn &amp; Quân:</strong> Gồm 10 ô dân (mỗi ô 5 hạt đậu thường = 1 điểm/hạt) và 2 ô quan hai đầu (mỗi ô 1 hạt đậu lớn = 5 điểm). Đầu ván hai bên Oẳn Tù Tì chọn người đi trước.
              </p>
              <p>
                <strong>2. Bốc &amp; Rải:</strong> Chọn 1 ô dân có quân bên phía mình, chọn hướng rải Trái hoặc Phải, rồi rải lần lượt từng quân vào các ô kế tiếp (qua cả ô dân và ô quan).
              </p>
              <p>
                <strong>3. Đi tiếp hay Dừng:</strong> Nếu ô tiếp theo sau quân cuối là ô dân có quân thì bốc tiếp rải cùng hướng; nếu gặp ô quan thì dừng lượt.
              </p>
              <p>
                <strong>4. Ăn quân &amp; Ăn liên hoàn:</strong> Nếu ô tiếp theo sau quân cuối là ô dân trống và ô ngay sau nữa có quân, bạn được ăn toàn bộ quân ở ô đó. Nếu sau ô vừa ăn lại là 1 ô trống rồi đến ô có quân thì ăn liên hoàn tiếp cho tới khi gặp 2 ô trống liên tiếp.
              </p>
              <p>
                <strong>5. Vay dân &amp; Kết thúc:</strong> Khi tới lượt mà cả 5 ô dân phía bạn đều trống, bạn lấy 5 quân của mình (hoặc vay từ đối thủ nếu thiếu) rải mỗi ô 1 quân để đi tiếp. Ván đấu kết thúc khi cả 2 ô quan đều hết quân; quân dân còn lại trên hàng nào thuộc về bên đó.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
