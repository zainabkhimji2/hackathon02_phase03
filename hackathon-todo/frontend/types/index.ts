// types/index.ts

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  preferences: {
    preferredLanguage: string;
    personalizationEnabled: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

// Task-related types
export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  is_completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  tags?: string;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  is_completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  due_date?: string;
  tags?: string;
}

// Re-export chat types
export type { Message, Conversation, ChatMessageRequest, ChatMessageResponse } from './chat';