import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTask, updateTask, deleteTask, listTasks } from '../../shared/api/database';
import type { NewTask } from './model';

export const taskQueryKey = ['tasks'] as const;

export function useTasks() {
  return useQuery({ queryKey: taskQueryKey, queryFn: listTasks });
}

export function useCreateTask() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (task: NewTask) =>
      createTask({
        ...task,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        completed: false,
        completedAt: null,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: taskQueryKey }),
  });
}

export function useUpdateTask() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateTask,
    onSuccess: () => client.invalidateQueries({ queryKey: taskQueryKey }),
  });
}

export function useDeleteTask() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => client.invalidateQueries({ queryKey: taskQueryKey }),
  });
}
