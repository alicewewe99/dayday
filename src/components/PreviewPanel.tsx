import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Camera, Check, Copy, Download, Upload } from 'lucide-react';
import type { AttendanceState, PreviewMode } from '../types/attendance';
import { buildSummaryText } from '../utils/summaryBuilder';

interface PreviewPanelProps {
  state: AttendanceState;
  onExportJson: () => void;
  onImportJson: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenImageModal: (dataUrl: string, date: string) => void;
  onNotify: (message: string) => void;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  state,
  onExportJson,
  onImportJson,
  onOpenImageModal,
  onNotify,
}) => {
  const [mode, setMode] = useState<PreviewMode>('line');
  const [copied, setCopied] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const lineCardRef = useRef<HTMLDivElement>(null);
  const threadsCardRef = useRef<HTMLDivElement>(null);

  const summaryText = buildSummaryText(state);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      onNotify('已複製出席統計文字！');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('複製失敗，請手動選取文字複製');
    }
  };

  const handleCaptureImage = async () => {
    const targetNode = mode === 'line' ? lineCardRef.current : threadsCardRef.current;
    if (!targetNode || capturing) return;

    setCapturing(true);
    try {
      const dataUrl = await toPng(targetNode, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: mode === 'line' ? '#DCE6DD' : '#FFFDF8',
      });
      onOpenImageModal(dataUrl, state.date);
    } catch {
      onNotify('產生圖片失敗，請再試一次');
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div id="preview-section" className="space-y-5">
      {/* Segmented Switch & Export Actions */}
      <div className="wobbly-card p-4 space-y-3">
        <div className="flex items-center gap-2 bg-[#F2E9D8] p-1.5 rounded-xl border border-[#2D241E]/25">
          <button
            type="button"
            onClick={() => setMode('line')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors min-h-[40px] cursor-pointer whitespace-nowrap ${
              mode === 'line'
                ? 'bg-[#486E53] text-[#FFFDF8] shadow-xs'
                : 'text-[#66584D] hover:text-[#2D241E]'
            }`}
          >
            LINE 聊天預覽
          </button>
          <button
            type="button"
            onClick={() => setMode('threads')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors min-h-[40px] cursor-pointer whitespace-nowrap ${
              mode === 'threads'
                ? 'bg-[#2D241E] text-[#FFFDF8] shadow-xs'
                : 'text-[#66584D] hover:text-[#2D241E]'
            }`}
          >
            Threads 貼文預覽
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopyText}
            className="wobbly-btn flex items-center justify-center gap-1.5 bg-[#FFFDF8] text-[#2D241E] py-2.5 px-3 text-xs font-bold min-h-[44px] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#486E53]" aria-hidden="true" />
                <span>已複製文字</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>複製報告文字</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={capturing}
            onClick={handleCaptureImage}
            className="wobbly-btn flex items-center justify-center gap-1.5 bg-[#B84A42] text-[#FFFDF8] py-2.5 px-3 text-xs font-bold min-h-[44px] whitespace-nowrap disabled:opacity-60"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>{capturing ? '繪製圖卡中...' : '生成分享圖卡'}</span>
          </button>
        </div>
      </div>

      {/* Preview Canvas Container */}
      <div className="wobbly-card-alt p-4 sm:p-5">
        <div className="flex items-center justify-between border-b-2 border-dashed border-[#2D241E]/20 pb-2.5 mb-4">
          <span className="font-storybook text-sm font-bold text-[#2D241E]">
            {mode === 'line' ? 'LINE 小怪獸故事屋聊天室' : 'Threads 小怪獸日報卡片'}
          </span>
          <span className="text-xs font-numeral text-[#66584D]">{state.date}</span>
        </div>

        {mode === 'line' ? (
          <div
            ref={lineCardRef}
            style={{
              backgroundColor: '#DCE6DD',
              backgroundImage:
                'radial-gradient(circle at 18% 18%, rgba(242, 216, 213, 0.65) 0%, transparent 55%), radial-gradient(circle at 86% 84%, rgba(244, 228, 206, 0.7) 0%, transparent 58%)',
              borderColor: '#2D241E',
            }}
            className="p-4 border-2 rounded-2xl"
          >
            <div className="flex items-start gap-2.5">
              {!avatarError ? (
                <img
                  src="/src/assets/images/monster_avatar_badge_1797132278924.jpg"
                  alt="聖誕小怪獸頭像"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  style={{ borderColor: '#2D241E' }}
                  className="w-10 h-10 rounded-full border-2 object-cover shrink-0 bg-[#FFFDF8]"
                />
              ) : (
                <div
                  style={{ borderColor: '#2D241E', backgroundColor: '#F4E4CE' }}
                  className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0"
                >
                  🎄
                </div>
              )}

              <div
                style={{
                  backgroundColor: '#FFFDF8',
                  borderColor: '#2D241E',
                  boxShadow: '3px 3px 0px rgba(45, 36, 30, 0.2)',
                }}
                className="border-2 rounded-2xl rounded-tl-xs p-3.5 max-w-[88%] text-xs space-y-2"
              >
                <div
                  style={{ borderColor: 'rgba(45, 36, 30, 0.2)', color: '#B84A42' }}
                  className="font-bold border-b border-dashed pb-1.5 flex items-center justify-between gap-3"
                >
                  <span>🍬 小怪獸糖果屋出席報告</span>
                  <span style={{ color: '#66584D' }} className="font-numeral text-[10px]">
                    {state.date}
                  </span>
                </div>
                <div
                  style={{ color: '#2D241E' }}
                  className="whitespace-pre-line leading-relaxed font-medium"
                >
                  {summaryText}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={threadsCardRef}
            style={{
              backgroundColor: '#FFFDF8',
              borderColor: '#2D241E',
              boxShadow: '3px 4px 0px rgba(45, 36, 30, 0.16)',
            }}
            className="p-4 border-2 rounded-2xl space-y-3"
          >
            <div
              style={{ borderColor: 'rgba(45, 36, 30, 0.18)' }}
              className="flex items-center gap-3 border-b-2 border-dashed pb-2.5"
            >
              {!avatarError ? (
                <img
                  src="/src/assets/images/monster_avatar_badge_1797132278924.jpg"
                  alt="聖誕小怪獸頭像"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  style={{ borderColor: '#2D241E' }}
                  className="w-10 h-10 rounded-full border-2 object-cover shrink-0"
                />
              ) : (
                <div
                  style={{ borderColor: '#2D241E', backgroundColor: '#2D241E', color: '#FFFDF8' }}
                  className="w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm shrink-0"
                >
                  @
                </div>
              )}
              <div>
                <div style={{ color: '#2D241E' }} className="font-bold text-sm flex items-center gap-1.5">
                  <span>老日出席統計</span>
                  <span style={{ color: '#66584D' }} className="text-xs font-normal">
                    @_dhgd
                  </span>
                </div>
                <div style={{ color: '#66584D' }} className="text-[11px] font-numeral">
                  {state.date} · 糖果屋日報
                </div>
              </div>
            </div>

            <div
              style={{ color: '#2D241E' }}
              className="whitespace-pre-line leading-relaxed text-xs font-medium py-1"
            >
              {summaryText}
            </div>

            <div
              style={{ borderColor: 'rgba(45, 36, 30, 0.18)', color: '#66584D' }}
              className="flex justify-between items-center pt-2.5 border-t border-dashed text-[11px]"
            >
              <span>💬 回覆 24</span>
              <span>🔄 轉發 12</span>
              <span>❤️ 喜歡 108</span>
              <span>↗ 分享</span>
            </div>
          </div>
        )}
      </div>

      {/* Data Backup / Restore Card */}
      <div className="wobbly-card wash-frost p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#66584D]">
          <div className="font-bold text-[#2D241E]">資料備份與還原</div>
          <div>可匯出備份，或匯入後繼續編輯與調整日期</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="wobbly-btn flex items-center gap-1.5 bg-[#FFFDF8] px-3 py-2 text-xs font-bold text-[#2D241E] min-h-[40px] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>匯出 JSON</span>
          </button>

          <label className="wobbly-btn flex items-center gap-1.5 bg-[#4F637D] px-3 py-2 text-xs font-bold text-[#FFFDF8] min-h-[40px] cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>匯入還原</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={onImportJson}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
