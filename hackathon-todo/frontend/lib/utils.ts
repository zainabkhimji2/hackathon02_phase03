import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Task } from "@/types/task";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Searches tasks based on query string
 * Matches title, description, and tags
 */
export function searchTasks(tasks: Task[], query: string): Task[] {
  if (!query.trim()) {
    return tasks;
  }

  const normalizedQuery = query.toLowerCase().trim();

  return tasks.filter(task => {
    // Check title
    if (task.title.toLowerCase().includes(normalizedQuery)) {
      return true;
    }

    // Check description
    if (task.description && task.description.toLowerCase().includes(normalizedQuery)) {
      return true;
    }

    // Check tags
    if (task.tags && Array.isArray(task.tags)) {
      return task.tags.some(tag => tag.toLowerCase().includes(normalizedQuery));
    }

    return false;
  });
}