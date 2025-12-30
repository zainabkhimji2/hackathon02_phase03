'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LoadingSkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  shimmer?: boolean;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  className = '',
  width = '100%',
  height = '20px',
  borderRadius = '4px',
  shimmer = true
}) => {
  return (
    <motion.div
      className={cn(
        'relative overflow-hidden bg-gray-200 dark:bg-gray-700',
        className
      )}
      style={{ width, height, borderRadius }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {shimmer && (
        <motion.div
          className="absolute inset-0"
          initial={{ transform: 'translateX(-100%)' }}
          animate={{ transform: 'translateX(100%)' }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent dark:via-gray-500/20" />
        </motion.div>
      )}
    </motion.div>
  );
};

// Task Card Skeleton
interface TaskCardSkeletonProps {
  count?: number;
  className?: string;
}

export const TaskCardSkeleton: React.FC<TaskCardSkeletonProps> = ({
  count = 3,
  className = ''
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <LoadingSkeleton width="20px" height="20px" borderRadius="4px" />
              <div className="flex-1">
                <LoadingSkeleton width="60%" height="20px" />
                <LoadingSkeleton width="40%" height="16px" className="mt-2" />
              </div>
            </div>
            <LoadingSkeleton width="40px" height="20px" borderRadius="10px" />
          </div>
          <div className="mt-3 flex items-center space-x-2">
            <LoadingSkeleton width="60px" height="16px" borderRadius="8px" />
            <LoadingSkeleton width="60px" height="16px" borderRadius="8px" />
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// Task List Skeleton
interface TaskListSkeletonProps {
  className?: string;
}

export const TaskListSkeleton: React.FC<TaskListSkeletonProps> = ({
  className = ''
}) => {
  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <LoadingSkeleton width="120px" height="28px" />
        <div className="flex space-x-2">
          <LoadingSkeleton width="80px" height="36px" borderRadius="8px" />
          <LoadingSkeleton width="80px" height="36px" borderRadius="8px" />
        </div>
      </div>

      <TaskCardSkeleton count={5} />
    </div>
  );
};

// Calendar View Skeleton
interface CalendarSkeletonProps {
  className?: string;
}

export const CalendarSkeleton: React.FC<CalendarSkeletonProps> = ({
  className = ''
}) => {
  return (
    <div className={cn('p-4', className)}>
      <div className="flex items-center justify-between mb-6">
        <LoadingSkeleton width="120px" height="28px" />
        <div className="flex items-center space-x-2">
          <LoadingSkeleton width="36px" height="36px" borderRadius="8px" />
          <LoadingSkeleton width="60px" height="36px" borderRadius="8px" />
          <LoadingSkeleton width="36px" height="36px" borderRadius="8px" />
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <div key={index} className="text-center text-sm font-medium text-gray-500 dark:text-gray-400 py-2">
            <LoadingSkeleton width="30px" height="20px" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 42 }).map((_, index) => (
          <div key={index} className="h-24 p-2">
            <div className="h-full flex flex-col">
              <div className="flex justify-between items-center px-1">
                <LoadingSkeleton width="20px" height="20px" />
                <LoadingSkeleton width="18px" height="18px" borderRadius="50%" />
              </div>
              <div className="flex-1 overflow-y-auto mt-1 px-1 space-y-1">
                <LoadingSkeleton width="100%" height="12px" />
                <LoadingSkeleton width="80%" height="12px" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Glare Card Skeleton
interface GlareCardSkeletonProps {
  className?: string;
}

export const GlareCardSkeleton: React.FC<GlareCardSkeletonProps> = ({
  className = ''
}) => {
  return (
    <motion.div
      className={cn(
        'relative w-full max-w-sm mx-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-xl overflow-hidden',
        className
      )}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent pointer-events-none" />

      <div className="relative z-10">
        <LoadingSkeleton width="60%" height="24px" className="mb-3" />
        <LoadingSkeleton width="100%" height="16px" className="mb-2" />
        <LoadingSkeleton width="80%" height="16px" className="mb-4" />
        <div className="flex space-x-2">
          <LoadingSkeleton width="40px" height="20px" borderRadius="10px" />
          <LoadingSkeleton width="40px" height="20px" borderRadius="10px" />
        </div>
      </div>
    </motion.div>
  );
};

export default LoadingSkeleton;