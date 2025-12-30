import { useState, useMemo } from 'react';
import { Task } from '@/types/task';

export type TaskStatus = 'all' | 'active' | 'completed';
export type TaskPriority = 'all' | 'low' | 'medium' | 'high';
export type SortOption = 'newest' | 'oldest' | 'priority' | 'due_date' | 'title';

interface UseTaskFilterSortProps {
  initialTasks: Task[];
  initialStatus?: TaskStatus;
  initialPriority?: TaskPriority;
  initialTags?: string[];
  initialSort?: SortOption;
}

export const useTaskFilterSort = ({
  initialTasks = [],
  initialStatus = 'all',
  initialPriority = 'all',
  initialTags = [],
  initialSort = 'newest',
}: UseTaskFilterSortProps) => {
  const [statusFilter, setStatusFilter] = useState<TaskStatus>(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority>(initialPriority);
  const [tagFilter, setTagFilter] = useState<string[]>(initialTags);
  const [sortOption, setSortOption] = useState<SortOption>(initialSort);

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = [...initialTasks];

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(task =>
        statusFilter === 'active' ? !task.completed : task.completed
      );
    }

    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task =>
        task.priority === priorityFilter
      );
    }

    // Apply tag filter
    if (tagFilter.length > 0) {
      filtered = filtered.filter(task => {
        if (!task.tags || task.tags.length === 0) return false;
        return tagFilter.some(tag => task.tags?.includes(tag));
      });
    }

    // Apply sorting
    switch (sortOption) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filtered.sort((a, b) => (priorityOrder[b.priority || 'medium'] || 2) - (priorityOrder[a.priority || 'medium'] || 2));
        break;
      case 'due_date':
        filtered.sort((a, b) => {
          // Sort by due date, with null values at the end
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
        });
        break;
      case 'title':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return filtered;
  }, [initialTasks, statusFilter, priorityFilter, tagFilter, sortOption]);

  return {
    filteredAndSortedTasks,
    filters: {
      status: statusFilter,
      priority: priorityFilter,
      tags: tagFilter,
      sort: sortOption,
    },
    setFilters: {
      setStatus: setStatusFilter,
      setPriority: setPriorityFilter,
      setTags: setTagFilter,
      setSort: setSortOption,
    },
  };
};