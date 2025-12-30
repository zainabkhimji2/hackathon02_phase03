'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { GlareCard } from '@/components/ui/GlareCard';

interface TaskSorterProps {
  currentSort: 'newest' | 'oldest' | 'priority' | 'due_date' | 'title';
  onSortChange: (sort: 'newest' | 'oldest' | 'priority' | 'due_date' | 'title') => void;
  className?: string;
}

const TaskSorter: React.FC<TaskSorterProps> = ({
  currentSort,
  onSortChange,
  className = ''
}) => {
  const sortOptions = [
    {
      id: 'newest',
      label: 'Newest First',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      ),
      description: 'Show most recently created tasks first'
    },
    {
      id: 'oldest',
      label: 'Oldest First',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      ),
      description: 'Show earliest created tasks first'
    },
    {
      id: 'priority',
      label: 'Priority (High to Low)',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
        </svg>
      ),
      description: 'Sort by priority level (High, Medium, Low)'
    },
    {
      id: 'due_date',
      label: 'Due Date (Nearest First)',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      description: 'Show tasks with nearest due dates first'
    },
    {
      id: 'title',
      label: 'Title (A-Z)',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
        </svg>
      ),
      description: 'Sort alphabetically by title'
    }
  ];

  const getCurrentSortLabel = () => {
    const currentOption = sortOptions.find(option => option.id === currentSort);
    return currentOption ? currentOption.label : 'Sort by';
  };

  const [isOpen, setIsOpen] = React.useState(false);

  // Visual indicator for current sort order
  const renderSortIndicator = () => {
    if (currentSort === 'newest') {
      return (
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
      );
    } else if (currentSort === 'priority') {
      return (
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></div>
      );
    } else if (currentSort === 'due_date') {
      return (
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full"></div>
      );
    }
    return null;
  };

  return (
    <div className={cn('relative', className)}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 w-full md:w-auto relative"
      >
        <span className="hidden sm:inline">{getCurrentSortLabel()}</span>
        <span className="sm:hidden">Sort</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
        {renderSortIndicator()}
      </Button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
        >
          <div className="py-2">
            {sortOptions.map((option, index) => (
              <GlareCard className="mb-2 mx-2 p-0 border-0 shadow-none">
                <motion.button
                  key={option.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15, delay: index * 0.05 }}
                  onClick={() => {
                    onSortChange(option.id as any);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'w-full text-left px-4 py-3 flex items-start gap-3 transition-colors relative',
                    currentSort === option.id && 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20'
                  )}
                >
                  <div className="mt-0.5">
                    {option.icon}
                  </div>
                  <div className="flex-1 text-sm">
                    <div className="font-medium">
                      {option.label}
                    </div>
                    <div className="text-xs mt-1 opacity-70">
                      {option.description}
                    </div>
                  </div>
                  {currentSort === option.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </motion.div>
                  )}
                </motion.button>
              </GlareCard>
            ))}
          </div>
        </motion.div>
      )}

      {/* Click outside handler */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default TaskSorter;