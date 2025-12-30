'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Filter, Tag, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { TaskStatus, TaskPriority, SortOption } from '@/hooks/useTaskFilterSort';

interface TaskFilterProps {
  onStatusChange: (status: TaskStatus) => void;
  onPriorityChange: (priority: TaskPriority) => void;
  onTagChange: (tags: string[]) => void;
  onSortChange: (sort: SortOption) => void;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  sort: SortOption;
  availableTags: string[];
  className?: string;
}

const TaskFilter: React.FC<TaskFilterProps> = ({
  onStatusChange,
  onPriorityChange,
  onTagChange,
  onSortChange,
  status,
  priority,
  tags,
  sort,
  availableTags,
  className = ''
}) => {
  const [expanded, setExpanded] = useState(true);

  const toggleTag = (tag: string) => {
    if (tags.includes(tag)) {
      onTagChange(tags.filter(t => t !== tag));
    } else {
      onTagChange([...tags, tag]);
    }
  };

  const removeTag = (tag: string) => {
    onTagChange(tags.filter(t => t !== tag));
  };

  const clearAllFilters = () => {
    onStatusChange('all');
    onPriorityChange('all');
    onTagChange([]);
    onSortChange('newest');
  };

  const getTagColor = (tag: string) => {
    const colors = [
      'bg-blue-100 text-blue-800 border-blue-200',
      'bg-green-100 text-green-800 border-green-200',
      'bg-purple-100 text-purple-800 border-purple-200',
      'bg-yellow-100 text-yellow-800 border-yellow-200',
      'bg-pink-100 text-pink-800 border-pink-200',
      'bg-indigo-100 text-indigo-800 border-indigo-200',
      'bg-red-100 text-red-800 border-red-200',
      'bg-teal-100 text-teal-800 border-teal-200',
    ];

    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
      {/* Header with expand/collapse */}
      <div
        className="p-4 cursor-pointer flex items-center justify-between bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">Filters</h3>
          {(status !== 'all' || priority !== 'all' || tags.length > 0) && (
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {((status !== 'all') ? 1 : 0) +
               ((priority !== 'all') ? 1 : 0) +
               tags.length} active
            </span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        )}
      </div>

      {expanded && (
        <div className="p-4 space-y-4">
          {/* Status Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
            <div className="flex flex-wrap gap-2">
              {(['all', 'active', 'completed'] as TaskStatus[]).map(filterStatus => (
                <motion.button
                  key={filterStatus}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onStatusChange(filterStatus)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    status === filterStatus
                      ? 'bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300'
                      : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)}
                  {status === filterStatus && <Check className="inline w-3 h-3 ml-1" />}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Priority Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
            <div className="flex flex-wrap gap-2">
              {(['all', 'low', 'medium', 'high'] as TaskPriority[]).map(filterPriority => (
                <motion.button
                  key={filterPriority}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onPriorityChange(filterPriority)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    priority === filterPriority
                      ? filterPriority === 'high'
                        ? 'bg-red-100 border-red-300 text-red-800 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300'
                        : filterPriority === 'medium'
                        ? 'bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-900/30 dark:border-yellow-700 dark:text-yellow-300'
                        : 'bg-green-100 border-green-300 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300'
                      : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {filterPriority.charAt(0).toUpperCase() + filterPriority.slice(1)}
                  {priority === filterPriority && <Check className="inline w-3 h-3 ml-1" />}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Tag Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tags</label>
            <div className="flex flex-wrap gap-2">
              {availableTags.map(tag => (
                <motion.button
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all flex items-center ${
                    tags.includes(tag)
                      ? `${getTagColor(tag)} border-current ring-2 ring-offset-2 ring-current/20`
                      : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                  {tags.includes(tag) && <Check className="inline w-3 h-3 ml-1" />}
                </motion.button>
              ))}
              {availableTags.length === 0 && (
                <span className="text-sm text-gray-500 dark:text-gray-400 italic">No tags available</span>
              )}
            </div>
          </div>

          {/* Active Filters */}
          {(tags.length > 0 || status !== 'all' || priority !== 'all') && (
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Filters</label>
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 flex items-center"
                >
                  <X className="w-3 h-3 mr-1" /> Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {status !== 'all' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full border border-blue-300"
                  >
                    <span>Status: {status}</span>
                    <button
                      onClick={() => onStatusChange('all')}
                      className="ml-1 hover:bg-blue-200 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}

                {priority !== 'all' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex items-center text-xs px-2.5 py-1 rounded-full border ${
                      priority === 'high'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                        : 'bg-green-100 text-green-800 border-green-300'
                    }`}
                  >
                    <span>Priority: {priority}</span>
                    <button
                      onClick={() => onPriorityChange('all')}
                      className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}

                <AnimatePresence>
                  {tags.map(tag => (
                    <motion.div
                      key={tag}
                      initial={{ opacity: 0, scale: 0.8, x: 20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.8, x: -20 }}
                      className={`flex items-center text-xs px-2.5 py-1 rounded-full border ${getTagColor(tag)}`}
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      <span>{tag}</span>
                      <button
                        onClick={() => removeTag(tag)}
                        className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Sort Options */}
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Sort by</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {(['newest', 'oldest', 'priority'] as SortOption[]).map(sortOption => (
                <motion.button
                  key={sortOption}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSortChange(sortOption)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    sort === sortOption
                      ? 'bg-indigo-100 border-indigo-300 text-indigo-800 dark:bg-indigo-900/30 dark:border-indigo-700 dark:text-indigo-300'
                      : 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {sortOption === 'newest' && 'Newest First'}
                  {sortOption === 'oldest' && 'Oldest First'}
                  {sortOption === 'priority' && 'Priority'}
                  {sort === sortOption && <Check className="inline w-3 h-3 ml-1" />}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskFilter;