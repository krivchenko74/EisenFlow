import { QueryProvider } from './app/providers/QueryProvider';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

export function App() {
  return (
    <QueryProvider>
      <ReactQueryDevtools initialIsOpen={false} />
      <main>Eisenhower + Pomodoro App</main>
    </QueryProvider>
  );
}
