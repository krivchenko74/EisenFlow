import styled from 'styled-components';
import { Pause, Play, RotateCcw, Square, Timer } from 'lucide-react';
import type { FocusTimer } from './model/timerStore';
import { Button } from '../../shared/ui/primitives';

const IslandGroup = styled.div<{ $visible: boolean }>`
  --island-width: min(220px, max(150px, calc(100vw - 120px)));
  position: fixed;
  z-index: 40;
  left: calc(50% - var(--island-width) / 2);
  bottom: max(12px, env(safe-area-inset-bottom));
  width: var(--island-width);
  height: 100px;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: ${({ $visible }) => ($visible ? 'translateY(0)' : 'translateY(calc(100% + 24px))')};
  pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
  transition:
    transform 320ms cubic-bezier(0.2, 0.75, 0.25, 1),
    opacity 220ms ease;
`;

const Island = styled.div`
  position: absolute;
  left: 0;
  bottom: 0;
  width: var(--island-width);
  height: 58px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 999px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 8px 30px #00000020;
  outline: none;
`;

const Progress = styled.svg`
  position: absolute;
  inset: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  overflow: visible;
  pointer-events: none;
  path {
    fill: none;
    stroke: ${({ theme }) => theme.colors.primary};
    stroke-width: 2;
    stroke-linecap: round;
    transition: stroke-dashoffset 500ms linear;
  }
`;

const Readout = styled.div`
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 9px;
  font-variant-numeric: tabular-nums;
  font-size: 17px;
  font-weight: 650;
  svg {
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Controls = styled.div`
  position: absolute;
  left: 50%;
  bottom: 66px;
  display: flex;
  align-items: center;
  gap: 4px;
  width: 96px;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 6px);
  transition:
    opacity 140ms ease,
    transform 140ms ease;
  ${IslandGroup}:hover &, ${IslandGroup}:focus-within & {
    opacity: 1;
    pointer-events: auto;
    transform: translate(-50%, 0);
  }
  @media (hover: none) {
    opacity: 1;
    pointer-events: auto;
    transform: translate(-50%, 0);
  }
`;

const Control = styled(Button)`
  width: 28px;
  height: 28px;
  min-width: 28px;
  padding: 0;
  display: grid;
  place-items: center;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 50%;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 2px 8px #00000014;
  &:hover {
    background: ${({ theme }) => theme.colors.surfaceMuted};
  }
`;

export function PomodoroTimerWidget({
  timer,
  now,
  onPause,
  onReset,
  onStop,
}: {
  timer: FocusTimer | null;
  now: number;
  onPause: () => void;
  onReset: () => void;
  onStop: () => void;
}) {
  const active = timer !== null;
  const secondsLeft =
    timer?.running && timer.endsAt
      ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000))
      : (timer?.remainingSeconds ?? 0);
  const totalSeconds = timer
    ? (timer.phase === 'work' ? timer.workMinutes : timer.breakMinutes) * 60
    : 1;
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds));
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <IslandGroup $visible={active} aria-hidden={!active}>
      <Island tabIndex={0} aria-label={`Таймер ${minutes}:${seconds}`}>
        <Progress viewBox='0 0 220 58' preserveAspectRatio='none' aria-hidden='true'>
          <path
            d='M 110 57 H 30 A 28 28 0 0 1 2 29 V 29 A 28 28 0 0 1 30 1 H 190 A 28 28 0 0 1 218 29 V 29 A 28 28 0 0 1 190 57 H 110'
            pathLength='100'
            strokeDasharray='100'
            strokeDashoffset={100 * progress}
          />
        </Progress>

        <Readout>
          <Timer size={18} />

          <span>
            {minutes}:{seconds}
          </span>
        </Readout>
      </Island>

      <Controls>
        <Control aria-label={timer?.running ? 'Пауза' : 'Продолжить'} onClick={onPause}>
          {timer?.running ? <Pause size={13} /> : <Play size={13} />}
        </Control>

        <Control aria-label='Сбросить таймер' onClick={onReset}>
          <RotateCcw size={13} />
        </Control>

        <Control aria-label='Завершить фокус-сессию' onClick={onStop}>
          <Square size={12} />
        </Control>
      </Controls>
    </IslandGroup>
  );
}
