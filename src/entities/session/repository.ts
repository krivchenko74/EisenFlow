import { database } from '../../shared/api/database';
import type { Session } from './model';

export async function createSession(session: Session): Promise<Session> {
  await (await database).put('sessions', session);
  return session;
}

export async function listSessions(): Promise<Session[]> {
  return (await database).getAll('sessions');
}
