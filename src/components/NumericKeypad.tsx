import React from 'react';
import { ArrowRight, Check, Delete, Minus, Plus, X } from 'lucide-react';

export type NumericFieldKey = 'bed' | 'half' | 'full' | 'base' | 'rest';

export const NUMERIC_FIELDS: { key: NumericFieldKey; label: string; emoji: string }[] = [
  { key: 'bed', label: '佔床數', emoji: '🛏️' },
  { key: 'half', label: '半天', emoji: '⏳' },
  { key: 'full', label: '整天', emoji: '☀️' },
  { key: 'base', label: '據點', emoji: '🏠' },
  { key: 'rest', label: '休息', emoji: '💤' },
];

interface NumericKeypadProps {
  activeField: NumericFieldKey;
  values: Record<NumericFieldKey, string>;
  onSelectField: (field: NumericFieldKey) => void;
  onChangeValue: (field: NumericFieldKey, value: string) => void;
  onClose: () => void;
}

export const NumericKeypad: React.FC<NumericKeypadProps> = ({
  activeField,
  values,
  onSelectField,
  onChangeValue,
  onClose,
}) => {
  const currentRaw = values[activeField] ?? '';
  const currentNum = parseInt(currentRaw, 10) || 0;

  const appendDigit = (digit: string) => {
    const next = currentRaw === '' || currentRaw === '0' ? digit : `${currentRaw}${digit}`;
    onChangeValue(activeField, next.slice(0, 4));
  };

  const handleBackspace = () => {
    if (!currentRaw) return;
    onChangeValue(activeField, currentRaw.slice(0, -1));
  };

  const handleClear = () => {
    onChangeValue(activeField, '');
  };

  const handleStep = (delta: number) => {
    const next = Math.max(0, currentNum + delta);
    onChangeValue(activeField, String(next));
  };

  const handleNextField = () => {
    const idx = NUMERIC_FIELDS.findIndex((f) => f.key === activeField);
    const nextIdx = (idx + 1) % NUMERIC_FIELDS.length;
    onSelectField(NUMERIC_FIELDS[nextIdx].key);
  };

  const activeMeta = NUMERIC_FIELDS.find((f) => f.key === activeField) ?? NUMERIC_FIELDS[0];

  return (
    <div
      className="wobbly-frame bg-[#FFFDF8] p-3.5 sm:p-4 space-y-3"
      role="region"
      aria-label="小怪獸數字鍵盤"
    >
      {/* Header + Field Selector Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#2D241E]">
          正在輸入：{activeMeta.emoji} {activeMeta.label}
          <span className="ml-2 font-numeral text-sm text-[#B84A42]">
            {currentRaw === '' ? '0' : currentRaw}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="收合數字鍵盤"
          className="p-1.5 rounded-lg border border-[#2D241E]/30 hover:border-[#2D241E] text-[#66584D] hover:text-[#2D241E]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {NUMERIC_FIELDS.map((field) => {
          const isActive = field.key === activeField;
          const val = values[field.key];
          return (
            <button
              key={field.key}
              type="button"
              onClick={() => onSelectField(field.key)}
              className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer truncate ${
                isActive
                  ? 'bg-[#2D241E] text-[#FFFDF8] border-[#2D241E]'
                  : 'bg-[#F7F1E5] text-[#2D241E] border-[#2D241E]/30 hover:border-[#2D241E]'
              }`}
            >
              <span>{field.label}</span>
              <span className="block font-numeral text-[10px] opacity-80">
                {val === '' ? '0' : val}
              </span>
            </button>
          );
        })}
      </div>

      {/* Keypad Grid */}
      <div className="grid grid-cols-4 gap-2">
        <div className="col-span-3 grid grid-cols-3 gap-2">
          {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendDigit(digit)}
              className="wobbly-btn bg-[#FFFDF8] hover:bg-[#F4E4CE] text-[#2D241E] font-numeral text-lg font-bold min-h-[46px] flex items-center justify-center"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="wobbly-btn bg-[#F2D8D5] text-[#2D241E] text-xs font-bold min-h-[46px] flex items-center justify-center"
          >
            清空
          </button>
          <button
            type="button"
            onClick={() => appendDigit('0')}
            className="wobbly-btn bg-[#FFFDF8] hover:bg-[#F4E4CE] text-[#2D241E] font-numeral text-lg font-bold min-h-[46px] flex items-center justify-center"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="退格刪除"
            className="wobbly-btn bg-[#F2E9D8] text-[#2D241E] min-h-[46px] flex items-center justify-center"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Right Utility Column */}
        <div className="col-span-1 grid grid-rows-4 gap-2">
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="加一"
            className="wobbly-btn bg-[#DCE6DD] text-[#2D241E] text-sm font-bold min-h-[46px] flex items-center justify-center gap-0.5"
          >
            <Plus className="w-4 h-4" />
            <span className="font-numeral">1</span>
          </button>
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="減一"
            className="wobbly-btn bg-[#DDE4EC] text-[#2D241E] text-sm font-bold min-h-[46px] flex items-center justify-center gap-0.5"
          >
            <Minus className="w-4 h-4" />
            <span className="font-numeral">1</span>
          </button>
          <button
            type="button"
            onClick={handleNextField}
            className="wobbly-btn bg-[#F4E4CE] text-[#2D241E] text-xs font-bold min-h-[46px] flex items-center justify-center gap-1"
          >
            <span>下一欄</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="wobbly-btn bg-[#486E53] text-[#FFFDF8] text-xs font-bold min-h-[46px] flex items-center justify-center gap-1"
          >
            <Check className="w-4 h-4" />
            <span>完成</span>
          </button>
        </div>
      </div>
    </div>
  );
};
