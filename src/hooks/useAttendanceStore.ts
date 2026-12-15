import { useCallback, useEffect, useState } from 'react';
import type { AttendanceState } from '../types/attendance';
import { createEmptyAttendanceState, getTodayDateString } from '../utils/summaryBuilder';

const STORAGE_KEY = 'candy_monster_attendance_records_v1';
const LAST_DATE_KEY = 'candy_monster_attendance_last_date_v1';

type RecordsMap = Record<string, AttendanceState>;

function sanitizeStringArray(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
    .filter(Boolean);
}

function sanitizeState(raw: Partial<AttendanceState>, fallbackDate: string): AttendanceState {
  const cleanNum = (val: unknown) =>
    val !== undefined && val !== null ? String(val).replace(/[^0-9]/g, '').slice(0, 4) : '';

  return {
    date: typeof raw.date === 'string' && raw.date ? raw.date : fallbackDate,
    bed: cleanNum(raw.bed),
    half: cleanNum(raw.half),
    full: cleanNum(raw.full),
    base: cleanNum(raw.base),
    rest: cleanNum(raw.rest),
    halfList: typeof raw.halfList === 'string' ? raw.halfList : '',
    trialList: Array.isArray(raw.trialList)
      ? raw.trialList
          .filter((item) => item && typeof item === 'object')
          .map((item) => ({
            name: String((item as { name?: unknown }).name ?? '').trim(),
            status: String((item as { status?: unknown }).status ?? '').trim(),
          }))
          .filter((item) => item.name !== '')
      : [],
    leaveList: Array.isArray(raw.leaveList)
      ? raw.leaveList
          .filter((item) => item && typeof item === 'object')
          .map((item) => ({
            name: String((item as { name?: unknown }).name ?? '').trim(),
            reason: String((item as { reason?: unknown }).reason ?? '').trim(),
          }))
          .filter((item) => item.name !== '')
      : [],
    inList: sanitizeStringArray(raw.inList),
    outList: Array.isArray(raw.outList)
      ? raw.outList
          .filter((item) => item && typeof item === 'object')
          .map((item) => ({
            name: String((item as { name?: unknown }).name ?? '').trim(),
            reason: String((item as { reason?: unknown }).reason ?? '').trim(),
          }))
          .filter((item) => item.name !== '')
      : [],
    noteList: Array.isArray(raw.noteList)
      ? raw.noteList
          .filter((item) => item && typeof item === 'object')
          .map((item) => ({
            name: String((item as { name?: unknown }).name ?? '').trim(),
            desc: String((item as { desc?: unknown }).desc ?? '').trim(),
          }))
          .filter((item) => item.name !== '')
      : [],
  };
}

export function isRecordEmpty(r: AttendanceState): boolean {
  return (
    r.bed === '' &&
    r.half === '' &&
    r.full === '' &&
    r.base === '' &&
    r.rest === '' &&
    r.halfList.trim() === '' &&
    r.trialList.length === 0 &&
    r.leaveList.length === 0 &&
    r.inList.length === 0 &&
    r.outList.length === 0 &&
    r.noteList.length === 0
  );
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
    setRecords((prev) => {
      const next = { ...prev };
      if (isRecordEmpty(state)) {
        delete next[state.date];
      } else {
        next[state.date] = state;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        localStorage.setItem(LAST_DATE_KEY, state.date);
      } catch {
        // Ignore storage quota errors cleanly
      }
      return next;
    });
  }, [state]);

  const switchDate = useCallback(
    (newDate: string) => {
      if (!newDate) return;
      const latestRecords = loadRecords();
      if (latestRecords[newDate]) {
        setState(sanitizeState(latestRecords[newDate], newDate));
      } else {
        setState(createEmptyAttendanceState(newDate));
      }
    },
    []
  );

  const updateDateOnly = useCallback((newDate: string) => {
    if (!newDate) return;
    setState((prev) => ({
      ...prev,
      date: newDate,
    }));
  }, []);

  const importState = useCallback((raw: unknown) => {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Invalid JSON structure');
    }

    const obj = raw as Record<string, unknown>;

    // Support single-day backup object or multi-day map backup
    const looksLikeSingleDay =
      'date' in obj ||
      'bed' in obj ||
      'half' in obj ||
      'full' in obj ||
      'base' in obj ||
      'rest' in obj ||
      'halfList' in obj ||
      'trialList' in obj ||
      'leaveList' in obj ||
      'inList' in obj ||
      'outList' in obj ||
      'noteList' in obj;

    if (looksLikeSingleDay) {
      const fallbackDate = getTodayDateString();
      const clean = sanitizeState(obj as Partial<AttendanceState>, fallbackDate);
      setRecords((prev) => {
        const next = { ...prev, [clean.date]: clean };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
      setState(clean);
      return clean.date;
    }

    // Multi-day records map fallback
    const dateKeys = Object.keys(obj)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && obj[k] && typeof obj[k] === 'object')
      .sort((a, b) => b.localeCompare(a));

    if (dateKeys.length === 0) {
      throw new Error('No valid attendance data found');
    }

    const importedMap: RecordsMap = {};
    dateKeys.forEach((k) => {
      importedMap[k] = sanitizeState(obj[k] as Partial<AttendanceState>, k);
    });

    const latestDate = dateKeys[0];
    setRecords((prev) => {
      const next = { ...prev, ...importedMap };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    setState(importedMap[latestDate]);
    return latestDate;
  }, []);

  const resetCurrentDay = useCallback(() => {
    setState((prev) => createEmptyAttendanceState(prev.date));
  }, []);

  const deleteHistoryDate = useCallback((targetDate: string) => {
    setRecords((prev) => {
      const next = { ...prev };
      delete next[targetDate];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });

    setState((prev) => {
      if (prev.date === targetDate) {
        return createEmptyAttendanceState(targetDate);
      }
      return prev;
    });
  }, []);

  const deleteAllHistory = useCallback(() => {
    const today = getTodayDateString();
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(LAST_DATE_KEY, today);
    } catch {
      // Ignore storage error
    }
    setRecords({});
    setState(createEmptyAttendanceState(today));
  }, []);

  const savedDates = Object.keys(records)
    .filter((d) => records[d] && !isRecordEmpty(records[d]))
    .sort((a, b) => b.localeCompare(a));

  const hasSavedRecord = useCallback(
    (targetDate: string) => Boolean(records[targetDate] && !isRecordEmpty(records[targetDate])),
    [records]
  );

  return {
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
  };
}
