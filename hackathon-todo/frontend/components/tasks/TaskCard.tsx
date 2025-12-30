'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, Tag as TagIcon, Repeat, Sparkles } from 'lucide-react';
import GlareCard from '../ui/GlareCard';
import { Task } from '@/types/task';

interface TaskCardProps {
  task: Task;
  onToggleComplete?: (taskId: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  className?: string;
}

const TaskCard: React.FC<TaskCardProps> = React.memo(({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  className = ''
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const handleToggleComplete = useCallback(() => {
    if (onToggleComplete) {
      const wasCompleted = task.is_completed;
      onToggleComplete(task.id, !task.is_completed);

      // Show celebration animation only when marking as complete (not incomplete)
      if (!wasCompleted) {
        setShowCelebration(true);
        setTimeout(() => {
          setShowCelebration(false);
        }, 2000); // Hide celebration after 2 seconds
      }
    }
  }, [onToggleComplete, task.id, task.is_completed]);

  // Memoize priority display to prevent recalculation
  const priorityDisplay = useMemo(() => {
    switch (task.priority?.toLowerCase()) {
      case 'high':
        return {
          color: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-100 dark:bg-red-900/30',
          label: 'High',
          dotColor: 'bg-red-500'
        };
      case 'medium':
        return {
          color: 'text-yellow-600 dark:text-yellow-400',
          bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
          label: 'Medium',
          dotColor: 'bg-yellow-500'
        };
      case 'low':
        return {
          color: 'text-green-600 dark:text-green-400',
          bgColor: 'bg-green-100 dark:bg-green-900/30',
          label: 'Low',
          dotColor: 'bg-green-500'
        };
      default:
        return {
          color: 'text-gray-600 dark:text-gray-400',
          bgColor: 'bg-gray-100 dark:bg-gray-700',
          label: 'None',
          dotColor: 'bg-gray-500'
        };
    }
  }, [task.priority]);

  // Memoize formatted date
  const formattedDate = useMemo(() => {
    if (!task.due_date) return '';
    const date = new Date(task.due_date);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, [task.due_date]);

  // Memoize tag elements to prevent recreation on every render
  const tagElements = useMemo(() => {
    let tagsArray: string[] = [];

    if (task.tags) {
      // Handle both string (comma-separated) and array formats
      if (typeof task.tags === 'string') {
        // Split comma-separated string into array, filtering out empty strings
        tagsArray = task.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      } else if (Array.isArray(task.tags)) {
        // Use array as-is
        tagsArray = task.tags;
      }
    }

    if (!tagsArray || tagsArray.length === 0) return null;

    const colors = [
      'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border border-blue-200',
      'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border border-green-200',
      'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-800 border border-purple-200',
      'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border border-yellow-200',
      'bg-gradient-to-r from-pink-100 to-pink-50 text-pink-800 border border-pink-200',
      'bg-gradient-to-r from-indigo-100 to-indigo-50 text-indigo-800 border border-indigo-200',
      'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border border-red-200',
      'bg-gradient-to-r from-teal-100 to-teal-50 text-teal-800 border border-teal-200',
    ];

    return tagsArray.map((tag, index) => {
      let hash = 0;
      for (let i = 0; i < tag.length; i++) {
        hash = tag.charCodeAt(i) + ((hash << 5) - hash);
      }
      const tagColor = colors[Math.abs(hash) % colors.length];

      return (
        <motion.span
          key={index}
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${tagColor}`}
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.95 }}
        >
          <TagIcon size={10} className="mr-1" />
          {tag}
        </motion.span>
      );
    });
  }, [task.tags]);

  return (
    <motion.div
      className={`relative w-full max-w-sm mx-auto ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      layout
    >
      {/* Celebration animation when task is completed */}
      {showCelebration && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-20"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ contain: 'layout paint size' }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full bg-yellow-400"
                initial={{
                  x: '50%',
                  y: '50%',
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: [0, Math.cos(i * 30 * Math.PI / 180) * 100],
                  y: [0, Math.sin(i * 30 * Math.PI / 180) * 100],
                  scale: [1, 1.5, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.05,
                  ease: "easeOut"
                }}
                style={{ willChange: 'transform, opacity' }}
              />
            ))}
            <motion.div
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl font-bold text-green-500"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 1 }}
              exit={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.8 }}
              style={{ willChange: 'transform, opacity' }}
            >
              <Sparkles className="w-12 h-12 mx-auto" />
            </motion.div>
          </div>
        </motion.div>
      )}
      <GlareCard className={`p-5 transition-all duration-300 ${
        task.is_completed
          ? 'border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-900/20'
          : 'border-gray-200 dark:border-gray-700'
      }`}>
        <div className="flex items-start justify-between mb-3">
          <span className={`flex-1 ${task.is_completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>
            {task.title}
          </span>
          <motion.button
            onClick={handleToggleComplete}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            className="ml-2 focus:outline-none p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label={task.is_completed ? "Mark as incomplete" : "Mark as complete"}
          >
            {task.is_completed ? (
              <CheckCircle className="w-5 h-5 text-green-500" fill="currentColor" />
            ) : (
              <Circle className="w-5 h-5 text-gray-300 hover:text-gray-500" />
            )}
          </motion.button>
        </div>

        {task.description && (
          <p className={`text-sm mb-4 ${task.is_completed ? 'line-through text-gray-500' : 'text-gray-600 dark:text-gray-400'}`}>
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2 mb-4">
          {/* Status indicator */}
          <div className="flex items-center text-xs">
            <div className={`w-2 h-2 rounded-full mr-1 ${task.is_completed ? 'bg-green-500' : 'bg-blue-500'}`}></div>
            <span className="text-gray-500 dark:text-gray-400 capitalize">
              {task.is_completed ? 'Completed' : 'Pending'}
            </span>
          </div>

          {/* Priority indicator - only show if priority exists */}
          {task.priority && (
            <div className="flex items-center text-xs">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityDisplay.bgColor} ${priorityDisplay.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full inline-block mr-1 ${priorityDisplay.dotColor}`}></span>
                {priorityDisplay.label}
              </span>
            </div>
          )}

          {/* Due date - only show if due date exists */}
          {task.due_date && (
            <div className="flex items-center text-xs">
              <span className="text-gray-500 dark:text-gray-400">
                Due: {formattedDate}
              </span>
            </div>
          )}

          {/* Recurrence indicator - only show if task has recurrence rule */}
          {task.recurrence_rule && (
            <div className="flex items-center text-xs">
              <Repeat className="w-3 h-3 text-blue-500 mr-1" />
              <span className="text-blue-500 dark:text-blue-400 text-xs">
                Recurring
              </span>
            </div>
          )}
        </div>

        {/* Tags - only show if tags exist */}
        {tagElements}

        {/* Action buttons */}
        <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
          {onEdit && (
            <motion.button
              onClick={() => onEdit(task)}
              whileHover={{ scale: 1.05, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
              whileTap={{ scale: 0.95 }}
              className="text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-2 py-1 rounded transition-colors"
              aria-label="Edit task"
            >
              Edit
            </motion.button>
          )}
          {onDelete && (
            <motion.button
              onClick={() => onDelete(task.id)}
              whileHover={{ scale: 1.05, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
              whileTap={{ scale: 0.95 }}
              className="text-xs bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-800 text-red-600 dark:text-red-300 px-2 py-1 rounded transition-colors"
              aria-label="Delete task"
            >
              Delete
            </motion.button>
          )}
        </div>

        {/* Additional task info if needed */}
        {task.assigned_to && (
          <div className="flex items-center text-xs mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <span className="text-gray-500 dark:text-gray-400">Assigned to: {task.assigned_to}</span>
          </div>
        )}
      </GlareCard>

      {/* Completion glow effect */}
      {task.is_completed && (
        <motion.div
          className="absolute inset-0 rounded-2xl bg-green-500/10 blur-md -z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 0.8 : 0.4 }}
          transition={{ duration: 0.3 }}
        />
      )}
    </motion.div>
  );
});

export default TaskCard;