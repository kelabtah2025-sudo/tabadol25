export interface Group {
  id: number;
  name: string;
  word: string;
  color: string;
  textColor: string;
  glowColor: string;
  isSubmitted: boolean;
  participantsCount: number;
  interactionScore: number;
  code: string;
  desc: string;
  mission: string;
  answer: string;
  answer2?: string;
  hasEntered?: boolean;
}

export interface Scenario {
  id: number;
  groupNum: number;
  title: string;
  cardImage?: string;
  videoUrl?: string;
  docUrl?: string;
  word: string;
  description: string;
  mission: string;
  code: string;
  cohort: string;
  teacherName?: string;
  galleryImages?: string[];
  notes?: string;
  comments?: string[];
  impact?: string;
  collaboration?: string;
}

export interface Experience {
  id: number;
  title: string;
  cohort: string;
  date: string;
  description: string;
  author: string;
  role: string;
  imageUrl?: string;
  videoUrl?: string;
  docUrl?: string;
  impact?: string;
  collaboration?: string;
}

export interface ActivityState {
  groups: { [key: number]: Group };
  scenarios: Scenario[];
  experiences: Experience[];
  isAnalyzed: boolean;
  analysisFailed: boolean;
  isMerged: boolean;
  currentStepIndex: number; // 0: Idle, 1: SYSTEM ANALYSIS, 2: CONNECTING VALUES, 3: GENERATING IMPACT, 4: CORE ACTIVATED
  mergeProgress: number;
  totalParticipants: number;
  overallEngagement: number;
  interactionLevel: string;
  isReset: boolean;
  timerStartTimestamp?: number;
  timerDuration?: number;
  exchanges?: { fromId: number; toId: number }[];
  groupScenarioMap?: { [key: number]: number };
}

export type UserRole = 'group1' | 'group2' | 'group3' | 'group4' | 'group5' | 'group6' | 'trainer' | 'main';
