import { useCallback, useEffect, useState } from 'react';
import type { AttendanceState } from '../types/attendance';
import { createEmptyAttendanceState, getTodayDateString } from '../utils/summaryBuilder';

const STORAGE_KEY = 'candy_monster_attendance_records_v1';
const LAST_DATE_KEY = 'candy_monster_attendance_last_date_v1';

type RecordsMap = Record<string, AttendanceState>;

function sanitizeState(raw: Partial<AttendanceState>, fallbackDate: string): AttendanceState {
  return {
    date: raw.date || fallbackDate,
    bed: raw.bed !== undefined ? String(raw.bed) : '',
    half: raw.half !== undefined ? String(raw.half) : '',
    full: raw.full !== undefined ? String(raw.full) : '',
    base: raw.base !== undefined ? String(raw.base) : '',
    rest: raw.rest !== undefined ? String(raw.rest) : '',
    halfList: typeof raw.halfList === 'string' ? raw.halfList : '',
    trialList: Array.isArray(raw.trialList) ? raw.trialList : [],
    leaveList: Array.isArray(raw.leaveList) ? raw.leaveList : [],
    inList: Array.isArray(raw.inList) ? raw.inList : [],
    outList: Array.isArray(raw.outList) ? raw.outList : [],
    noteList: Array.isArray(raw.noteList) ? raw.noteList : [],
  };
}

function loadRecords(): RecordsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function useAttendanceStore() {
  const [records, setRecords] = useState<RecordsMap>(() => loadRecords());
  const [currentDate, setCurrentDate] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_DATE_KEY) || getTodayDateString();
    } catch {
      return getTodayDateString();
    }
  });

  const [state, setState] = useState<AttendanceState>(() => {
    const initialRecords = loadRecords();
    const initialDate = (() => {
      try {
        return localStorage.getItem(LAST_DATE_KEY) || getTodayDateString();
      } catch {
        return getTodayDateString();
      }
    })();
    if (initialRecords[initialDate]) {
      return sanitizeState(initialRecords[initialDate], initialDate);
    }
    return createEmptyAttendanceState(initialDate);
  });

  useEffect(() => {
    try {
      const updated = { ...records, [state.date]: state };
      setRecords(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      localStorage.setItem(LAST_DATE_KEY, state.date);
    } catch {
      // Ignore storage quota errors cleanly
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const switchDate = useCallback(
    (newDate: string) => {
      if (!newDate) return;
      setCurrentDate(newDate);
      const latestRecords = loadRecords();
      if (latestRecords[newDate]) {
        setState(sanitizeState(latestRecords[newDate], newDate));
      } else {
        setState(createEmptyAttendanceState(newDate));
      }
    },
    []
  );

  const importState = useCallback((raw: Partial<AttendanceState>) => {
    const targetDate = raw.date || getTodayDateString();
    const clean = sanitizeState(raw, targetDate);
    setCurrentDate(targetDate);
    setState(clean);
  }, []);

  const resetCurrentDay = useCallback(() => {
    setState(createEmptyAttendanceState(currentDate));
  }, [currentDate]);

  const savedDates = Object.keys(records)
    .filter((d) => {
      const r = records[d];
      return (
        r &&
        (r.bed !== '' ||
          r.half !== '' ||
          r.full !== '' ||
          r.base !== '' ||
          r.rest !== '' ||
          r.halfList.trim() !== '' ||
          r.trialList.length > 0 ||
          r.leaveList.length > 0 ||
          r.inList.length > 0 ||
          r.outList.length > 0 ||
          r.noteList.length > 0)
      );
    })
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 10);

  return {
    state,
    setState,
    switchDate,
    importState,
    resetCurrentDay,
    savedDates,
  };
}
