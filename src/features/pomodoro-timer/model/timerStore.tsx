import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { Task } from '../../../entities/task/model';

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

type TimerData = {
  timer: FocusTimer | null;
  pendingSession: PendingSession;
  workMinutes: number;
  breakMinutes: number;
};

type TimerAction =
  | { type: 'setWorkMinutes'; minutes: number }
  | { type: 'setBreakMinutes'; minutes: number }
  | { type: 'start'; task: Task; work?: number; rest?: number; now: number; nonce: string }
  | { type: 'pauseOrResume'; now: number }
  | { type: 'reset' }
  | { type: 'stop'; now: number; nonce: string }
  | { type: 'tick'; now: number; nonce: string }
  | { type: 'clearPendingSession'; nonce: string };

type TimerActions = {
  setWorkMinutes: (minutes: number) => void;
  setBreakMinutes: (minutes: number) => void;
  start: (task: Task, work?: number, rest?: number) => void;
  pauseOrResume: () => void;
  reset: () => void;
  stop: () => void;
  tick: () => void;
  clearPendingSession: (nonce: string) => void;
};

export type TimerState = TimerData & TimerActions;

const STORAGE_KEY = 'eisenflow-pomodoro';
const INITIAL_STATE: TimerData = {
  timer: null,
  pendingSession: null,
  workMinutes: 25,
  breakMinutes: 5,
};

function getActualElapsedSeconds(timer: FocusTimer, now: number): number {
  if (!timer.running) return timer.elapsedSeconds;

  const remaining = Math.max(0, Math.ceil(((timer.endsAt ?? now) - now) / 1000));
  return timer.elapsedSeconds + timer.remainingSeconds - remaining;
}

function createPendingSession(
  timer: FocusTimer | null,
  now: number,
  nonce: string,
): PendingSession {
  if (timer?.phase !== 'work' || !timer.taskId) return null;

  const elapsed = getActualElapsedSeconds(timer, now);
  if (elapsed <= 0) return null;

  return {
    taskId: timer.taskId,
    durationMinutes: Math.ceil(elapsed / 60),
    nonce,
  };
}

function timerReducer(state: TimerData, action: TimerAction): TimerData {
  switch (action.type) {
    case 'setWorkMinutes':
      return { ...state, workMinutes: action.minutes };
    case 'setBreakMinutes':
      return { ...state, breakMinutes: action.minutes };
    case 'start': {
      const resolvedWork = action.work ?? state.workMinutes;
      const resolvedRest = action.rest ?? state.breakMinutes;

      return {
        pendingSession:
          createPendingSession(state.timer, action.now, action.nonce) ?? state.pendingSession,

        timer: {
          taskId: action.task.id,
          title: action.task.title,
          phase: 'work',
          remainingSeconds: resolvedWork * 60,
          elapsedSeconds: 0,
          running: true,
          endsAt: action.now + resolvedWork * 60_000,
          workMinutes: resolvedWork,
          breakMinutes: resolvedRest,
        },

        workMinutes: state.workMinutes,
        breakMinutes: state.breakMinutes,
      };
    }
    case 'pauseOrResume': {
      if (!state.timer) return state;
      if (!state.timer.running) {
        return {
          ...state,
          timer: {
            ...state.timer,
            running: true,
            endsAt: action.now + state.timer.remainingSeconds * 1000,
          },
        };
      }

      const remaining = Math.max(
        0,
        Math.ceil(((state.timer.endsAt ?? action.now) - action.now) / 1000),
      );

      return {
        ...state,
        timer: {
          ...state.timer,
          running: false,
          endsAt: null,
          remainingSeconds: remaining,
          elapsedSeconds: state.timer.elapsedSeconds + state.timer.remainingSeconds - remaining,
        },
      };
    }
    case 'reset':
      return state.timer
        ? {
            ...state,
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
        : state;
    case 'stop':
      return {
        ...state,
        pendingSession:
          createPendingSession(state.timer, action.now, action.nonce) ?? state.pendingSession,
        timer: null,
      };
    case 'tick': {
      const timer = state.timer;
      if (!timer?.running) return state;

      const remaining = Math.max(0, Math.ceil(((timer.endsAt ?? action.now) - action.now) / 1000));
      if (remaining > 0) return state;

      if (timer.phase === 'work' && timer.taskId) {
        return {
          ...state,
          timer: {
            ...timer,
            phase: 'break',
            taskId: null,
            title: 'Перерыв',
            remainingSeconds: timer.breakMinutes * 60,
            elapsedSeconds: 0,
            endsAt: action.now + timer.breakMinutes * 60_000,
          },
          pendingSession: {
            taskId: timer.taskId,
            durationMinutes: timer.workMinutes,
            nonce: action.nonce,
          },
        };
      }

      return { ...state, timer: null };
    }
    case 'clearPendingSession':
      return state.pendingSession?.nonce === action.nonce
        ? { ...state, pendingSession: null }
        : state;
  }
}

function loadInitialState(): TimerData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...INITIAL_STATE, ...JSON.parse(saved) } : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
}

const TimerContext = createContext<TimerState | null>(null);

export function TimerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(timerReducer, undefined, loadInitialState);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        timer: state.timer,
        pendingSession: state.pendingSession,
        workMinutes: state.workMinutes,
        breakMinutes: state.breakMinutes,
      }),
    );
  }, [state]);

  const value = useMemo<TimerState>(
    () => ({
      ...state,
      setWorkMinutes: (minutes) => dispatch({ type: 'setWorkMinutes', minutes }),
      setBreakMinutes: (minutes) => dispatch({ type: 'setBreakMinutes', minutes }),
      start: (task, work, rest) =>
        dispatch({ type: 'start', task, work, rest, now: Date.now(), nonce: crypto.randomUUID() }),
      pauseOrResume: () => dispatch({ type: 'pauseOrResume', now: Date.now() }),
      reset: () => dispatch({ type: 'reset' }),
      stop: () => dispatch({ type: 'stop', now: Date.now(), nonce: crypto.randomUUID() }),
      tick: () => dispatch({ type: 'tick', now: Date.now(), nonce: crypto.randomUUID() }),
      clearPendingSession: (nonce) => dispatch({ type: 'clearPendingSession', nonce }),
    }),
    [state],
  );

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimerStore<T>(selector: (state: TimerState) => T): T {
  const state = useContext(TimerContext);

  if (!state) throw new Error('useTimerStore must be used within TimerProvider');

  return selector(state);
}
