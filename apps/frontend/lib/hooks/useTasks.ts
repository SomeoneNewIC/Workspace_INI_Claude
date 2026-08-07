import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate?: Date;
  completedAt?: Date;
  tags: string[];
  projectId?: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export function useTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const response = await api.get('/tasks');
      return response.data as Task[];
    },
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['tasks', id],
    queryFn: async () => {
      const response = await api.get(`/tasks/${id}`);
      return response.data as Task;
    },
    enabled: !!id,
  });
}

export function useSearchTasks(query: any) {
  return useQuery({
    queryKey: ['tasks', 'search', query],
    queryFn: async () => {
      const response = await api.get('/tasks/search/advanced', { params: query });
      return response.data;
    },
    enabled: !!query,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description?: string;
      priority?: string;
      status?: string;
      dueDate?: string;
      tags?: string[];
      projectId?: string;
    }) => {
      const response = await api.post('/tasks', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useUpdateTask(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title?: string;
      description?: string;
      priority?: string;
      status?: string;
      dueDate?: string;
      tags?: string[];
      projectId?: string;
    }) => {
      const response = await api.patch(`/tasks/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    },
  });
}

export function useCompleteTask(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await api.patch(`/tasks/${id}/complete`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
