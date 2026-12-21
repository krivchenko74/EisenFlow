import { useCallback, useEffect, useRef, useState } from 'react';
import { useCreateSession } from '../../entities/session/queries';
import type { Task } from '../../app/providers/theme/entities/task/model';
import { useTimerStore } from './model/timerStore';

export function usePomodoroTimer() {
  const timer = useTimerStore((state) => state.timer);
  const startTimer = useTimerStore((state) => state.start);
  const pauseOrResume = useTimerStore((state) => state.pauseOrResume);
  const reset = useTimerStore((state) => state.reset);
  const stop = useTimerStore((state) => state.stop);
  const tick = useTimerStore((state) => state.tick);
  const pending = useTimerStore((state) => state.pendingSession);
  const clearPending = useTimerStore((state) => state.clearPendingSession);

  const { mutate: createSession } = useCreateSession();
  const processingNonce = useRef<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!timer?.running) return;

    const interval = window.setInterval(() => {
      const timestamp = Date.now();
      setNow(timestamp);

      const current = useTimerStore.getState().timer;
      if (current?.running && current.endsAt !== null && timestamp >= current.endsAt) {
        tick();
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timer?.running, timer?.endsAt, tick]);

  useEffect(() => {
    if (!pending || processingNonce.current === pending.nonce) return;

    processingNonce.current = pending.nonce;
    createSession(
      { taskId: pending.taskId, durationMinutes: pending.durationMinutes },
      {
        onSuccess: () => {
          clearPending(pending.nonce);
          processingNonce.current = null;
        },
        onError: () => {
          processingNonce.current = null;
        },
      },
    );
  }, [pending, createSession, clearPending]);

  const start = useCallback(
    (task: Task, workMinutes: number, breakMinutes: number) => {
      setNow(Date.now());
      startTimer(task, workMinutes, breakMinutes);
    },
    [startTimer],
  );

  const stopIfTaskCompleted = useCallback(
    (taskId: string) => {
      const current = useTimerStore.getState().timer;
      if (current?.phase === 'work' && current.taskId === taskId) {
        stop();
      }
    },
    [stop],
  );

  const handlePauseOrResume = useCallback(() => {
    setNow(Date.now());
    pauseOrResume();
  }, [pauseOrResume]);

  return {
    timer,
    now,
    start,
    pauseOrResume: handlePauseOrResume,
    reset,
    stop,
    stopIfTaskCompleted,
  };
}
