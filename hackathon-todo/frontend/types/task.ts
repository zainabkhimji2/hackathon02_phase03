// frontend/types/task.ts

export interface Task {
  id: string; // UUID from backend
  user_id: string;
  title: string;
  description?: string;
  is_completed: boolean; // Backend uses is_completed
  created_at: string; // ISO date string
  updated_at: string; // ISO date string
  priority?: 'low' | 'medium' | 'high';
  due_date?: string; // ISO date string
  tags?: string; // Backend returns tags as string
}

export interface TaskInput {
  title: string;
  description?: string;
  is_completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  due_date?: string;
  tags?: string; // comma-separated string for backend
}