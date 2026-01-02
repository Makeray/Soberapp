
export enum ViewMode {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  STATS = 'STATS'
}

export enum LogStatus {
  SOBER = 'SOBER',
  DRANK = 'DRANK',
  UNLOGGED = 'UNLOGGED'
}

export interface DayLog {
  date: string; // ISO string YYYY-MM-DD
  status: LogStatus;
  notes?: string;
}

export interface AppState {
  logs: Record<string, DayLog>;
  viewMode: ViewMode;
  currentDate: Date;
}
