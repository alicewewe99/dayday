export interface TrialItem {
  name: string;
  status: string;
}

export interface LeaveItem {
  name: string;
  reason: string;
}

export interface OutItem {
  name: string;
  reason: string;
}

export interface NoteItem {
  name: string;
  desc: string;
}

export interface AttendanceState {
  date: string;
  bed: string;
  half: string;
  full: string;
  base: string;
  rest: string;
  halfList: string;
  trialList: TrialItem[];
  leaveList: LeaveItem[];
  inList: string[];
  outList: OutItem[];
  noteList: NoteItem[];
}

export type PreviewMode = 'line' | 'threads';
export type MobileTab = 'edit' | 'preview';
