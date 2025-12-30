'use client';

import React, { useMemo, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BentoGrid } from '../ui/BentoGrid';
import TaskCard from './TaskCard';
import { Task } from '@/types/task';
import { searchTasks } from '@/lib/utils';
import { TaskListSkeleton } from '../ui/LoadingSkeleton';

interface TaskListProps {
  tasks: Task[];
  onToggleComplete?: (taskId: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  loading?: boolean;
  emptyState?: React.ReactNode;
  className?: string;
  searchQuery?: string;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
  loading = false,
  emptyState,
  className = '',
  searchQuery = ''
}) => {
  // ALL HOOKS MUST BE AT THE TOP - before any conditional returns
  // Lazy loading implementation
  const [visibleTasksCount, setVisibleTasksCount] = React.useState(10); // Show first 10 tasks initially

  // Memoize filtered tasks to prevent unnecessary re-filtering
  const filteredTasks = useMemo(() => {
    return searchQuery ? searchTasks(tasks, searchQuery) : tasks;
  }, [tasks, searchQuery]);

  const loadMoreTasks = useCallback(() => {
    setVisibleTasksCount(prev => Math.min(prev + 10, filteredTasks.length));
  }, [filteredTasks.length]);

  // Handle scroll to load more tasks - optimized with useCallback and throttling
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          // Check if user has scrolled to near the bottom
          if (
            window.innerHeight + document.documentElement.scrollTop >=
            document.documentElement.offsetHeight - 500 // Trigger 500px before bottom
          ) {
            if (visibleTasksCount < filteredTasks.length) {
              loadMoreTasks();
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleTasksCount, filteredTasks.length, loadMoreTasks]);

  const tasksToRender = useMemo(() => {
    return filteredTasks.slice(0, visibleTasksCount);
  }, [filteredTasks, visibleTasksCount]);

  // Memoize the grid class calculation to prevent recalculation on every render
  const getGridClass = useCallback((priority: string | undefined, index: number) => {
    if (priority === 'high') {
      // High priority tasks get more prominent placement
      return index % 3 === 0 ? 'md:col-span-2' : 'md:col-span-1';
    } else if (priority === 'medium') {
      return 'md:col-span-1';
    } else if (priority === 'low') {
      return index % 4 === 0 ? 'md:col-span-1 lg:col-span-2' : 'md:col-span-1';
    } else {
      // No priority - vary based on position
      return index % 5 === 0 ? 'md:col-span-2' : 'md:col-span-1';
    }
  }, []);

  // CONDITIONAL RETURNS AFTER ALL HOOKS
  // Loading state
  if (loading) {
    return (
      <div className={`flex flex-col items-center justify-center min-h-[300px] ${className}`}>
        <TaskListSkeleton />
      </div>
    );
  }

  // Empty state
  if (filteredTasks.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center min-h-[300px] ${className}`}>
        {emptyState || (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-md px-4"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002 2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {searchQuery ? 'No matching tasks found' : 'No tasks yet'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchQuery
                ? `No tasks match "${searchQuery}". Try adjusting your search.`
                : 'Get started by creating your first task. Your completed tasks will appear here.'
              }
            </p>
            <div className="relative inline-flex h-10 overflow-hidden rounded-full p-1">
              <div className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
              <div className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-white px-4 text-sm font-medium text-gray-900 backdrop-blur-3xl dark:bg-slate-950 dark:text-white">
                Add Your First Task
              </div>
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <BentoGrid className="max-w-6xl mx-auto">
        {tasksToRender.map((task, index) => {
          const gridClass = getGridClass(task.priority, index);

          return (
            <motion.div
              key={task.id}
              layout // This enables smooth layout animations when tasks are reordered
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{
                duration: 0.3,
                delay: index * 0.05,
                type: "spring",
                stiffness: 300,
                damping: 25
              }}
              className={gridClass}
            >
              <TaskCard
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
                className="h-full transition-all duration-300"
              />
            </motion.div>
          );
        })}
      </BentoGrid>

      {/* Show load more button if there are more tasks */}
      {visibleTasksCount < filteredTasks.length && (
        <div className="flex justify-center mt-6">
          <button
            onClick={loadMoreTasks}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:opacity-90 transition-opacity shadow-lg"
          >
            Load More Tasks
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskList;