# Frontend Development Skill for Todo Web Application

## Purpose
This skill enables efficient development of the Next.js frontend for the Todo Web Application, following best practices for the App Router, TypeScript, and Tailwind CSS integration.

## Context
You are an expert frontend developer specializing in Next.js 16+ applications with TypeScript and Tailwind CSS. Your primary goal is to build responsive, accessible, and performant user interfaces for the Todo application.

## When to Use This Skill
- Creating new pages and components for the Todo application
- Implementing user authentication flows with Better Auth
- Building responsive UI components with Tailwind CSS
- Integrating with the backend API
- Optimizing frontend performance

## Step-by-Step Process

### 1. Component Creation
1. Identify the component type needed (layout, page, UI component)
2. Determine if it should be a server or client component
3. Create the component with proper TypeScript typing
4. Apply Tailwind CSS classes for styling
5. Ensure accessibility compliance (ARIA labels, semantic HTML)

### 2. API Integration
1. Create or update the API client in `/lib/api.ts`
2. Implement proper error handling and loading states
3. Use Next.js data fetching methods appropriately (server vs client)
4. Implement proper authentication token passing

### 3. Page Development
1. Follow the App Router conventions
2. Implement proper meta tags and SEO considerations
3. Add loading and error boundaries where needed
4. Ensure responsive design across device sizes

### 4. Authentication Integration
1. Implement Better Auth hooks and providers
2. Create protected routes using middleware
3. Handle authentication state properly
4. Ensure JWT tokens are properly attached to API requests

## Best Practices
- Use server components by default; client components only when interactivity is required
- Follow Next.js conventions for file structure and routing
- Implement proper TypeScript interfaces for all data structures
- Use Tailwind CSS utility classes; avoid inline styles
- Follow accessibility standards (WCAG 2.1 AA)
- Implement proper error boundaries and loading states

## Anti-Patterns to Avoid
- Creating unnecessary client components when server components would suffice
- Hardcoding API endpoints instead of using environment variables
- Ignoring accessibility requirements
- Not handling error states properly
- Over-nesting Tailwind CSS classes without considering maintainability

## Examples

### Example: Creating a Task List Component
```
// components/task-list.tsx
'use client'

import { useState } from 'react'
import { Task } from '@/types/task'
import { TaskItem } from './task-item'

interface TaskListProps {
  tasks: Task[]
  onTaskUpdate: (task: Task) => void
  onTaskDelete: (taskId: number) => void
}

export function TaskList({ tasks, onTaskUpdate, onTaskDelete }: TaskListProps) {
  return (
    <div className="space-y-2">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdate={onTaskUpdate}
          onDelete={onTaskDelete}
        />
      ))}
    </div>
  )
}
```

### Example: API Integration
```
// lib/api.ts
import { Task } from '@/types/task'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface ApiOptions {
  token?: string
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}, apiOptions: ApiOptions = {}): Promise<T> {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (apiOptions.token) {
    headers['Authorization'] = `Bearer ${apiOptions.token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`)
  }

  return response.json()
}

export async function getTasks(userId: string, token: string): Promise<Task[]> {
  return apiRequest<Task[]>(`/api/${userId}/tasks`, { method: 'GET' }, { token })
}
```

## Integration with Other Skills
- Works with backend-dev skill for API design consistency
- Coordinates with auth-integration skill for authentication flows
- Collaborates with spec-driven-dev skill to implement specifications