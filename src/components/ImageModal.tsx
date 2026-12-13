import React from 'react';
import { Download, X } from 'lucide-react';

interface ImageModalProps {
  imageUrl: string | null;
  date: string;
  onClose: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, date, onClose }) => {
  if (!imageUrl) return null;

  const triggerDownload = () => {
    const link = document.createElement('a');
    link.download = `old_day_attendance_${date}.png`;
    link.href = imageUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2D241E]/85 backdrop-blur-xs flex flex-col items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-modal-title"
    >
      <div className="text-center text-[#FFFDF8] mb-4 space-y-1">
        <h3 id="image-modal-title" className="font-storybook text-base font-bold">
          出席統計圖卡已繪製完成
        </h3>
        <p className="text-xs text-[#F4E4CE]">
          手機請直接「長按」圖片儲存 · 電腦可「按右鍵另存圖片」或點擊下方下載按鈕
        </p>
      </div>

      <div className="wobbly-card max-w-md w-full max-h-[64vh] overflow-y-auto p-2 bg-[#FFFDF8]">
        <img
          src={imageUrl}
          alt="老日出席統計截圖"
          referrerPolicy="no-referrer"
          className="w-full h-auto block rounded-xl touch-allow-save"
        />
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={triggerDownload}
          className="wobbly-btn flex items-center gap-2 bg-[#486E53] text-[#FFFDF8] px-5 py-2.5 text-sm font-bold min-h-[44px]"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>直接下載 PNG</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="wobbly-btn flex items-center gap-1.5 bg-[#FFFDF8] text-[#2D241E] px-4 py-2.5 text-sm font-bold min-h-[44px]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>關閉</span>
        </button>
      </div>
    </div>
  );
};
