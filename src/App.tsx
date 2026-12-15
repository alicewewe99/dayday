/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { ClipboardList, Download, Eye } from 'lucide-react';
import { AttendanceForm } from './components/AttendanceForm';
import { ImageModal } from './components/ImageModal';
import { PreviewPanel } from './components/PreviewPanel';
import { StorybookHero } from './components/StorybookHero';
import { useAttendanceStore } from './hooks/useAttendanceStore';
import type { MobileTab } from './types/attendance';

export default function App() {
  const {
    state,
    setState,
    switchDate,
    updateDateOnly,
    importState,
    resetCurrentDay,
    deleteHistoryDate,
    deleteAllHistory,
    hasSavedRecord,
    savedDates,
  } = useAttendanceStore();

  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [modalImage, setModalImage] = useState<{ url: string; date: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `old_day_attendance_${state.date || 'data'}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 500);
    showToast(`已匯出 ${state.date} 備份檔案`);
  };

  const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target?.result || '{}'));
        const importedDate = importState(parsed);
        setMobileTab('edit');
        showToast(`已匯入 ${importedDate} 紀錄，可直接繼續編輯！`);
      } catch {
        showToast('檔案格式錯誤，請確認為有效的 JSON 備份檔');
      }
      event.target.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-12">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#F7F1E5]/95 backdrop-blur-sm border-b-2 border-[#2D241E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-storybook text-lg sm:text-xl font-bold tracking-tight text-[#2D241E] whitespace-nowrap shrink-0"
          >
            老日出席統計
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#66584D]">
            <a
              href="#stats-section"
              className="hover:text-[#2D241E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              人數統計
            </a>
            <a
              href="#lists-section"
              className="hover:text-[#2D241E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              名單登記
            </a>
            <a
              href="#preview-section"
              className="hover:text-[#2D241E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              圖文預覽
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportJson}
              className="wobbly-btn flex items-center gap-1.5 bg-[#486E53] px-4 py-2 text-xs font-bold text-[#FFFDF8] whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>匯出備份</span>
            </button>
          </div>
        </div>
      </header>

      <div id="top" />

      {/* Storybook Hero */}
      <StorybookHero state={state} />

      {/* Main Two-Column Workspace */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 mt-4 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Attendance Form */}
          <div
            className={`lg:col-span-7 ${
              mobileTab === 'edit' ? 'block' : 'hidden lg:block'
            }`}
          >
            <AttendanceForm
              state={state}
              savedDates={savedDates}
              onChangeState={setState}
              onSwitchDate={switchDate}
              onUpdateDateOnly={updateDateOnly}
              onDeleteHistoryDate={deleteHistoryDate}
              onDeleteAllHistory={deleteAllHistory}
              hasSavedRecord={hasSavedRecord}
              onResetDay={resetCurrentDay}
              onNotify={showToast}
            />
          </div>

          {/* Right Column: LINE & Threads Preview */}
          <aside
            className={`lg:col-span-5 lg:sticky lg:top-20 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <PreviewPanel
              state={state}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onOpenImageModal={(url, date) => setModalImage({ url, date })}
              onNotify={showToast}
            />
          </aside>
        </div>
      </main>

      {/* Mobile Bottom Thumb-Zone Tab Bar (< 15% mobile height) */}
      <nav
        aria-label="行動版切換分頁"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F7F1E5]/95 backdrop-blur-sm border-t-2 border-[#2D241E] h-14 grid grid-cols-2"
      >
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`flex items-center justify-center gap-2 text-xs font-bold transition-colors ${
            mobileTab === 'edit' ? 'bg-[#F4E4CE] text-[#2D241E]' : 'text-[#66584D]'
          }`}
        >
          <ClipboardList className="w-4 h-4" aria-hidden="true" />
          <span>編輯統計</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex items-center justify-center gap-2 text-xs font-bold border-l-2 border-[#2D241E] transition-colors ${
            mobileTab === 'preview' ? 'bg-[#DCE6DD] text-[#2D241E]' : 'text-[#66584D]'
          }`}
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>圖文預覽與下載</span>
        </button>
      </nav>

      {/* Image Preview & Save Modal */}
      <ImageModal
        imageUrl={modalImage?.url || null}
        date={modalImage?.date || state.date}
        onClose={() => setModalImage(null)}
      />

      {/* Inline Storybook Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 wobbly-card bg-[#2D241E] text-[#FFFDF8] px-4 py-2.5 text-xs font-bold"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
