'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { GlareCard } from '@/components/ui/GlareCard';
import { cn } from '@/lib/utils';
import { X, Filter, Calendar, Flag, Tag as TagIcon } from 'lucide-react';

interface AdvancedFilterProps {
  onFilterChange: (filters: {
    status?: 'all' | 'completed' | 'pending';
    priority?: 'all' | 'high' | 'medium' | 'low';
    dueDate?: 'all' | 'overdue' | 'today' | 'week' | 'month';
    tags?: string[];
  }) => void;
  className?: string;
}

const AdvancedFilter: React.FC<AdvancedFilterProps> = ({
  onFilterChange,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'all' | 'completed' | 'pending'>('all');
  const [priority, setPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [dueDate, setDueDate] = useState<'all' | 'overdue' | 'today' | 'week' | 'month'>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleApplyFilters = () => {
    onFilterChange({ status, priority, dueDate, tags: selectedTags });
    setIsOpen(false);
  };

  const handleResetFilters = () => {
    setStatus('all');
    setPriority('all');
    setDueDate('all');
    setSelectedTags([]);
    onFilterChange({ status: 'all', priority: 'all', dueDate: 'all', tags: [] });
    setIsOpen(false);
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !selectedTags.includes(tag.trim())) {
      const newTags = [...selectedTags, tag.trim()];
      setSelectedTags(newTags);
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = selectedTags.filter(tag => tag !== tagToRemove);
    setSelectedTags(newTags);
  };

  return (
    <div className={className}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-2"
      >
        <Filter className="w-4 h-4" />
        <span>Advanced Filters</span>
      </Button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsOpen(false)}
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-md"
          >
            <GlareCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Advanced Filters</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['all', 'completed', 'pending'] as const).map((option) => (
                      <button
                        key={option}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          status === option
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                        onClick={() => setStatus(option)}
                      >
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['all', 'high', 'medium', 'low'] as const).map((option) => (
                      <button
                        key={option}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1 ${
                          priority === option
                            ? option === 'high'
                              ? 'bg-red-500 text-white'
                              : option === 'medium'
                                ? 'bg-yellow-500 text-white'
                                : option === 'low'
                                  ? 'bg-green-500 text-white'
                                  : 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                        onClick={() => setPriority(option)}
                      >
                        {option !== 'all' && (
                          <Flag className={`w-3 h-3 ${option === 'all' ? 'text-gray-500' : ''}`} />
                        )}
                        <span>{option.charAt(0).toUpperCase() + option.slice(1)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Due Date Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Due Date
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['all', 'overdue', 'today', 'week', 'month'] as const).map((option) => (
                      <button
                        key={option}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1 ${
                          dueDate === option
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                        onClick={() => setDueDate(option)}
                      >
                        {option !== 'all' && <Calendar className="w-3 h-3" />}
                        <span>
                          {option === 'overdue' ? 'Overdue' :
                           option === 'today' ? 'Today' :
                           option === 'week' ? 'This Week' :
                           option === 'month' ? 'This Month' : 'All'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tags Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {selectedTags.map((tag) => (
                      <div
                        key={tag}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
                      >
                        <TagIcon size={12} className="mr-1" />
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="ml-1 text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Add tag..."
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag((e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }}
                    />
                    <Button
                      onClick={(e) => {
                        e.preventDefault();
                        const input = (e.target as HTMLElement).closest('div')?.querySelector('input');
                        if (input) {
                          addTag(input.value);
                          input.value = '';
                        }
                      }}
                      className="rounded-l-none"
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="outline"
                  onClick={handleResetFilters}
                >
                  Reset
                </Button>
                <Button
                  onClick={handleApplyFilters}
                >
                  Apply Filters
                </Button>
              </div>
            </GlareCard>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default AdvancedFilter;