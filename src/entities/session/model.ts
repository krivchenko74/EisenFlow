export type Session = {
  id: string;
  taskId: string | null;
  durationMinutes: number;
  completedAt: number;
};

export type NewSession = Omit<Session, 'id' | 'completedAt'>;
