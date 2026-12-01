import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getCurrentDayNumber } from '../dates';

function getTodayLocalDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type ProblemStatus = 'not_started' | 'started' | 'solved' | 'revisit';

export interface ProblemProgress {
  problemId: string;
  status: ProblemStatus;
  solvedAt: string | null;
  startedAt: string | null;
  note: string | null;
  isLate: boolean;
  updatedAt: string;
}

export interface DayCompletion {
  dayNumber: number;
  completedAt: string;
  isLate: boolean;
}

export interface ProgressState {
  problems: Record<string, ProblemProgress>;
  dayCompletions: Record<number, DayCompletion>;
  theoryRead: Record<number, boolean>;
  csTheoryRead: Record<number, boolean>;
  systemDesignRead: Record<number, boolean>;
  mcqAnswers: Record<string, string>;
  sqlSolved: Record<string, boolean>;
  oopsSolved: Record<string, boolean>;
  grandfatheredUpToDay: number;
  curriculumVersion: number;
  startDate: string | null;
  streakFreezeUsed?: Record<number, boolean>;
  
  // Actions
  startProblem: (problemId: string) => void;
  solveProblem: (problemId: string, dayNumber: number) => void;
  unsolveProblem: (problemId: string) => void;
  markRevisit: (problemId: string) => void;
  setNote: (problemId: string, note: string) => void;
  completeDay: (dayNumber: number, isLate?: boolean) => void;
  markTheoryRead: (dayNumber: number) => void;
  markCsTheoryRead: (dayNumber: number) => void;
  markSystemDesignRead: (dayNumber: number) => void;
  saveMcqAnswer: (questionId: string, answer: string) => void;
  solveSql: (questionId: string) => void;
  unsolveSql: (questionId: string) => void;
  solveOops: (questionId: string) => void;
  unsolveOops: (questionId: string) => void;
  setGrandfatheredUpToDay: (day: number) => void;
  setStartDate: (date: string) => void;
  mergeState: (cloudState: Partial<ProgressState>) => void;
  getSolvedCountForDay: (problemIds: string[]) => number;
  isDayComplete: (dayNumber: number) => boolean;
  reset: () => void;
}

