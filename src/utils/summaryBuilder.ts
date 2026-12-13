import type { AttendanceState } from '../types/attendance';

export function getTodayDateString(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
}

export function createEmptyAttendanceState(date?: string): AttendanceState {
  return {
    date: date || getTodayDateString(),
    bed: '',
    half: '',
    full: '',
    base: '',
    rest: '',
    halfList: '',
    trialList: [],
    leaveList: [],
    inList: [],
    outList: [],
    noteList: [],
  };
}

export function computeTotalAttendance(state: AttendanceState): number {
  const halfNum = parseInt(state.half, 10) || 0;
  const fullNum = parseInt(state.full, 10) || 0;
  const baseNum = parseInt(state.base, 10) || 0;
  const restNum = parseInt(state.rest, 10) || 0;
  return halfNum + fullNum + baseNum + restNum;
}

export function buildSummaryText(state: AttendanceState): string {
  const total = computeTotalAttendance(state);

  let txt = `🎄 【老日出席統計報告】 🍬\n`;
  txt += `📅 日期：${state.date}\n`;
  txt += `────────────────\n`;
  txt += `🛏️ 佔床數：${state.bed !== '' ? state.bed : 0}\n`;
  txt += `⏳ 半天出席：${state.half !== '' ? state.half : 0}\n`;
  txt += `☀️ 整天出席：${state.full !== '' ? state.full : 0}\n`;
  txt += `🏠 據點人數：${state.base !== '' ? state.base : 0}\n`;
  txt += `💤 休息：${state.rest !== '' ? state.rest : 0}\n`;
  txt += `👑 總人數：${total}\n`;
  txt += `────────────────\n`;

  if (state.halfList.trim()) {
    txt += `⏳ 半天名單：\n${state.halfList.trim()}\n`;
  }

  if (state.leaveList.length > 0) {
    txt += `📋 請假名單：\n`;
    state.leaveList.forEach((item, idx) => {
      txt += `${idx + 1}. ${item.name}：${item.reason}\n`;
    });
  }

  if (state.trialList.length > 0) {
    txt += `👾 試行名單：\n`;
    state.trialList.forEach((item, idx) => {
      txt += `${idx + 1}. ${item.name}${item.status ? ` (${item.status})` : ''}\n`;
    });
  }

  if (state.inList.length > 0) {
    txt += `🟢 入院名單：\n`;
    state.inList.forEach((name, idx) => {
      txt += `${idx + 1}. ${name}\n`;
    });
  }

  if (state.outList.length > 0) {
    txt += `🔴 出院名單：\n`;
    state.outList.forEach((item, idx) => {
      txt += `${idx + 1}. ${item.name}${item.reason ? ` (${item.reason})` : ''}\n`;
    });
  }

  if (state.noteList.length > 0) {
    txt += `📝 備註事項：\n`;
    state.noteList.forEach((item, idx) => {
      txt += `${idx + 1}. ${item.name}：${item.desc}\n`;
    });
  }

  return txt.trimEnd();
}
