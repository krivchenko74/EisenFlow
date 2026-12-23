import type { NewTask, Quadrant } from '../../app/providers/theme/entities/task/model';

const PRIORITIES: Record<string, Quadrant> = {
  '1': 'do',
  '2': 'schedule',
  '3': 'delegate',
  '4': 'eliminate',
};

const TAG_REGEX = /#([\p{L}\p{N}_-]+)/gu;
const PRIORITY_REGEX = /!([1-4])\b/g;
const DATE_REGEX = /@(сегодня|завтра|\d{1,2}\.\d{1,2})(?:\s+(\d{1,2}:\d{2}))?/giu;

export type ParsedTask = {
  title: string;
  tags: string[];
  quadrant: Quadrant;
  dueDate: number | null;
};

function parseDueDate(rawDate: string, rawTime?: string): number {
  const now = new Date();
  let day = now.getDate();
  let month = now.getMonth();

  const normalized = rawDate.toLowerCase();
  if (normalized === 'завтра') {
    day += 1;
  } else if (normalized !== 'сегодня') {
    const [d, m] = rawDate.split('.').map(Number);

    if (d !== undefined && m !== undefined) {
      day = d;
      month = m - 1;
    }
  }

  let hours = 23;
  let minutes = 59;

  if (rawTime) {
    const [h, m] = rawTime.split(':').map(Number);
    if (h !== undefined && m !== undefined) {
      hours = h;
      minutes = m;
    }
  }

  return new Date(now.getFullYear(), month, day, hours, minutes).getTime();
}

export function parseTaskInput(input: string): ParsedTask {
  const priorityMatches = [...input.matchAll(PRIORITY_REGEX)];
  const lastPriority = priorityMatches.at(-1)?.[1];
  const quadrant: Quadrant = lastPriority ? PRIORITIES[lastPriority] : 'schedule';

  const tags = [...new Set([...input.matchAll(TAG_REGEX)].map((m) => m[1]))];

  const dateMatch = [...input.matchAll(DATE_REGEX)].at(-1);
  const dueDate = dateMatch ? parseDueDate(dateMatch[1], dateMatch[2]) : null;

  const title = input
    .replace(PRIORITY_REGEX, '')
    .replace(TAG_REGEX, '')
    .replace(DATE_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim();

  return { title, tags, quadrant, dueDate };
}

export function parsedToTask(parsed: ParsedTask, order = 0): NewTask {
  return { ...parsed, order };
}
