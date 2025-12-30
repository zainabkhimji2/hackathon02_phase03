// lib/api.ts
// API client for Todo Web Application
import type { UserProfile } from '@/types';
import { Task, TaskInput } from '@/types/task';
import { cacheManager } from './cacheManager';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface ApiOptions {
  token?: string;
}

// Define custom error types for better error handling
export class ApiError extends Error {
  public status: number;
  public data?: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  async request<T>(endpoint: string, options: RequestInit = {}, apiOptions: ApiOptions = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const method = options.method || 'GET';

    // Generate cache key for GET requests
    const cacheKey = method === 'GET' ? `${url}_${JSON.stringify(options.headers || {})}` : null;

    // Try to get from cache if it's a GET request
    if (cacheKey) {
      const cachedData = cacheManager.get<T>(cacheKey);
      if (cachedData) {
        console.log(`Cache hit for ${endpoint}`);
        return cachedData;
      }
    }

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (apiOptions.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${apiOptions.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `HTTP error! status: ${response.status}`,
          response.status,
          errorData
        );
      }

      // For DELETE requests, return early since there's no body to parse
      if (response.status === 204 || options.method === 'DELETE') {
        // Invalidate related cache entries after mutation
        if (endpoint.includes('/tasks')) {
          cacheManager.invalidate('/tasks');
        }
        return undefined as any;
      }

      let data = await response.json();

      // Transform API response to ensure compatibility
      if (endpoint.includes('/tasks') && (method === 'GET' || method === 'POST' || method === 'PUT')) {
        // Transform tags from string to array for task responses
        if (Array.isArray(data)) {
          // Multiple tasks response
          data = data.map(task => ({
            ...task,
            tags: task.tags ? (typeof task.tags === 'string' ? task.tags.split(',').map(tag => tag.trim()) : task.tags) : []
          }));
        } else if (data && typeof data === 'object') {
          // Single task response
          data = {
            ...data,
            tags: data.tags ? (typeof data.tags === 'string' ? data.tags.split(',').map(tag => tag.trim()) : data.tags) : []
          };
        }
      }

      // Cache the response for GET requests
      if (cacheKey) {
        // Determine cache type based on endpoint
        let cacheType: string = 'default';
        if (endpoint.includes('/tasks')) {
          cacheType = 'tasks';
        } else if (endpoint.includes('/user')) {
          cacheType = 'user';
        }

        cacheManager.set(cacheKey, data, cacheType);
      }

      // Invalidate related cache entries after mutations
      if (method !== 'GET') {
        if (endpoint.includes('/tasks')) {
          cacheManager.invalidate('/tasks');
        } else if (endpoint.includes('/user')) {
          cacheManager.invalidate('/user');
        }
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        console.error(`API request failed: ${error.message} (Status: ${error.status})`, error.data);
        throw error;
      } else if (error instanceof TypeError && error.message.includes('fetch')) {
        // Handle network errors
        const networkError = new NetworkError('Network error: Unable to connect to the server. Please check your internet connection.');
        console.error('Network error:', networkError.message);
        throw networkError;
      } else {
        // Handle other errors
        console.error('API request failed:', error);
        throw new NetworkError('An unexpected error occurred. Please try again later.');
      }
    }
  }

  // User profile and personalization endpoints
  async getUserProfile(token: string): Promise<UserProfile> {
    return this.request<UserProfile>('/api/v1/user/profile', {}, { token });
  }

  async updateUserProfile(token: string, profileData: Partial<UserProfile>): Promise<UserProfile> {
    return this.request<UserProfile>('/api/v1/user/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }, { token });
  }

  // Placeholder endpoints for future use - removing textbook-specific endpoints
  // as they're not relevant to the Todo app

  // Task endpoints
  async getTasks(token: string): Promise<Task[]> {
    return this.request<Task[]>('/api/v1/tasks', {}, { token });
  }

  async createTask(taskData: TaskInput, token: string): Promise<Task> {
    return this.request<Task>('/api/v1/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    }, { token });
  }

  async updateTask(taskId: string, taskData: Partial<TaskInput>, token: string): Promise<Task> {
    return this.request<Task>(`/api/v1/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    }, { token });
  }

  async deleteTask(taskId: string, token: string): Promise<void> {
    await this.request<void>(`/api/v1/tasks/${taskId}`, {
      method: 'DELETE',
    }, { token });
  }

  async toggleTaskCompletion(taskId: string, completed: boolean, token: string): Promise<Task> {
    return this.request<Task>(`/api/v1/tasks/${taskId}/complete`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }, { token });
  }

  // Authentication endpoints
  async registerUser(userData: { username: string; email: string; password: string }): Promise<{ access_token: string; token_type: string; user: any }> {
    return this.request<{ access_token: string; token_type: string; user: any }>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async loginUser(credentials: { email: string; password: string }): Promise<{ access_token: string; token_type: string; user: any }> {
    return this.request<{ access_token: string; token_type: string; user: any }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  // Cache management methods
  clearCache() {
    cacheManager.clear();
  }

  invalidateCache(pattern: string) {
    cacheManager.invalidate(pattern);
  }

  getCacheStats() {
    return cacheManager.getStats();
  }

  // Chat endpoints
  async sendChatMessage(
    messageData: { message: string; conversation_id?: string },
    token: string
  ): Promise<{ message: any; conversation_id: string }> {
    // Invalidate chat cache after sending message
    cacheManager.invalidate('/chat');
    cacheManager.invalidate('/conversations');

    return this.request<{ message: any; conversation_id: string }>(
      '/api/v1/chat',
      {
        method: 'POST',
        body: JSON.stringify(messageData),
      },
      { token }
    );
  }

  async getConversations(token: string): Promise<{ conversations: any[]; total: number; limit: number; offset: number }> {
    return this.request<{ conversations: any[]; total: number; limit: number; offset: number }>('/api/v1/conversations', {}, { token });
  }

  async getConversationMessages(conversationId: string, token: string): Promise<{ messages: any[]; conversation_id: string; total: number } | any[]> {
    return this.request<any>(
      `/api/v1/conversations/${conversationId}/messages`,
      {},
      { token }
    );
  }

  async deleteConversation(conversationId: string, token: string): Promise<void> {
    // Invalidate cache after deleting conversation
    cacheManager.invalidate('/conversations');

    await this.request<void>(
      `/api/v1/conversations/${conversationId}`,
      {
        method: 'DELETE',
      },
      { token }
    );
  }
}

export const api = new ApiClient();