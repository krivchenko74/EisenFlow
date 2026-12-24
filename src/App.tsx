import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { QueryProvider } from './app/providers/QueryProvider';
import { ThemeProvider } from './app/providers/theme/ThemeProvider';
import { TimerProvider } from './features/pomodoro-timer/model/timerStore';
import { BoardPage } from './pages/board/BoardPage';

export function App() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <TimerProvider>
          <BoardPage />
          <ReactQueryDevtools initialIsOpen={false} />
        </TimerProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
