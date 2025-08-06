
export enum ActivityType {
  FEEDING = 'FEEDING',
  SLEEP = 'SLEEP',
  DIAPER = 'DIAPER',
}

export enum FeedingType {
  BREAST_MILK = 'Breast Milk',
  FORMULA = 'Formula',
}

export enum DiaperType {
  WET = 'Wet',
  DIRTY = 'Dirty',
  BOTH = 'Both',
}

export interface FeedingActivity {
  id: string;
  type: ActivityType.FEEDING;
  timestamp: string;
  feedingType: FeedingType;
  amount?: number; // in ml
  duration?: number; // in minutes
}

export interface SleepActivity {
  id: string;
  type: ActivityType.SLEEP;
  startTime: string;
  endTime?: string;
}

export interface DiaperActivity {
  id: string;
  type: ActivityType.DIAPER;
  timestamp: string;
  diaperType: DiaperType;
}

export type Activity = FeedingActivity | SleepActivity | DiaperActivity;

export type View = 'log' | 'stats' | 'summary';
