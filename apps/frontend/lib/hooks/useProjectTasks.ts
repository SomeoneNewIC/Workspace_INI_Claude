import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Task } from './useTasks';

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: ['projects', projectId, 'tasks'],
    queryFn: async () => {
      const response = await api.get(`/projects/${projectId}/tasks`);
      return response.data as Task[];
    },
    enabled: !!projectId,
  });
}

export function useProjectStats(projectId: string) {
  return useQuery({
    queryKey: ['projects', projectId, 'stats'],
    queryFn: async () => {
      const response = await api.get(`/projects/${projectId}/stats`);
      return response.data as {
        totalTasks: number;
        completedTasks: number;
        pendingTasks: number;
        completionPercentage: number;
      };
    },
    enabled: !!projectId,
  });
}