const STORAGE_KEY = 'dsa-sheet-progress-v1';

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      problems: {},
      dayCompletions: {},
      theoryRead: {},
      csTheoryRead: {},
      systemDesignRead: {},
      mcqAnswers: {},
      sqlSolved: {},
      oopsSolved: {},
      grandfatheredUpToDay: 0,
      curriculumVersion: 2,
      startDate: null,

      startProblem: (problemId) => {
        const now = new Date().toISOString();
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          problems: {
            ...state.problems,
            [problemId]: {
              ...state.problems[problemId],
              problemId,
              status: state.problems[problemId]?.status === 'solved' ? 'solved' : 'started',
              startedAt: state.problems[problemId]?.startedAt ?? now,
              solvedAt: state.problems[problemId]?.solvedAt ?? null,
              note: state.problems[problemId]?.note ?? null,
              isLate: state.problems[problemId]?.isLate ?? false,
              updatedAt: now,
            },
          },
        }));
      },

      solveProblem: (problemId, dayNumber) => {
        const now = new Date().toISOString();
        const state = get();
        const effectiveStartDate = state.startDate || getTodayLocalDateStr();
        const currentDay = getCurrentDayNumber(effectiveStartDate);
        const isLate = dayNumber < currentDay;
        
        set((s) => ({
          startDate: s.startDate || effectiveStartDate,
          problems: {
            ...s.problems,
            [problemId]: {
              problemId,
              status: 'solved',
              solvedAt: now,
              startedAt: s.problems[problemId]?.startedAt ?? now,
              note: s.problems[problemId]?.note ?? null,
              isLate,
              updatedAt: now,
            },
          },
        }));
      },

      unsolveProblem: (problemId) => {
        const now = new Date().toISOString();
        set((state) => ({
          problems: {
            ...state.problems,
            [problemId]: {
              ...state.problems[problemId],
              problemId,
              status: 'started',
              solvedAt: null,
              isLate: false,
              updatedAt: now,
            },
          },
        }));
      },

      markRevisit: (problemId) => {
        const now = new Date().toISOString();
        set((state) => ({
          problems: {
            ...state.problems,
            [problemId]: {
              ...state.problems[problemId],
              problemId,
              status: 'revisit',
              updatedAt: now,
            },
          },
        }));
      },

      setNote: (problemId, note) => {
        const now = new Date().toISOString();
        set((state) => ({
          problems: {
            ...state.problems,
            [problemId]: {
              ...state.problems[problemId],
              problemId,
              status: state.problems[problemId]?.status ?? 'not_started',
              solvedAt: state.problems[problemId]?.solvedAt ?? null,
              startedAt: state.problems[problemId]?.startedAt ?? null,
              note,
              isLate: state.problems[problemId]?.isLate ?? false,
              updatedAt: now,
            },
          },
        }));
      },

      completeDay: (dayNumber, isLate = false) => {
        const now = new Date().toISOString();
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          dayCompletions: {
            ...state.dayCompletions,
            [dayNumber]: { dayNumber, completedAt: now, isLate },
          },
        }));
      },

      markTheoryRead: (dayNumber) => {
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          theoryRead: { ...state.theoryRead, [dayNumber]: true },
        }));
      },

      markCsTheoryRead: (dayNumber) => {
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          csTheoryRead: { ...state.csTheoryRead, [dayNumber]: true },
        }));
      },

      markSystemDesignRead: (dayNumber) => {
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          systemDesignRead: { ...state.systemDesignRead, [dayNumber]: true },
        }));
      },

      saveMcqAnswer: (questionId, answer) => {
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          mcqAnswers: { ...state.mcqAnswers, [questionId]: answer },
        }));
      },

      solveSql: (questionId) => {
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          sqlSolved: { ...state.sqlSolved, [questionId]: true },
        }));
      },

      unsolveSql: (questionId) => {
        set((state) => {
          const next = { ...state.sqlSolved };
          delete next[questionId];
          return { sqlSolved: next };
        });
      },

      solveOops: (questionId) => {
        set((state) => ({
          startDate: state.startDate || getTodayLocalDateStr(),
          oopsSolved: { ...state.oopsSolved, [questionId]: true },
        }));
      },

      unsolveOops: (questionId) => {
        set((state) => {
          const next = { ...state.oopsSolved };
          delete next[questionId];
          return { oopsSolved: next };
        });
      },

      setGrandfatheredUpToDay: (day) => {
        set({ grandfatheredUpToDay: day });
      },

      setStartDate: (date) => set({ startDate: date }),

      mergeState: (cloudState) => {
        set((current) => {
          const mergedProblems = { ...current.problems };
          if (cloudState.problems) {
            for (const [id, prob] of Object.entries(cloudState.problems)) {
              if (prob.status === 'solved' || !mergedProblems[id]) {
                mergedProblems[id] = prob;
              }
            }
          }
          return {
            ...current,
            problems: mergedProblems,
            dayCompletions: { ...cloudState.dayCompletions, ...current.dayCompletions },
            theoryRead: { ...cloudState.theoryRead, ...current.theoryRead },
            csTheoryRead: { ...cloudState.csTheoryRead, ...current.csTheoryRead },
            systemDesignRead: { ...cloudState.systemDesignRead, ...current.systemDesignRead },
            mcqAnswers: { ...cloudState.mcqAnswers, ...current.mcqAnswers },
            sqlSolved: { ...cloudState.sqlSolved, ...current.sqlSolved },
            oopsSolved: { ...cloudState.oopsSolved, ...current.oopsSolved },
            grandfatheredUpToDay: current.grandfatheredUpToDay || cloudState.grandfatheredUpToDay || 0,
            curriculumVersion: 2,
            startDate: current.startDate || cloudState.startDate || null,
          };
        });
      },

      getSolvedCountForDay: (problemIds) => {
        const problems = get().problems;
        return problemIds.filter((id) => problems[id]?.status === 'solved').length;
      },

      isDayComplete: (dayNumber) => !!get().dayCompletions[dayNumber],

      reset: () =>
        set({
          problems: {},
          dayCompletions: {},
          theoryRead: {},
          csTheoryRead: {},
          systemDesignRead: {},
          mcqAnswers: {},
          sqlSolved: {},
          oopsSolved: {},
          grandfatheredUpToDay: 0,
          curriculumVersion: 2,
          startDate: null,
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (version < 2) {
          let grandfatheredDay = 0;
          if (persistedState?.startDate) {
            grandfatheredDay = getCurrentDayNumber(persistedState.startDate);
          } else if (persistedState?.dayCompletions && Object.keys(persistedState.dayCompletions).length > 0) {
            const maxCompleted = Math.max(...Object.keys(persistedState.dayCompletions).map(Number));
            grandfatheredDay = Math.max(1, maxCompleted);
          } else if (persistedState?.problems && Object.keys(persistedState.problems).length > 0) {
            grandfatheredDay = 1;
          }

          return {
            ...persistedState,
            sqlSolved: persistedState?.sqlSolved || {},
            oopsSolved: persistedState?.oopsSolved || {},
            grandfatheredUpToDay: grandfatheredDay,
            curriculumVersion: 2,
          };
        }
        return persistedState;
      },
    }
  )
);
