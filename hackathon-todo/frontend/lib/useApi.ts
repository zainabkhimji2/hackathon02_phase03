import { useState, useEffect, useCallback } from 'react';
import { api, ApiError, NetworkError } from './api';
import { Task, TaskInput } from '@/types/task';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  success: boolean;
}

export const useApi = () => {
  const [tasksState, setTasksState] = useState<ApiState<Task[]>>({
    data: null,
    loading: false,
    error: null,
    success: false
  });

  const [taskState, setTaskState] = useState<ApiState<Task>>({
    data: null,
    loading: false,
    error: null,
    success: false
  });

  const getTasks = useCallback(async (userId: string, token: string) => {
    setTasksState({ data: null, loading: true, error: null, success: false });

    try {
      const tasks = await api.getTasks(userId, token);
      setTasksState({ data: tasks, loading: false, error: null, success: true });
      return tasks;
    } catch (error) {
      let errorMessage = 'Failed to fetch tasks';

      if (error instanceof ApiError) {
        errorMessage = error.data?.message || `API Error: ${error.status}`;
      } else if (error instanceof NetworkError) {
        errorMessage = error.message;
      }

      setTasksState({ data: null, loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  const createTask = useCallback(async (userId: string, taskData: TaskInput, token: string) => {
    setTaskState({ data: null, loading: true, error: null, success: false });

    try {
      const newTask = await api.createTask(userId, taskData, token);
      setTaskState({ data: newTask, loading: false, error: null, success: true });
      return newTask;
    } catch (error) {
      let errorMessage = 'Failed to create task';

      if (error instanceof ApiError) {
        errorMessage = error.data?.message || `API Error: ${error.status}`;
      } else if (error instanceof NetworkError) {
        errorMessage = error.message;
      }

      setTaskState({ data: null, loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  const updateTask = useCallback(async (userId: string, taskId: number, taskData: Partial<TaskInput>, token: string) => {
    setTaskState({ data: null, loading: true, error: null, success: false });

    try {
      const updatedTask = await api.updateTask(userId, taskId, taskData, token);
      setTaskState({ data: updatedTask, loading: false, error: null, success: true });
      return updatedTask;
    } catch (error) {
      let errorMessage = 'Failed to update task';

      if (error instanceof ApiError) {
        errorMessage = error.data?.message || `API Error: ${error.status}`;
      } else if (error instanceof NetworkError) {
        errorMessage = error.message;
      }

      setTaskState({ data: null, loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  const deleteTask = useCallback(async (userId: string, taskId: number, token: string) => {
    setTaskState({ data: null, loading: true, error: null, success: false });

    try {
      await api.deleteTask(userId, taskId, token);
      setTaskState({ data: null, loading: false, error: null, success: true });
      return true;
    } catch (error) {
      let errorMessage = 'Failed to delete task';

      if (error instanceof ApiError) {
        errorMessage = error.data?.message || `API Error: ${error.status}`;
      } else if (error instanceof NetworkError) {
        errorMessage = error.message;
      }

      setTaskState({ data: null, loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  const toggleTaskCompletion = useCallback(async (userId: string, taskId: number, completed: boolean, token: string) => {
    setTaskState({ data: null, loading: true, error: null, success: false });

    try {
      const updatedTask = await api.toggleTaskCompletion(userId, taskId, completed, token);
      setTaskState({ data: updatedTask, loading: false, error: null, success: true });
      return updatedTask;
    } catch (error) {
      let errorMessage = 'Failed to update task status';

      if (error instanceof ApiError) {
        errorMessage = error.data?.message || `API Error: ${error.status}`;
      } else if (error instanceof NetworkError) {
        errorMessage = error.message;
      }

      setTaskState({ data: null, loading: false, error: errorMessage, success: false });
      throw error;
    }
  }, []);

  // Cache management functions
  const clearCache = useCallback(() => {
    api.clearCache();
  }, []);

  const invalidateTasksCache = useCallback(() => {
    api.invalidateCache('/tasks');
  }, []);

  return {
    tasksState,
    taskState,
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    clearCache,
    invalidateTasksCache,
    resetTaskState: () => setTaskState({ data: null, loading: false, error: null, success: false }),
    resetTasksState: () => setTasksState({ data: null, loading: false, error: null, success: false }),
  };
};