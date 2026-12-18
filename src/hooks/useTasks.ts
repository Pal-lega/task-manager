import { useCallback, useState } from 'react';
import { DashboardStats, Task, TaskFilters, TaskInput } from '../types/index.ts';
import { taskService } from '../services/api.ts';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async (filters?: Partial<TaskFilters>) => {
    setLoadingTasks(true);
    setError(null);
    try {
      const res = await taskService.getTasks(filters);
      setTasks(res.tasks);
      return res.tasks;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load tasks.';
      setError(message);
      throw err;
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    setError(null);
    try {
      const res = await taskService.getDashboardStats();
      setStats(res.stats);
      return res.stats;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load dashboard stats.';
      setError(message);
      throw err;
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const createTask = useCallback(async (payload: TaskInput) => {
    const res = await taskService.createTask(payload);
    setTasks((prev) => [res.task, ...prev]);
    return res.task;
  }, []);

  const updateTask = useCallback(async (id: string, payload: Partial<TaskInput>) => {
    const res = await taskService.updateTask(id, payload);
    setTasks((prev) => prev.map((t) => (t.id === id ? res.task : t)));
    return res.task;
  }, []);

  const toggleTask = useCallback(async (id: string) => {
    const res = await taskService.toggleTask(id);
    setTasks((prev) => prev.map((t) => (t.id === id ? res.task : t)));
    return res.task;
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    await taskService.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    tasks,
    stats,
    loadingTasks,
    loadingStats,
    error,
    setError,
    fetchTasks,
    fetchStats,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
  };
}
