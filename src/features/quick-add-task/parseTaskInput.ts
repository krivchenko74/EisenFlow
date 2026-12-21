import type { NewTask, Quadrant } from '../../app/providers/theme/entities/task/model';

const priorities: Record<string, Quadrant> = {
  '1': 'do',
  '2': 'schedule',
  '3': 'delegate',
  '4': 'eliminate',
};

export type ParsedTask = {
  title: string;
  tags: string[];
  quadrant: Quadrant;
  dueDate: number | null;
};

export function parseTaskInput(input: string): ParsedTask {
  let rest = input.trim();
  let quadrant: Quadrant = 'schedule';

  rest = rest
    .replace(/!([1-4])\b/g, (_, n: string) => {
      quadrant = priorities[n];
      return '';
    })
    .replace(/!\?/g, '');

  const tags = [...rest.matchAll(/#([\p{L}\p{N}_-]+)/gu)].map((match) => match[1]);

  rest = rest.replace(/#[\p{L}\p{N}_-]+/gu, ' ');
  let dueDate: number | null = null;

  rest = rest.replace(
    /@(сегодня|завтра|\d{1,2}\.\d{1,2})(?:\s+(\d{1,2}:\d{2}))?/giu,
    (_, raw: string, time?: string) => {
      const now = new Date();

      let day = now.getDate();
      let month = now.getMonth();

      if (raw.toLowerCase() === 'завтра') day += 1;
      else if (!['сегодня', 'завтра'].includes(raw.toLowerCase())) {
        const parts = raw.split('.').map(Number);
        day = parts[0];
        month = parts[1] - 1;
      }

      const [hours, minutes] = time ? time.split(':').map(Number) : [23, 59];
      dueDate = new Date(now.getFullYear(), month, day, hours, minutes).getTime();

      return '';
    },
  );

  return {
    title: rest.replace(/\s+/g, ' ').trim(),
    tags: [...new Set(tags)],
    quadrant,
    dueDate,
  };
}

export function parsedToTask(parsed: ParsedTask, order = 0): NewTask {
  return { ...parsed, order };
}
