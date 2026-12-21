export type Quadrant = 'do' | 'schedule' | 'delegate' | 'eliminate';

export type Task = {
  id: string;
  title: string;
  quadrant: Quadrant;
  tags: string[];
  dueDate: number | null;
  completed: boolean;
  completedAt: number | null;
  order: number;
  createdAt: number;
};

export type NewTask = Omit<Task, 'id' | 'createdAt' | 'completed' | 'completedAt'>;
