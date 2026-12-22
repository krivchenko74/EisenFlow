import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Task } from '../../../app/providers/theme/entities/task/model';

export type FocusTimer = {
  taskId: string | null;
  title: string;
  phase: 'work' | 'break';
  remainingSeconds: number;
  elapsedSeconds: number;
  running: boolean;
  endsAt: number | null;
  workMinutes: number;
  breakMinutes: number;
};

type PendingSession = {
  taskId: string;
  durationMinutes: number;
  nonce: string;
} | null;

export type TimerState = {
  timer: FocusTimer | null;
  pendingSession: PendingSession;
  workMinutes: number;
  breakMinutes: number;
  setWorkMinutes: (minutes: number) => void;
  setBreakMinutes: (minutes: number) => void;
  start: (task: Task, work?: number, rest?: number) => void;
  pauseOrResume: () => void;
  reset: () => void;
  stop: () => void;
  tick: () => void;
  clearPendingSession: (nonce: string) => void;
};

function getActualElapsedSeconds(timer: FocusTimer): number {
  if (!timer.running) return timer.elapsedSeconds;

  const remaining = Math.max(0, Math.ceil(((timer.endsAt ?? Date.now()) - Date.now()) / 1000));
  return timer.elapsedSeconds + timer.remainingSeconds - remaining;
}

function createPendingSession(timer: FocusTimer | null): PendingSession {
  if (timer?.phase !== 'work' || !timer.taskId) return null;

  const elapsed = getActualElapsedSeconds(timer);
  if (elapsed <= 0) return null;

  return {
    taskId: timer.taskId,
    durationMinutes: Math.ceil(elapsed / 60),
    nonce: crypto.randomUUID(),
  };
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set) => ({
      timer: null,
      pendingSession: null,

      workMinutes: 25,
      breakMinutes: 5,

      setWorkMinutes: (workMinutes) => set({ workMinutes }),
      setBreakMinutes: (breakMinutes) => set({ breakMinutes }),

      start: (task, work, rest) =>
        set((state) => {
          const resolvedWork = work ?? state.workMinutes;
          const resolvedRest = rest ?? state.breakMinutes;

          return {
            pendingSession: createPendingSession(state.timer) ?? state.pendingSession,
            timer: {
              taskId: task.id,
              title: task.title,
              phase: 'work',
              remainingSeconds: resolvedWork * 60,
              elapsedSeconds: 0,
              running: true,
              endsAt: Date.now() + resolvedWork * 60_000,
              workMinutes: resolvedWork,
              breakMinutes: resolvedRest,
            },
          };
        }),

      pauseOrResume: () =>
        set((state) => {
          if (!state.timer) return state;

          if (!state.timer.running) {
            return {
              timer: {
                ...state.timer,
                running: true,
                endsAt: Date.now() + state.timer.remainingSeconds * 1000,
              },
            };
          }

          const remaining = Math.max(
            0,
            Math.ceil(((state.timer.endsAt ?? Date.now()) - Date.now()) / 1000),
          );

          return {
            timer: {
              ...state.timer,
              running: false,
              endsAt: null,
              remainingSeconds: remaining,
              elapsedSeconds: state.timer.elapsedSeconds + state.timer.remainingSeconds - remaining,
            },
          };
        }),

      reset: () =>
        set((state) =>
          state.timer
            ? {
                timer: {
                  ...state.timer,
                  remainingSeconds:
                    (state.timer.phase === 'work'
                      ? state.timer.workMinutes
                      : state.timer.breakMinutes) * 60,
                  elapsedSeconds: 0,
                  running: false,
                  endsAt: null,
                },
              }
            : state,
        ),

      stop: () =>
        set((state) => ({
          pendingSession: createPendingSession(state.timer) ?? state.pendingSession,
          timer: null,
        })),

      tick: () =>
        set((state) => {
          const timer = state.timer;
          if (!timer?.running) return state;

          const remaining = Math.max(
            0,
            Math.ceil(((timer.endsAt ?? Date.now()) - Date.now()) / 1000),
          );
          if (remaining > 0) return state;

          if (timer.phase === 'work' && timer.taskId) {
            return {
              timer: {
                ...timer,
                phase: 'break',
                taskId: null,
                title: 'Перерыв',
                remainingSeconds: timer.breakMinutes * 60,
                elapsedSeconds: 0,
                endsAt: Date.now() + timer.breakMinutes * 60_000,
              },
              pendingSession: {
                taskId: timer.taskId,
                durationMinutes: timer.workMinutes,
                nonce: crypto.randomUUID(),
              },
            };
          }

          return { timer: null };
        }),

      clearPendingSession: (nonce) =>
        set((state) => (state.pendingSession?.nonce === nonce ? { pendingSession: null } : state)),
    }),
    {
      name: 'eisenflow-pomodoro',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        timer: state.timer,
        pendingSession: state.pendingSession,
        workMinutes: state.workMinutes,
        breakMinutes: state.breakMinutes,
      }),
    },
  ),
);
