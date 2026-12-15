import React, { useState } from 'react';
import { Calculator, Calendar, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { AttendanceState } from '../types/attendance';
import { isRecordEmpty } from '../hooks/useAttendanceStore';
import { computeTotalAttendance } from '../utils/summaryBuilder';
import { NumericKeypad, type NumericFieldKey } from './NumericKeypad';

interface AttendanceFormProps {
  state: AttendanceState;
  savedDates: string[];
  onChangeState: React.Dispatch<React.SetStateAction<AttendanceState>>;
  onSwitchDate: (date: string) => void;
  onUpdateDateOnly: (date: string) => void;
  onDeleteHistoryDate: (date: string) => void;
  onDeleteAllHistory: () => void;
  hasSavedRecord: (date: string) => boolean;
  onResetDay: () => void;
  onNotify: (message: string) => void;
}

const LEAVE_REASONS = ['請假', '門診', '無人接送', '固定休息', 'custom'] as const;

export const AttendanceForm: React.FC<AttendanceFormProps> = ({
  state,
  savedDates,
  onChangeState,
  onSwitchDate,
  onUpdateDateOnly,
  onDeleteHistoryDate,
  onDeleteAllHistory,
  hasSavedRecord,
  onResetDay,
  onNotify,
}) => {
  // Controlled inputs for incremental lists
  const [trialName, setTrialName] = useState('');
  const [trialStatus, setTrialStatus] = useState('');

  const [leaveName, setLeaveName] = useState('');
  const [leaveReasonType, setLeaveReasonType] = useState<string>('請假');
  const [leaveReasonCustom, setLeaveReasonCustom] = useState('');

  const [inName, setInName] = useState('');

  const [outName, setOutName] = useState('');
  const [outReason, setOutReason] = useState('');

  const [noteName, setNoteName] = useState('');
  const [noteDesc, setNoteDesc] = useState('');

  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteAllHistory, setConfirmDeleteAllHistory] = useState(false);
  const [pendingDeleteDate, setPendingDeleteDate] = useState<string | null>(null);
  const [dateSwitchPrompt, setDateSwitchPrompt] = useState<string | null>(null);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [activeNumericField, setActiveNumericField] = useState<NumericFieldKey>('bed');

  const total = computeTotalAttendance(state);

  const handleNumberChange = (field: NumericFieldKey, value: string) => {
    const digitsOnly = value.replace(/[^0-9]/g, '').slice(0, 4);
    onChangeState((prev) => ({
      ...prev,
      [field]: digitsOnly,
    }));
  };

  const addTrial = () => {
    const name = trialName.trim();
    if (!name) {
      onNotify('請先輸入試行名單姓名');
      return;
    }
    onChangeState((prev) => ({
      ...prev,
      trialList: [...prev.trialList, { name, status: trialStatus.trim() }],
    }));
    setTrialName('');
    setTrialStatus('');
  };

  const addLeave = () => {
    const name = leaveName.trim();
    if (!name) {
      onNotify('請先輸入請假名單姓名');
      return;
    }
    const reason =
      leaveReasonType === 'custom' ? leaveReasonCustom.trim() || '請假' : leaveReasonType;
    onChangeState((prev) => ({
      ...prev,
      leaveList: [...prev.leaveList, { name, reason }],
    }));
    setLeaveName('');
    setLeaveReasonCustom('');
  };

  const addIn = () => {
    const name = inName.trim();
    if (!name) {
      onNotify('請先輸入入院名單姓名');
      return;
    }
    onChangeState((prev) => ({
      ...prev,
      inList: [...prev.inList, name],
    }));
    setInName('');
  };

  const addOut = () => {
    const name = outName.trim();
    if (!name) {
      onNotify('請先輸入出院名單姓名');
      return;
    }
    onChangeState((prev) => ({
      ...prev,
      outList: [...prev.outList, { name, reason: outReason.trim() }],
    }));
    setOutName('');
    setOutReason('');
  };

  const addNote = () => {
    const name = noteName.trim();
    if (!name) {
      onNotify('請先輸入備註姓名或項目');
      return;
    }
    onChangeState((prev) => ({
      ...prev,
      noteList: [...prev.noteList, { name, desc: noteDesc.trim() }],
    }));
    setNoteName('');
    setNoteDesc('');
  };

  const removeItem = (
    listKey: 'trialList' | 'leaveList' | 'inList' | 'outList' | 'noteList',
    index: number
  ) => {
    onChangeState((prev) => ({
      ...prev,
      [listKey]: prev[listKey].filter((_, idx) => idx !== index),
    }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Date & Headcount Card */}
      <section id="stats-section" className="wobbly-card wash-gingerbread p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[#2D241E]/20 pb-3">
          <div>
            <h2 className="font-storybook text-lg font-bold text-[#2D241E]">
              01. 糖果屋人數與日期設定
            </h2>
            <p className="text-xs text-[#66584D] mt-0.5">
              切換日期將自動讀取或建立當日紀錄
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setKeypadOpen((prev) => !prev)}
              aria-expanded={keypadOpen}
              className={`wobbly-btn flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold min-h-[40px] ${
                keypadOpen
                  ? 'bg-[#2D241E] text-[#FFFDF8]'
                  : 'bg-[#FFFDF8] text-[#2D241E]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>數字鍵盤</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="wobbly-btn flex items-center gap-1.5 bg-[#FFFDF8] px-3 py-1.5 text-xs font-bold text-[#66584D] hover:text-[#B84A42] min-h-[40px]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>清空今日</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDay();
                    setConfirmReset(false);
                    onNotify('已清空當日填寫內容');
                  }}
                  className="wobbly-btn bg-[#B84A42] px-3 py-1.5 text-xs font-bold text-white min-h-[40px]"
                >
                  確認清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="wobbly-btn bg-[#FFFDF8] px-3 py-1.5 text-xs font-bold text-[#2D241E] min-h-[40px]"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Saved Date Switcher & History Management */}
        {savedDates.length > 0 && (
          <div className="space-y-2 p-3 bg-[#FFFDF8]/70 border border-[#2D241E]/25 rounded-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#66584D] font-bold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>歷史紀錄（點擊日期可繼續編輯，點 × 可刪除）：</span>
              </span>

              {!confirmDeleteAllHistory ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteAllHistory(true);
                    setPendingDeleteDate(null);
                  }}
                  className="text-xs font-bold text-[#B84A42] hover:underline underline-offset-4 cursor-pointer"
                >
                  刪除全部歷史
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-[#B84A42] font-bold">確定清空所有歷史？</span>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAllHistory();
                      setConfirmDeleteAllHistory(false);
                      setPendingDeleteDate(null);
                      setDateSwitchPrompt(null);
                      onNotify('已刪除所有歷史紀錄');
                    }}
                    className="px-2 py-0.5 rounded bg-[#B84A42] text-white font-bold text-xs cursor-pointer"
                  >
                    確認刪除
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAllHistory(false)}
                    className="px-2 py-0.5 rounded bg-[#F2E9D8] text-[#2D241E] font-bold text-xs cursor-pointer"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {savedDates.map((d) => {
                const isActive = d === state.date;
                const isPendingDelete = pendingDeleteDate === d;
                return (
                  <div
                    key={d}
                    className={`inline-flex items-center rounded-lg border text-xs font-numeral transition-colors ${
                      isActive
                        ? 'bg-[#2D241E] text-[#FFFDF8] border-[#2D241E] font-bold'
                        : 'bg-[#FFFDF8] text-[#2D241E] border-[#2D241E]/35 hover:border-[#2D241E]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchDate(d);
                        setDateSwitchPrompt(null);
                        setPendingDeleteDate(null);
                      }}
                      className="px-2.5 py-1.5 cursor-pointer"
                    >
                      {d}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteAllHistory(false);
                        setPendingDeleteDate(isPendingDelete ? null : d);
                      }}
                      aria-label={`刪除 ${d} 的歷史資料`}
                      title={`刪除 ${d} 的歷史資料`}
                      className={`pr-2 pl-1 py-1.5 cursor-pointer transition-colors ${
                        isActive
                          ? 'text-[#F4E4CE] hover:text-[#F2D8D5]'
                          : 'text-[#8C7B6E] hover:text-[#B84A42]'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {pendingDeleteDate && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed border-[#2D241E]/20 text-xs">
                <span className="font-bold text-[#B84A42]">
                  確定要刪除「{pendingDeleteDate}」這筆歷史紀錄嗎？
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const deleted = pendingDeleteDate;
                      onDeleteHistoryDate(deleted);
                      setPendingDeleteDate(null);
                      if (dateSwitchPrompt === deleted) setDateSwitchPrompt(null);
                      onNotify(`已刪除 ${deleted} 歷史紀錄`);
                    }}
                    className="wobbly-btn bg-[#B84A42] text-white px-3 py-1 text-xs font-bold"
                  >
                    確認刪除
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteDate(null)}
                    className="wobbly-btn bg-[#FFFDF8] text-[#2D241E] px-3 py-1 text-xs font-bold"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {dateSwitchPrompt && dateSwitchPrompt === state.date && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#DDE4EC]/75 border border-[#2D241E] rounded-xl text-xs">
            <span className="text-[#2D241E] font-medium">
              「{dateSwitchPrompt}」已有已存歷史紀錄，目前保留您的編輯內容。
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSwitchDate(dateSwitchPrompt);
                  setDateSwitchPrompt(null);
                  onNotify(`已載入 ${dateSwitchPrompt} 紀錄`);
                }}
                className="underline font-bold text-[#4F637D] cursor-pointer"
              >
                改為載入該日紀錄
              </button>
              <button
                type="button"
                onClick={() => setDateSwitchPrompt(null)}
                className="text-[#66584D] hover:text-[#2D241E] cursor-pointer"
              >
                關閉提示
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="input-date" className="block text-xs font-bold text-[#2D241E] mb-1.5">
              📅 選擇日期
            </label>
            <input
              id="input-date"
              type="date"
              value={state.date}
              onChange={(e) => {
                const nextDate = e.target.value;
                if (!nextDate) return;
                if (isRecordEmpty(state) && hasSavedRecord(nextDate)) {
                  onSwitchDate(nextDate);
                  setDateSwitchPrompt(null);
                  return;
                }
                onUpdateDateOnly(nextDate);
                if (hasSavedRecord(nextDate)) {
                  setDateSwitchPrompt(nextDate);
                } else {
                  setDateSwitchPrompt(null);
                }
              }}
              className="wobbly-input w-full px-3 py-2 text-sm font-numeral text-[#2D241E] min-h-[44px]"
            />
          </div>

          <div>
            <label htmlFor="num-bed" className="block text-xs font-bold text-[#2D241E] mb-1.5">
              🛏️ 佔床數
            </label>
            <input
              id="num-bed"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={state.bed}
              onFocus={() => setActiveNumericField('bed')}
              onChange={(e) => handleNumberChange('bed', e.target.value)}
              className={`wobbly-input w-full px-3 py-2 text-sm font-numeral text-[#2D241E] min-h-[44px] ${
                keypadOpen && activeNumericField === 'bed' ? 'ring-2 ring-[#B84A42]' : ''
              }`}
            />
          </div>

          <div>
            <label htmlFor="num-half" className="block text-xs font-bold text-[#2D241E] mb-1.5">
              ⏳ 半天出席
            </label>
            <input
              id="num-half"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={state.half}
              onFocus={() => setActiveNumericField('half')}
              onChange={(e) => handleNumberChange('half', e.target.value)}
              className={`wobbly-input w-full px-3 py-2 text-sm font-numeral text-[#2D241E] min-h-[44px] ${
                keypadOpen && activeNumericField === 'half' ? 'ring-2 ring-[#B84A42]' : ''
              }`}
            />
          </div>

          <div>
            <label htmlFor="num-full" className="block text-xs font-bold text-[#2D241E] mb-1.5">
              ☀️ 整天出席
            </label>
            <input
              id="num-full"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={state.full}
              onFocus={() => setActiveNumericField('full')}
              onChange={(e) => handleNumberChange('full', e.target.value)}
              className={`wobbly-input w-full px-3 py-2 text-sm font-numeral text-[#2D241E] min-h-[44px] ${
                keypadOpen && activeNumericField === 'full' ? 'ring-2 ring-[#B84A42]' : ''
              }`}
            />
          </div>

          <div>
            <label htmlFor="num-base" className="block text-xs font-bold text-[#2D241E] mb-1.5">
              🏠 據點人數
            </label>
            <input
              id="num-base"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={state.base}
              onFocus={() => setActiveNumericField('base')}
              onChange={(e) => handleNumberChange('base', e.target.value)}
              className={`wobbly-input w-full px-3 py-2 text-sm font-numeral text-[#2D241E] min-h-[44px] ${
                keypadOpen && activeNumericField === 'base' ? 'ring-2 ring-[#B84A42]' : ''
              }`}
            />
          </div>

          <div>
            <label htmlFor="num-rest" className="block text-xs font-bold text-[#2D241E] mb-1.5">
              💤 休息人數
            </label>
            <input
              id="num-rest"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              value={state.rest}
              onFocus={() => setActiveNumericField('rest')}
              onChange={(e) => handleNumberChange('rest', e.target.value)}
              className={`wobbly-input w-full px-3 py-2 text-sm font-numeral text-[#2D241E] min-h-[44px] ${
                keypadOpen && activeNumericField === 'rest' ? 'ring-2 ring-[#B84A42]' : ''
              }`}
            />
          </div>
        </div>

        {keypadOpen && (
          <NumericKeypad
            activeField={activeNumericField}
            values={{
              bed: state.bed,
              half: state.half,
              full: state.full,
              base: state.base,
              rest: state.rest,
            }}
            onSelectField={setActiveNumericField}
            onChangeValue={handleNumberChange}
            onClose={() => setKeypadOpen(false)}
          />
        )}

        <div className="flex items-center justify-between px-4 py-3 bg-[#F4E4CE]/70 border-2 border-[#2D241E] rounded-xl">
          <span className="text-sm font-bold text-[#2D241E]">
            👑 總人數（半天 + 整天 + 據點 + 休息）
          </span>
          <span className="font-numeral text-2xl font-bold text-[#B84A42]">{total}</span>
        </div>
      </section>

      {/* 2. Half-day & Trial Lists */}
      <section id="lists-section" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Half-day List */}
        <div className="wobbly-card-alt wash-cranberry p-5 flex flex-col gap-3">
          <div>
            <h3 className="font-storybook text-base font-bold text-[#2D241E]">
              02. 半天名單
            </h3>
            <p className="text-xs text-[#66584D]">可直接多行輸入姓名或時段備註</p>
          </div>
          <textarea
            rows={5}
            aria-label="半天名單"
            placeholder="例如：&#10;王小明 (上午半天)&#10;陳阿姨 (下午半天)"
            value={state.halfList}
            onChange={(e) => onChangeState((prev) => ({ ...prev, halfList: e.target.value }))}
            className="wobbly-input w-full p-3 text-sm text-[#2D241E] leading-relaxed flex-1 resize-y"
          />
        </div>

        {/* Trial List */}
        <div className="wobbly-card wash-pine p-5 flex flex-col gap-3">
          <div>
            <h3 className="font-storybook text-base font-bold text-[#2D241E]">
              03. 試行名單
            </h3>
            <p className="text-xs text-[#66584D]">逐項新增長輩姓名與試行狀況</p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              aria-label="試行姓名"
              placeholder="姓名"
              value={trialName}
              onChange={(e) => setTrialName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTrial()}
              className="wobbly-input w-2/5 px-2.5 py-2 text-sm min-h-[44px]"
            />
            <input
              type="text"
              aria-label="試行狀況"
              placeholder="試行狀況"
              value={trialStatus}
              onChange={(e) => setTrialStatus(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTrial()}
              className="wobbly-input flex-1 px-2.5 py-2 text-sm min-h-[44px]"
            />
            <button
              type="button"
              onClick={addTrial}
              aria-label="新增試行項目"
              className="wobbly-btn bg-[#486E53] text-white px-3 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {state.trialList.length === 0 ? (
              <li className="text-xs text-[#8C7B6E] py-3 text-center border border-dashed border-[#2D241E]/25 rounded-lg">
                尚未新增試行名單
              </li>
            ) : (
              state.trialList.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-2 bg-[#FFFDF8] border border-[#2D241E] rounded-lg px-3 py-2 text-sm"
                >
                  <span className="truncate">
                    <span className="font-numeral text-[#66584D] mr-1.5">{idx + 1}.</span>
                    <strong className="text-[#2D241E]">{item.name}</strong>
                    {item.status && <span className="text-[#66584D]"> — {item.status}</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem('trialList', idx)}
                    aria-label={`刪除 ${item.name}`}
                    className="text-[#B84A42] hover:bg-[#F2D8D5] p-1.5 rounded-md shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {/* 3. Leave List & Hospital In/Out */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Leave List */}
        <div className="wobbly-card wash-gingerbread p-5 flex flex-col gap-3">
          <div>
            <h3 className="font-storybook text-base font-bold text-[#2D241E]">
              04. 請假名單
            </h3>
            <p className="text-xs text-[#66584D]">選擇常見原因或手動輸入</p>
          </div>
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="請假姓名"
                placeholder="姓名"
                value={leaveName}
                onChange={(e) => setLeaveName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addLeave()}
                className="wobbly-input w-2/5 px-2.5 py-2 text-sm min-h-[44px]"
              />
              <select
                aria-label="請假原因"
                value={leaveReasonType}
                onChange={(e) => setLeaveReasonType(e.target.value)}
                className="wobbly-input flex-1 px-2.5 py-2 text-sm min-h-[44px] bg-white"
              >
                {LEAVE_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason === 'custom' ? '手動輸入...' : reason}
                  </option>
                ))}
              </select>
            </div>
            {leaveReasonType === 'custom' && (
              <input
                type="text"
                aria-label="自訂請假原因"
                placeholder="請輸入自訂請假原因"
                value={leaveReasonCustom}
                onChange={(e) => setLeaveReasonCustom(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addLeave()}
                className="wobbly-input w-full px-3 py-2 text-sm min-h-[44px]"
              />
            )}
            <button
              type="button"
              onClick={addLeave}
              className="wobbly-btn w-full bg-[#B67432] text-white py-2 px-4 text-sm font-bold min-h-[44px] flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>新增請假項目</span>
            </button>
          </div>
          <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {state.leaveList.length === 0 ? (
              <li className="text-xs text-[#8C7B6E] py-3 text-center border border-dashed border-[#2D241E]/25 rounded-lg">
                今日無人請假
              </li>
            ) : (
              state.leaveList.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-2 bg-[#FFFDF8] border border-[#2D241E] rounded-lg px-3 py-2 text-sm"
                >
                  <span className="truncate">
                    <span className="font-numeral text-[#66584D] mr-1.5">{idx + 1}.</span>
                    <strong className="text-[#2D241E]">{item.name}</strong>
                    <span className="text-[#66584D]"> ({item.reason})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem('leaveList', idx)}
                    aria-label={`刪除 ${item.name}`}
                    className="text-[#B84A42] hover:bg-[#F2D8D5] p-1.5 rounded-md shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Hospital In & Out */}
        <div className="wobbly-card-alt wash-frost p-5 flex flex-col gap-4">
          <div>
            <h3 className="font-storybook text-base font-bold text-[#2D241E]">
              05. 入院 / 出院名單
            </h3>
            <p className="text-xs text-[#66584D]">記錄當日入院或出院動態</p>
          </div>

          {/* 入院 */}
          <div className="space-y-2">
            <label htmlFor="in-name" className="block text-xs font-bold text-[#486E53]">
              🟢 入院名單
            </label>
            <div className="flex gap-2">
              <input
                id="in-name"
                type="text"
                placeholder="輸入姓名"
                value={inName}
                onChange={(e) => setInName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addIn()}
                className="wobbly-input flex-1 px-2.5 py-2 text-sm min-h-[44px]"
              />
              <button
                type="button"
                onClick={addIn}
                aria-label="新增入院名單"
                className="wobbly-btn bg-[#486E53] text-white px-3 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {state.inList.length > 0 && (
              <ul className="space-y-1 max-h-28 overflow-y-auto pr-1">
                {state.inList.map((name, idx) => (
                  <li
                    key={`${name}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-[#FFFDF8] border border-[#2D241E] rounded-lg px-3 py-1.5 text-sm"
                  >
                    <span className="truncate">
                      <span className="font-numeral text-[#66584D] mr-1.5">{idx + 1}.</span>
                      <strong>{name}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem('inList', idx)}
                      aria-label={`刪除 ${name}`}
                      className="text-[#B84A42] hover:bg-[#F2D8D5] p-1 rounded-md shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 出院 */}
          <div className="space-y-2 pt-2 border-t border-dashed border-[#2D241E]/20">
            <label htmlFor="out-name" className="block text-xs font-bold text-[#B84A42]">
              🔴 出院名單（姓名＋原因）
            </label>
            <div className="flex gap-2">
              <input
                id="out-name"
                type="text"
                placeholder="姓名"
                value={outName}
                onChange={(e) => setOutName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addOut()}
                className="wobbly-input w-2/5 px-2.5 py-2 text-sm min-h-[44px]"
              />
              <input
                type="text"
                aria-label="出院原因"
                placeholder="出院原因"
                value={outReason}
                onChange={(e) => setOutReason(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addOut()}
                className="wobbly-input flex-1 px-2.5 py-2 text-sm min-h-[44px]"
              />
              <button
                type="button"
                onClick={addOut}
                aria-label="新增出院名單"
                className="wobbly-btn bg-[#B84A42] text-white px-3 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {state.outList.length > 0 && (
              <ul className="space-y-1 max-h-28 overflow-y-auto pr-1">
                {state.outList.map((item, idx) => (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-[#FFFDF8] border border-[#2D241E] rounded-lg px-3 py-1.5 text-sm"
                  >
                    <span className="truncate">
                      <span className="font-numeral text-[#66584D] mr-1.5">{idx + 1}.</span>
                      <strong>{item.name}</strong>
                      {item.reason && <span className="text-[#66584D]"> — {item.reason}</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem('outList', idx)}
                      aria-label={`刪除 ${item.name}`}
                      className="text-[#B84A42] hover:bg-[#F2D8D5] p-1 rounded-md shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 4. Notes Card */}
      <section className="wobbly-card wash-pine p-5 space-y-3">
        <div>
          <h3 className="font-storybook text-base font-bold text-[#2D241E]">
            06. 備註事項
          </h3>
          <p className="text-xs text-[#66584D]">糖果屋小提醒或特別交代事項</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            aria-label="備註姓名"
            placeholder="姓名 / 項目"
            value={noteName}
            onChange={(e) => setNoteName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNote()}
            className="wobbly-input sm:w-1/3 px-3 py-2 text-sm min-h-[44px]"
          />
          <input
            type="text"
            aria-label="備註內容"
            placeholder="備註事項內容"
            value={noteDesc}
            onChange={(e) => setNoteDesc(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNote()}
            className="wobbly-input flex-1 px-3 py-2 text-sm min-h-[44px]"
          />
          <button
            type="button"
            onClick={addNote}
            className="wobbly-btn bg-[#2D241E] text-[#FFFDF8] px-4 py-2 text-sm font-bold min-h-[44px] flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>新增備註</span>
          </button>
        </div>
        <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {state.noteList.length === 0 ? (
            <li className="text-xs text-[#8C7B6E] py-3 text-center border border-dashed border-[#2D241E]/25 rounded-lg">
              尚無備註事項
            </li>
          ) : (
            state.noteList.map((item, idx) => (
              <li
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between gap-2 bg-[#FFFDF8] border border-[#2D241E] rounded-lg px-3 py-2 text-sm"
              >
                <span className="truncate">
                  <span className="font-numeral text-[#66584D] mr-1.5">{idx + 1}.</span>
                  <strong>{item.name}</strong>
                  {item.desc && <span className="text-[#66584D]">：{item.desc}</span>}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem('noteList', idx)}
                  aria-label={`刪除 ${item.name}`}
                  className="text-[#B84A42] hover:bg-[#F2D8D5] p-1.5 rounded-md shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
};
