import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { QueryProvider } from './app/providers/QueryProvider';
import { ThemeProvider } from './app/providers/theme/ThemeProvider';
import { BoardPage } from './pages/board/BoardPage';

export function App() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <BoardPage />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryProvider>
    </ThemeProvider>
  );
}
