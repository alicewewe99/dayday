import React, { useState } from 'react';
import { computeTotalAttendance } from '../utils/summaryBuilder';
import type { AttendanceState } from '../types/attendance';

interface StorybookHeroProps {
  state: AttendanceState;
}

export const StorybookHero: React.FC<StorybookHeroProps> = ({ state }) => {
  const [bannerError, setBannerError] = useState(false);
  const total = computeTotalAttendance(state);
  const halfNum = parseInt(state.half, 10) || 0;
  const fullNum = parseInt(state.full, 10) || 0;
  const basePlusRest = (parseInt(state.base, 10) || 0) + (parseInt(state.rest, 10) || 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
      <div className="wobbly-card wash-gingerbread p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Illustrated Storybook Banner */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="wobbly-frame overflow-hidden bg-[#F2E9D8] relative flex-1 min-h-[170px] lg:h-full">
              {!bannerError ? (
                <img
                  src="/src/assets/images/candy_house_banner_1797132277487.jpg"
                  alt="小怪獸們在聖誕節糖果屋清點糖果與記錄出席名冊的插畫"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EFE0C6]">
                  <span className="font-storybook text-lg font-bold text-[#2D241E]">
                    小怪獸聖誕糖果屋
                  </span>
                  <span className="text-xs text-[#66584D] mt-1">
                    手繪墨線水彩帳本
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Editorial Title + Live Daily Ledger Figures */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#66584D]">
                <span>小怪獸們的聖誕糖果屋冒險</span>
                <span aria-hidden="true">·</span>
                <span>網頁版點名帳本</span>
                <span aria-hidden="true">·</span>
                <span>自動儲存每日紀錄</span>
              </div>
              <h1
                className="font-storybook text-2xl sm:text-3xl font-bold text-[#2D241E] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                老日出席統計帳本
              </h1>
              <p className="text-sm text-[#66584D] leading-relaxed max-w-2xl">
                輸入今日人數與各類異動名單，右側即時繪製 LINE 與 Threads 報告卡片，支援一鍵複製文字、高畫質截圖儲存與 JSON 備份。
              </p>
            </div>

            {/* Clean 4-column un-nested stat strip with tabular numerals */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t-2 border-dashed border-[#2D241E]/20">
              <div className="px-2 py-1">
                <div className="text-xs text-[#66584D]">今日總人數</div>
                <div className="font-numeral text-2xl sm:text-3xl font-bold text-[#B84A42] mt-0.5">
                  {total}
                </div>
              </div>
              <div className="px-2 py-1">
                <div className="text-xs text-[#66584D]">整天出席</div>
                <div className="font-numeral text-2xl sm:text-3xl font-bold text-[#486E53] mt-0.5">
                  {fullNum}
                </div>
              </div>
              <div className="px-2 py-1">
                <div className="text-xs text-[#66584D]">半天出席</div>
                <div className="font-numeral text-2xl sm:text-3xl font-bold text-[#B67432] mt-0.5">
                  {halfNum}
                </div>
              </div>
              <div className="px-2 py-1">
                <div className="text-xs text-[#66584D]">據點與休息</div>
                <div className="font-numeral text-2xl sm:text-3xl font-bold text-[#4F637D] mt-0.5">
                  {basePlusRest}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
