import { openDB } from 'idb';
import type { Task } from '../../app/providers/theme/entities/task/model';

export const database = openDB('eisenhower-pomodoro-db', 1, {
  upgrade(db) {
    const tasks = db.createObjectStore('tasks', { keyPath: 'id' });
    tasks.createIndex('quadrant', 'quadrant');
    tasks.createIndex('completed', 'completed');
    tasks.createIndex('tags', 'tags', { multiEntry: true });
    db.createObjectStore('sessions', { keyPath: 'id' }).createIndex('taskId', 'taskId');
  },
});

export async function listTasks(): Promise<Task[]> {
  return (await database).getAll('tasks');
}

export async function createTask(task: Task): Promise<Task> {
  await (await database).put('tasks', task);
  return task;
}

export async function updateTask(task: Task): Promise<Task> {
  await (await database).put('tasks', task);
  return task;
}

export async function deleteTask(id: string): Promise<void> {
  await (await database).delete('tasks', id);
}
